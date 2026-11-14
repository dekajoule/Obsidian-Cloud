import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { decryptBytes, encryptBytes, generateContentKey } from '../crypto';
import { EncryptedProvider } from '../yjs-provider';

const T_UPDATE = 1;
const T_SYNCED = 3;

/** In-memory stand-in for the relay: stores the encrypted update log per test
 *  and replays it, followed by T_SYNCED, to every new connection. */
class FakeSocket {
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static log: Uint8Array[] = [];
  static open: FakeSocket[] = [];

  binaryType = '';
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: ArrayBuffer }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(_url: string) {
    setTimeout(() => {
      this.readyState = FakeSocket.OPEN;
      FakeSocket.open.push(this);
      this.onopen?.();
      for (const stored of FakeSocket.log) this.deliver(T_UPDATE, stored);
      this.deliver(T_SYNCED, new Uint8Array());
    }, 0);
  }

  private deliver(type: number, payload: Uint8Array): void {
    const out = new Uint8Array(payload.length + 1);
    out[0] = type;
    out.set(payload, 1);
    this.onmessage?.({ data: out.buffer });
  }

  send(data: Uint8Array): void {
    // Like a real socket: frames sent after close are silently discarded.
    if (this.readyState !== FakeSocket.OPEN) return;
    if (data[0] === T_UPDATE) FakeSocket.log.push(data.slice(1));
  }

  close(): void {
    this.readyState = FakeSocket.CLOSED;
  }
}

const settle = (ms = 30): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** What a fresh client would see: the stored log decrypted into a new doc. */
async function serverText(key: CryptoKey): Promise<string> {
  const doc = new Y.Doc();
  for (const stored of FakeSocket.log) Y.applyUpdate(doc, await decryptBytes(key, stored, 'yupdate'));
  return doc.getText('t').toString();
}

function connect(doc: Y.Doc, key: CryptoKey): { provider: EncryptedProvider; synced: Promise<void> } {
  let resolve!: () => void;
  const synced = new Promise<void>((r) => (resolve = r));
  const provider = new EncryptedProvider({
    url: 'ws://relay/ws/doc',
    docId: 'doc',
    doc,
    contentKey: key,
    getToken: () => 'token',
    onSynced: resolve,
  });
  return { provider, synced };
}

describe('EncryptedProvider', () => {
  let key: CryptoKey;
  const realWebSocket = globalThis.WebSocket;

  beforeEach(async () => {
    FakeSocket.log = [];
    FakeSocket.open = [];
    (globalThis as { WebSocket: unknown }).WebSocket = FakeSocket;
    key = await generateContentKey();
  });

  afterEach(() => {
    (globalThis as { WebSocket: unknown }).WebSocket = realWebSocket;
  });

  it('loses an update when destroyed right after the edit — unless flushed first', async () => {
    // Without flush: the frame is still being encrypted when the socket closes.
    const lost = new Y.Doc();
    const a = connect(lost, key);
    await a.synced;
    lost.getText('t').insert(0, 'note body');
    a.provider.destroy();
    await settle();
    expect(await serverText(key)).toBe('');

    // With flush: the short-lived session waits until the frame has left.
    FakeSocket.log = [];
    const kept = new Y.Doc();
    const b = connect(kept, key);
    await b.synced;
    kept.getText('t').insert(0, 'note body');
    expect(await b.provider.flush()).toBe(true);
    b.provider.destroy();
    await settle();
    expect(await serverText(key)).toBe('note body');
  });

  it('uploads local state the relay never received, even with a non-empty log', async () => {
    // The relay only holds an (empty) full-state update, as left behind by a
    // seed session that was closed too early…
    FakeSocket.log = [await encryptBytes(key, Y.encodeStateAsUpdate(new Y.Doc()), 'yupdate')];
    // …while this device's persisted doc already contains the note.
    const local = new Y.Doc();
    local.getText('t').insert(0, 'persisted locally');

    const { provider, synced } = connect(local, key);
    await synced;
    await provider.flush();
    await settle();
    expect(await serverText(key)).toBe('persisted locally');
    provider.destroy();
  });

  it('does not append a redundant snapshot when the relay already has everything', async () => {
    const source = new Y.Doc();
    source.getText('t').insert(0, 'already there');
    FakeSocket.log = [await encryptBytes(key, Y.encodeStateAsUpdate(source), 'yupdate')];

    const local = new Y.Doc();
    Y.applyUpdate(local, Y.encodeStateAsUpdate(source));
    const { provider, synced } = connect(local, key);
    await synced;
    await provider.flush();
    await settle();
    expect(FakeSocket.log).toHaveLength(1);
    provider.destroy();
  });

  it('reports an undelivered update when the socket is down', async () => {
    const doc = new Y.Doc();
    const { provider, synced } = connect(doc, key);
    await synced;
    FakeSocket.open[0].close();
    doc.getText('t').insert(0, 'offline edit');
    expect(await provider.flush()).toBe(false);
    provider.destroy();
  });
});
