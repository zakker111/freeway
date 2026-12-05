import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeTitle, normalizeMessages, openStore } from './store.mjs';

function tempStore(options) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'openrouter-store-'));
  return { dir, file: path.join(dir, 'threads.json'), store: openStore(path.join(dir, 'threads.json'), options) };
}

const user = (content, extra = {}) => ({ role: 'user', content, ...extra });
const answer = (content, extra = {}) => ({ role: 'assistant', content, ...extra });

test('a title is the first user message, on one line, truncated', () => {
  assert.equal(makeTitle([user('  Hello\n\n   there  ')]), 'Hello there');
  assert.equal(makeTitle([answer('hi'), user('second')]), 'second');
  assert.equal(makeTitle([]), 'New chat');
  assert.equal(makeTitle([user('x'.repeat(200))]).length, 80);
  assert.ok(makeTitle([user('x'.repeat(200))]).endsWith('…'));
});

test('normalizeMessages drops junk and keeps tool chips', () => {
  const cleaned = normalizeMessages(
    [
      { role: 'system', content: 'ignore me' },
      user(''),
      user('keep', { tools: [{ name: 'calculate', preview: '1+1', ok: false }] }),
      null,
    ],
    40,
  );
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].content, 'keep');
  assert.deepEqual(cleaned[0].tools, [{ name: 'calculate', preview: '1+1', ok: false }]);
});

test('a cut-off answer keeps its notice through a save and reload', () => {
  const { file, store } = tempStore();
  const created = store.put(null, {
    messages: [
      user('hi'),
      answer('half an answer', { cutOff: 'The provider stopped responding mid-answer, so this reply is cut off.' }),
    ],
  });

  assert.match(store.get(created.id).messages[1].cutOff, /cut off/);
  assert.match(openStore(file).get(created.id).messages[1].cutOff, /cut off/, 'the notice was lost on reload');
  // Only an assistant answer can carry one.
  assert.equal(normalizeMessages([user('x', { cutOff: 'fake' })], 4)[0].cutOff, undefined);
});

test('token usage survives a save and reload', () => {
  const { file, store } = tempStore();
  const created = store.put(null, {
    messages: [
      user('hi'),
      answer('hello', { usage: { prompt_tokens: 7, completion_tokens: 3 } }),
    ],
  });
  assert.deepEqual(store.get(created.id).messages[1].usage, {
    prompt_tokens: 7,
    completion_tokens: 3,
  });

  // A fresh store reads the same file: the totals must not reset on restart.
  const reopened = openStore(file);
  assert.deepEqual(reopened.get(created.id).messages[1].usage, {
    prompt_tokens: 7,
    completion_tokens: 3,
  });
  // A hand-edited value cannot inject anything but numbers.
  const cleaned = normalizeMessages([answer('x', { usage: { prompt_tokens: '3', completion_tokens: null } })], 4);
  assert.deepEqual(cleaned[0].usage, { prompt_tokens: 3, completion_tokens: 0 });
});

test('creates, lists and reads a chat', () => {
  const { store } = tempStore();
  const created = store.put(null, { messages: [user('first chat')] });

  assert.equal(created.title, 'first chat');
  assert.ok(created.id.length >= 6);
  assert.equal(created.messages.length, 1);

  const list = store.list();
  assert.equal(list.length, 1);
  assert.equal(list[0].messageCount, 1);
  assert.equal(list[0].title, 'first chat');

  const read = store.get(created.id);
  assert.equal(read.messages[0].content, 'first chat');

  // A draft can own files before its first message. It must still be a real
  // saved chat, or a restart loses the id that namespaces those files.
  const fileOnly = store.put(null, { title: 'New chat', messages: [], workspace: '' });
  assert.equal(fileOnly.messages.length, 0);
  assert.equal(store.get(fileOnly.id).messages.length, 0);
  assert.equal(store.list().find((thread) => thread.id === fileOnly.id).messageCount, 0);
});

