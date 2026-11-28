// Unit coverage for the shared composer fallback notice.
//
// shared/fallback-note.js has no load-time DOM use, so it imports directly;
// each test installs a stub document and the real cooling core behind
// globalThis, then drives the factory in milliseconds. The browser suites
// still cover the wiring into each page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retryLabel } from '../shared/cooling.js';
import { createFallbackNote, fallbackAnsweredText, fallbackBackText, shortNoteId } from '../shared/fallback-note.js';

function stubElement() {
  return {
    hidden: true,
    textContent: '',
    dataset: {},
    children: [],
    appendChild(node) {
      this.children.push(node);
      return node;
    },
  };
}

function installDocument(note) {
  globalThis.document = {
    getElementById: (id) => (id === 'fallbackNote' ? note : null),
    createElement: () => stubElement(),
    createTextNode: (text) => ({ text }),
  };
  globalThis.FreewayCooling = { retryLabel };
}

test('ids shorten the same way for both editions', () => {
  assert.equal(shortNoteId('openai/gpt-4o-mini:free'), 'openai/gpt-4o-mini');
  assert.equal(shortNoteId('mock/alpha-free'), 'mock/alpha-free');
  assert.equal(shortNoteId(''), '');
});

test('wording names the fallback and the preferred model', () => {
  assert.equal(
    fallbackAnsweredText('mock/beta-free', 'mock/alpha-free'),
    'Answered via mock/beta-free instead of mock/alpha-free',
  );
  assert.equal(fallbackBackText('mock/alpha-free'), 'mock/alpha-free is back — next answer uses it.');
});

test('a cooling fallback counts down, then says it is back', async () => {
  const note = stubElement();
  installDocument(note);
  const until = Date.now() + 60;
  const notice = createFallbackNote({ getUntil: async () => until });
  await notice.show('mock/beta-free', 'mock/alpha-free');
  assert.equal(note.hidden, false);
  assert.match(note.textContent, /Answered via mock\/beta-free instead of mock\/alpha-free — mock\/alpha-free cooling, /);
  assert.equal(note.children.length, 2);
  assert.equal(note.children[0].dataset.until, String(until));
  assert.match(note.children[0].textContent, /retry in \ds/);
  await new Promise((resolve) => setTimeout(resolve, until - Date.now() + 50));
  assert.equal(note.textContent, 'mock/alpha-free is back — next answer uses it.');
});

test('an unknown cooldown still names the fallback without a countdown', async () => {
  const note = stubElement();
  installDocument(note);
  const notice = createFallbackNote({ getUntil: async () => 0 });
  await notice.show('mock/beta-free', 'mock/alpha-free');
  assert.equal(note.hidden, false);
  assert.equal(note.textContent, 'Answered via mock/beta-free instead of mock/alpha-free.');
});

test('a direct answer from the preferred model stays quiet', async () => {
  const note = stubElement();
  installDocument(note);
  const notice = createFallbackNote({ getUntil: async () => Date.now() + 60_000 });
  await notice.show('mock/alpha-free', 'mock/alpha-free');
  assert.equal(note.hidden, true);
  assert.equal(note.textContent, '');
});

test('clearing hides the note and cancels the is-back flip', async () => {
  const note = stubElement();
  installDocument(note);
  const notice = createFallbackNote({ getUntil: async () => Date.now() + 60 });
  await notice.show('mock/beta-free', 'mock/alpha-free');
  notice.clear();
  assert.equal(note.hidden, true);
  assert.equal(note.textContent, '');
  await new Promise((resolve) => setTimeout(resolve, 120));
  assert.equal(note.textContent, '');
});