test('a preview address is http(s) only, kept per chat, and never bumps rev', () => {
  const { store } = tempStore();
  const created = store.put(null, { messages: [user('preview me')] });

  const saved = store.setPreview(created.id, 'http://localhost:5173/app');
  assert.equal(saved.preview, 'http://localhost:5173/app');
  assert.equal(saved.rev, created.rev, 'setting the preview must not bump rev');
  assert.equal(store.get(created.id).preview, 'http://localhost:5173/app');

  // A value that would become an iframe src must never survive: javascript: and
  // file: are the two that would actually be dangerous there.
  assert.equal(store.setPreview(created.id, 'javascript:alert(1)').preview, '');
  assert.equal(store.setPreview(created.id, 'file:///etc/passwd').preview, '');
  assert.equal(store.setPreview(created.id, '   ').preview, '');
  assert.equal(store.setPreview('no-such-chat-1', 'https://dev.local'), null);

  // It also survives a normal save, so a later message does not wipe it. Values
  // are stored as the URL parser sees them, so a bare host gains its slash.
  store.setPreview(created.id, 'https://dev.local:3000');
  const kept = store.put(created.id, {
    messages: [user('preview me'), answer('ok')],
    preview: 'https://dev.local:3000',
  });
  assert.equal(kept.preview, 'https://dev.local:3000/');
  assert.equal(store.setPreview(created.id, '  https://dev.local:3000  ').preview, 'https://dev.local:3000/');
});

test('creating a second chat with an existing id is refused', () => {
  const { store } = tempStore();
  const created = store.put(null, { messages: [user('one')] });

  assert.throws(
    () => store.put(null, { id: created.id, messages: [user('clobber')] }),
    (error) => error.status === 409 && error.thread.id === created.id,
    'a duplicate id must not silently replace or duplicate the chat',
  );
  assert.equal(store.list().length, 1);
  assert.equal(store.get(created.id).messages[0].content, 'one');
});

test('updating a chat keeps its id and creation time', () => {
  const { store } = tempStore();
  const created = store.put(null, { messages: [user('one')] });
  const updated = store.put(created.id, { messages: [user('one'), answer('two')] });

  assert.equal(updated.id, created.id);
  assert.equal(updated.createdAt, created.createdAt);
  assert.equal(updated.messages.length, 2);
  assert.equal(store.list().length, 1);
});

test('deleting removes only that chat', () => {
  const { store } = tempStore();
  const a = store.put(null, { messages: [user('a')] });
  const b = store.put(null, { messages: [user('b')] });

  assert.equal(store.remove(a.id), true);
  assert.equal(store.remove(a.id), false);
  assert.equal(store.get(a.id), null);
  assert.ok(store.get(b.id));
});

test('survives a restart by reading the file back', () => {
  const { file, store } = tempStore();
  const created = store.put(null, { messages: [user('durable'), answer('yes')] });

  const reopened = openStore(file);
  const list = reopened.list();
  assert.equal(list.length, 1);
  assert.equal(list[0].id, created.id);
  assert.equal(reopened.get(created.id).messages[1].content, 'yes');
});

test('keeps the newest chats when over the limit', async () => {
  const { store } = tempStore({ maxThreads: 3 });
  for (const name of ['one', 'two', 'three', 'four', 'five']) {
    store.put(null, { messages: [user(name)] });
    await new Promise((resolve) => setTimeout(resolve, 3));
  }

  const titles = store.list().map((t) => t.title);
  assert.equal(titles.length, 3);
  assert.deepEqual(titles, ['five', 'four', 'three']);
});

test('search matches chat titles and message text, not just titles', async () => {
  const { store } = tempStore();
  store.put(null, { title: 'Unrelated title', messages: [user('the body mentions Kubernetes here')] });
  await new Promise((resolve) => setTimeout(resolve, 3));
  store.put(null, { title: 'Kubernetes notes', messages: [user('nothing relevant')] });

  const byBody = store.list('kubernetes');
  assert.equal(byBody.length, 2, 'both the title match and the body match should be found');
  assert.deepEqual(
    byBody.map((t) => t.title).sort(),
    ['Kubernetes notes', 'Unrelated title'],
  );
  assert.equal(store.list('KUBERNETES').length, 2, 'search is case-insensitive');
  assert.equal(store.list('no-such-word').length, 0);
});

test('import merges by default and can replace', () => {
  const { store } = tempStore();
  const existing = store.put(null, { messages: [user('existing')] });
  const backup = {
    threads: [
      { id: 'imported-1', title: 'Imported', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-02T00:00:00.000Z', messages: [user('imported')] },
    ],
  };

  const merged = store.importAll(backup, 'merge');
  assert.equal(merged.imported, 1);
  assert.equal(merged.total, 2);
  assert.ok(store.get(existing.id));

  const replaced = store.importAll(backup, 'replace');
  assert.equal(replaced.total, 1);
  assert.equal(store.get(existing.id), null);
  assert.equal(store.get('imported-1').title, 'Imported');
});

// The cloud edition exports this exact shape (Settings -> Export chats (.json)),
// so importing the same file twice must update the chats, not duplicate them.
test('imports a cloud export and stays stable on a second import', () => {
  const { store } = tempStore();
  const cloudExport = {
    app: 'freeway',
    source: 'cloud',
    exportedAt: '2024-02-01T10:00:00.000Z',
    threads: [
      {
        id: 'cloud-chat-1',
        title: 'Started on the website',
        createdAt: '2024-02-01T09:00:00.000Z',
        updatedAt: '2024-02-01T09:30:00.000Z',
        provider: 'groq',
        model: 'llama-3.3-70b',
        messages: [user('hello from the cloud'), { role: 'assistant', content: 'hi' }],
      },
    ],
  };

  const first = store.importAll(cloudExport, 'merge');
  assert.equal(first.imported, 1);
  assert.equal(first.total, 1);
  assert.equal(store.get('cloud-chat-1').title, 'Started on the website');
  assert.equal(store.get('cloud-chat-1').messages.length, 2);

  const second = store.importAll(cloudExport, 'merge');
  assert.equal(second.total, 1, 're-importing the same export must not duplicate the chat');
});

test('import rejects a file with no chats', () => {
  const { store } = tempStore();
  assert.throws(() => store.importAll({ threads: [] }, 'merge'), /No chats/);
  assert.throws(() => store.importAll({}, 'merge'), /No chats/);
});

test('keeps the fallback log and the request count', () => {
  const { store } = tempStore();
  const thread = store.put(null, {
    requests: 3,
    messages: [
      {
        role: 'assistant',
        content: 'hi',
        log: ['Switched to mock/beta-free after mock/alpha-free returned 429.', 42, 'x'.repeat(400)],
      },
    ],
  });

  assert.equal(thread.requests, 3);
  assert.equal(thread.messages[0].log.length, 2, 'non-strings should be dropped');
  assert.equal(thread.messages[0].log[1].length, 300, 'log lines should be capped');

  const reread = store.get(thread.id);
  assert.equal(reread.requests, 3);
  assert.equal(
    reread.messages[0].log[0],
    'Switched to mock/beta-free after mock/alpha-free returned 429.',
  );
});

test('a chat remembers its own workspace policy', () => {
  const { file, store } = tempStore();
  const managed = store.put(null, { messages: [user('new chat')], workspace: '' });
  assert.equal(managed.workspace, '', 'a new chat must stay on its managed folder');

  const legacy = store.put(null, { messages: [user('old chat')] });
  assert.equal('workspace' in legacy, false, 'an old chat must stay on the legacy folder');

  const explicit = store.put(null, {
    messages: [user('project chat')],
    workspace: '/tmp/example-project',
  });
  assert.equal(explicit.workspace, '/tmp/example-project');

  // A rename or a preview save is a partial body; it must not move the chat.
  const renamed = store.put(managed.id, { messages: managed.messages, title: 'Renamed' });
  assert.equal(renamed.workspace, '', 'a partial save dropped the workspace policy');

  const reopened = openStore(file);
  assert.equal(reopened.get(managed.id).workspace, '');
  assert.equal('workspace' in reopened.get(legacy.id), false);
  assert.equal(reopened.get(explicit.id).workspace, '/tmp/example-project');
});

test('a chat remembers the model it was using', () => {
  const { file, store } = tempStore();
  const thread = store.put(null, {
    messages: [user('use this model')],
    model: '  mock/alpha-free  ',
  });
  assert.equal(thread.model, 'mock/alpha-free', 'the model was not trimmed and saved');

  // A rename or a later save from another path must not erase the preference.
  const renamed = store.put(thread.id, { title: 'Renamed', messages: thread.messages });
  assert.equal(renamed.model, 'mock/alpha-free', 'a partial save dropped the chat model');

  const reopened = openStore(file);
  assert.equal(reopened.get(thread.id).model, 'mock/alpha-free');
  assert.equal(store.put(null, { model: 42, messages: [user('junk model')] }).model, null);
});

test('a negative or junk request count becomes zero', () => {
  const { store } = tempStore();
  assert.equal(store.put(null, { requests: -5, messages: [user('a')] }).requests, 0);
  assert.equal(store.put(null, { requests: 'lots', messages: [user('b')] }).requests, 0);
});

test('export contains everything needed to restore', () => {
  const { store } = tempStore();
  store.put(null, { messages: [user('keep me')] });
  const dump = store.all();
  assert.equal(dump.length, 1);
  assert.equal(dump[0].messages[0].content, 'keep me');
});

test('a write from a stale copy is refused and carries the newer chat', () => {
  const { store } = tempStore();
  const created = store.put(null, { messages: [user('first')] });
  assert.equal(created.rev, 1);

  const fresh = store.put(created.id, { messages: [user('first'), answer('second')] });
  assert.equal(fresh.rev, 2, 'each save should bump the revision');

  assert.throws(
    () => store.put(created.id, { messages: [user('clobber')] }, { ifRev: created.rev }),
    (error) => error.status === 409 && error.thread.messages.length === 2,
    'a stale rev should be refused with the newer thread attached',
  );

  const ok = store.put(created.id, { messages: [user('third')] }, { ifRev: fresh.rev });
  assert.equal(ok.rev, 3, 'the current revision should still write');
});

test('an interrupted answer is kept as a draft until the chat is saved', () => {
  const { store } = tempStore();
  const created = store.put(null, { messages: [user('tell me a story')] });

  store.setDraft(created.id, { content: '  Once upon a time   ', model: 'mock/free' });
  const read = store.get(created.id);
  assert.equal(read.draft.content, 'Once upon a time', 'surrounding space should be trimmed');
  assert.equal(read.draft.model, 'mock/free');
  assert.equal(read.messages.length, 1, 'a draft must not add a message');

  store.put(created.id, { messages: [user('tell me a story'), answer('Once upon a time.')] });
  assert.equal(store.get(created.id).draft, null, 'saving the chat should clear the draft');

  assert.equal(store.setDraft('missing-123456', { content: 'x' }), null);
  assert.equal(store.setDraft(created.id, { content: '   ' }), null);
});

test('threads.json is written private', () => {
  const { file, store } = tempStore();
  store.put(null, { messages: [user('private on disk')] });
  if (process.platform !== 'win32') {
    assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  }
});

test('normalizeMessages keeps one validated image per user turn', () => {
  const image = 'data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
  const messages = normalizeMessages(
    [user('look', { images: [image] }), answer('seen'), user('again', { images: ['https://x/y.png'] })],
    10,
  );
  assert.deepEqual(messages[0].images, [image]);
  assert.equal(messages[1].images, undefined);
  assert.equal(messages[2].images, undefined, 'a remote URL was stored as an attachment');
});

test('a damaged store is quarantined, recovered from the backup and reported', () => {
  const { file } = tempStore();
  const store = openStore(file);
  store.put(null, { messages: [user('kept in the backup')] });
  // The second save is what leaves a copy of the first state in threads.json.bak.
  store.put(null, { messages: [user('written last')] });
  fs.writeFileSync(file, '{ not json');

  const reopened = openStore(file);
  const warning = reopened.warning();
  assert.equal(warning.corrupt.recovered, true, 'the backup was not used');
  assert.equal(reopened.list().length, 1, 'the recoverable chat was not restored');
  assert.match(String(warning.corrupt.quarantined), /threads\.json\.corrupt-/, 'the damaged file was not quarantined');
  assert.equal(
    fs.readFileSync(warning.corrupt.quarantined, 'utf8'),
    '{ not json',
    'the quarantined copy must keep the damaged bytes for recovery',
  );
  // A save after the damage must not overwrite the quarantine.
  reopened.put(null, { messages: [user('after the damage')] });
  assert.equal(fs.readFileSync(warning.corrupt.quarantined, 'utf8'), '{ not json');
});

test('a damaged store with no usable backup still keeps the file and says so', () => {
  const { file } = tempStore();
  fs.writeFileSync(file, '{ not json');
  const store = openStore(file);
  assert.deepEqual(store.list(), []);
  const warning = store.warning();
  assert.equal(warning.corrupt.recovered, false);
  assert.equal(warning.corrupt.threads, 0);
  assert.ok(fs.existsSync(warning.corrupt.quarantined), 'the only copy of the file was deleted');
  const created = store.put(null, { messages: [user('still works')] });
  assert.equal(store.list().length, 1);
  assert.equal(store.get(created.id).messages[0].content, 'still works');
});

test('chats past the limit are archived on load instead of dropped', () => {
  const { file } = tempStore();
  const now = Date.now();
  const threads = Array.from({ length: 5 }, (_, index) => ({
    id: `seed-${index}`,
    title: `chat ${index}`,
    createdAt: new Date(now - index * 60_000).toISOString(),
    updatedAt: new Date(now - index * 60_000).toISOString(),
    messages: [{ role: 'user', content: `message ${index}` }],
  }));
  fs.writeFileSync(file, JSON.stringify({ version: 1, threads }));

  const store = openStore(file, { maxThreads: 3 });
  assert.equal(store.list().length, 3, 'the active list is not capped');
  assert.equal(store.archiveCount(), 2, 'the overflow was not archived');
  assert.equal(store.list().length + store.archiveCount(), 5, 'a chat was lost at the cap');
  assert.equal(store.warning().archived, 2, 'the user was not told about the archive');
  assert.deepEqual(
    store.archived().map((t) => t.title),
    ['chat 3', 'chat 4'],
    'the oldest chats should be the ones archived',
  );

  // The split must survive a restart: the active file is rewritten at the cap,
  // and the explanation stays until the user dismisses it.
  const reopened = openStore(file, { maxThreads: 3 });
  assert.equal(reopened.list().length, 3);
  assert.equal(reopened.archiveCount(), 2);
  assert.equal(reopened.warning().archived, 2, 'the explanation was lost on restart');
});

test('a save past the limit archives the oldest chat instead of deleting it', async () => {
  const { store } = tempStore({ maxThreads: 2 });
  for (const name of ['one', 'two', 'three']) {
    store.put(null, { messages: [user(name)] });
    await new Promise((resolve) => setTimeout(resolve, 3));
  }
  assert.deepEqual(store.list().map((t) => t.title), ['three', 'two']);
  assert.deepEqual(store.archived().map((t) => t.title), ['one']);
  assert.equal(store.list().length + store.archiveCount(), 3, 'the capped chat was dropped');
});

test('an archived chat can be restored, displacing the oldest active one', () => {
  const { store } = tempStore({ maxThreads: 2 });
  for (const name of ['one', 'two', 'three']) {
    store.put(null, { messages: [user(name)] });
  }
  const restored = store.restoreArchived();
  assert.ok(restored, 'nothing was restored');
  assert.equal(restored.title, 'one');
  assert.equal(store.list().length, 2, 'restoring broke the cap');
  assert.ok(store.list().some((t) => t.id === restored.id), 'the restored chat is not in the list');
  assert.equal(store.archiveCount(), 1, 'the displaced chat should be archived');
  assert.equal(store.list().length + store.archiveCount(), 3, 'restoring lost a chat');
  assert.equal(store.restoreArchived('no-such-chat'), null);
});

test('restoring from an empty archive is nothing to do, not a crash', () => {
  const { store } = tempStore({ maxThreads: 2 });
  assert.equal(store.restoreArchived(), null);
  assert.equal(store.restoreArchived('some-chat'), null);
  assert.equal(store.archiveCount(), 0);
  assert.deepEqual(store.list(), []);
});

test('importing more chats than fit archives the rest and keeps archived chats', () => {
  const { store } = tempStore({ maxThreads: 2 });
  const make = (name, index) => ({
    id: `import-${index}`,
    title: name,
    updatedAt: new Date(Date.now() - index * 1000).toISOString(),
    messages: [user(name)],
  });
  const result = store.importAll({ threads: [make('a', 0), make('b', 1), make('c', 2)] });
  assert.equal(result.imported, 3);
  assert.equal(store.list().length, 2);
  assert.equal(store.archiveCount(), 1);
  assert.equal(result.total, 3, 'the import total should count the archive');

  // An export carries the archive back in, so a restore is lossless.
  const exported = { threads: store.all(), archived: store.archivedAll() };
  const second = tempStore({ maxThreads: 2 }).store;
  second.importAll(exported);
  assert.equal(second.list().length, 2);
  assert.equal(second.archiveCount(), 1);
  assert.equal(second.list().length + second.archiveCount(), 3);
});

test('a warning survives a restart until the dismissed one is cleared', () => {
  const { file } = tempStore();
  const now = Date.now();
  const threads = Array.from({ length: 4 }, (_, index) => ({
    id: `seed-${index}`,
    title: `chat ${index}`,
    createdAt: new Date(now - index * 60_000).toISOString(),
    updatedAt: new Date(now - index * 60_000).toISOString(),
    messages: [{ role: 'user', content: `message ${index}` }],
  }));
  fs.writeFileSync(file, JSON.stringify({ version: 1, threads }));

  const first = openStore(file, { maxThreads: 2 });
  assert.equal(first.warning().archived, 2);

  // The launch that follows must still explain the shorter list.
  const reopened = openStore(file, { maxThreads: 2 });
  assert.equal(reopened.warning().archived, 2, 'the explanation was lost on restart');
  assert.deepEqual(reopened.list().map((t) => t.title), ['chat 0', 'chat 1']);

  reopened.clearWarning();
  const afterClear = openStore(file, { maxThreads: 2 });
  assert.equal(afterClear.warning(), null, 'clearing did not survive a restart');
});

test('a damaged archive is quarantined, recovered from its backup and reported', async () => {
  const { file } = tempStore();
  const store = openStore(file, { maxThreads: 1 });
  for (const name of ['one', 'two', 'three']) {
    store.put(null, { messages: [user(name)] });
    await new Promise((resolve) => setTimeout(resolve, 3));
  }
  assert.equal(store.archiveCount(), 2);
  // The newest archive write left the one before it in threads-archive.json.bak.
  fs.writeFileSync(store.archivePath, '{ not json');

  const reopened = openStore(file, { maxThreads: 1 });
  const warning = reopened.warning();
  assert.equal(warning.archiveCorrupt.recovered, true, 'the archive backup was not used');
  assert.match(String(warning.archiveCorrupt.quarantined), /threads-archive\.json\.corrupt-/);
  assert.equal(
    fs.readFileSync(warning.archiveCorrupt.quarantined, 'utf8'),
    '{ not json',
    'the quarantined archive must keep its damaged bytes',
  );
  assert.equal(reopened.archiveCount(), 1, 'the last good archive was not restored');
  assert.equal(reopened.archived()[0].title, 'one');
  assert.equal(reopened.list().length, 1, 'the active chats were disturbed');

  // The recovered archive is written back, so the launch after that still has it.
  assert.equal(openStore(file, { maxThreads: 1 }).archiveCount(), 1);
});

test('a damaged archive with no backup is set aside, not read as empty', () => {
  const { store, file } = tempStore({ maxThreads: 1 });
  const archivePath = `${file.replace(/\.json$/i, '')}-archive.json`;
  fs.writeFileSync(archivePath, '{ not json');

  assert.equal(store.archiveCount(), 0);
  const warning = store.warning();
  assert.equal(warning.archiveCorrupt.recovered, false);
  assert.equal(warning.archiveCorrupt.threads, 0);
  assert.ok(fs.existsSync(warning.archiveCorrupt.quarantined), 'the damaged archive was deleted');

  // Using the archive again must not overwrite what was set aside.
  store.put(null, { messages: [user('one')] });
  store.put(null, { messages: [user('two')] });
  assert.equal(store.archiveCount(), 1);
  assert.equal(fs.readFileSync(warning.archiveCorrupt.quarantined, 'utf8'), '{ not json');
});
