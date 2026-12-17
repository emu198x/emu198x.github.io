import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detect, finds, startDownloads, startSearch } from '../src/scripts/downloads.js';

/**
 * The downloads page's script shows the buttons for one operating system and
 * searches the list. Two promises are worth a gate:
 *
 * - Choosing a computer never takes a download away. This runs the real script
 *   against a document and compares the reachable links before and after, so
 *   any way of hiding one fails, including ways nobody has thought of.
 * - A search can hide emulators, because the visitor asked it to, and clearing
 *   it brings every one of them back.
 *
 * The document knows nothing of CSS or layout, so what a visitor sees is
 * checked in a browser by the accessibility sweep.
 */

// --- the smallest document the script can be honest in -----------------------

// Only what the script touches, but with real semantics where it matters:
// moving a node detaches it from its old parent, hiding one hides its
// subtree, and clearing a node's content loses its children. A stub that
// merely records calls would pass every injection.
class ClassList {
  constructor(element) {
    this.element = element;
  }
  get set() {
    return new Set((this.element.attributes.get('class') ?? '').split(/\s+/).filter(Boolean));
  }
  write(set) {
    this.element.attributes.set('class', [...set].join(' '));
  }
  add(...names) {
    const set = this.set;
    for (const name of names) set.add(name);
    this.write(set);
  }
  remove(...names) {
    const set = this.set;
    for (const name of names) set.delete(name);
    this.write(set);
  }
  contains(name) {
    return this.set.has(name);
  }
  toggle(name) {
    const set = this.set;
    set.has(name) ? set.delete(name) : set.add(name);
    this.write(set);
  }
}

class Element {
  constructor(tag, attributes = {}) {
    this.tagName = tag.toUpperCase();
    this.attributes = new Map(Object.entries(attributes));
    this.childNodes = [];
    this.parentNode = null;
    this.style = {};
    this.classList = new ClassList(this);
    this.text = '';
  }

  get dataset() {
    const element = this;
    return new Proxy(
      {},
      {
        get(_target, key) {
          if (typeof key !== 'string') return undefined;
          return element.attributes.get(`data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`);
        },
        set(_target, key, value) {
          element.attributes.set(`data-${String(key)}`, String(value));
          return true;
        },
      },
    );
  }

  get hidden() {
    return this.attributes.has('hidden');
  }
  set hidden(value) {
    if (value) this.attributes.set('hidden', '');
    else this.attributes.delete('hidden');
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }
  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }
  hasAttribute(name) {
    return this.attributes.has(name);
  }
  removeAttribute(name) {
    this.attributes.delete(name);
  }

  get value() {
    return this.attributes.get('value') ?? '';
  }
  set value(value) {
    this.attributes.set('value', String(value));
  }
  addEventListener(type, listener) {
    (this.listeners ??= []).push({ type, listener });
  }
  fire(type) {
    for (const { type: on, listener } of this.listeners ?? []) if (on === type) listener({ preventDefault() {} });
  }
  focus() {}

  get textContent() {
    return this.text + this.childNodes.map((child) => child.textContent).join('');
  }
  set textContent(value) {
    this.childNodes = [];
    this.text = String(value);
  }
  set innerHTML(value) {
    // Not a parser: any assignment loses the children it replaced, which is
    // the part that matters to the count.
    this.childNodes = [];
    this.text = String(value).replace(/<[^>]*>/g, '');
  }
  set outerHTML(value) {
    this.parentNode?.removeChild(this);
  }

  detach(node) {
    const at = this.childNodes.indexOf(node);
    if (at !== -1) this.childNodes.splice(at, 1);
  }
  adopt(nodes) {
    for (const node of nodes) node.parentNode?.detach(node);
    for (const node of nodes) node.parentNode = this;
    return nodes;
  }
  append(...nodes) {
    this.childNodes.push(...this.adopt(nodes));
  }
  prepend(...nodes) {
    this.childNodes.unshift(...this.adopt(nodes));
  }
  replaceChildren(...nodes) {
    this.childNodes = this.adopt(nodes);
  }
  removeChild(node) {
    this.detach(node);
    node.parentNode = null;
    return node;
  }
  remove() {
    this.parentNode?.removeChild(this);
  }

  get children() {
    return [...this.childNodes];
  }

  descendants() {
    return this.childNodes.flatMap((child) => [child, ...child.descendants()]);
  }
  querySelectorAll(selector) {
    return this.descendants().filter((node) => matches(node, selector));
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

// Tag, .class and [attr] or [attr="value"], in any combination — the shapes
// the page's own script uses.
function matches(node, selector) {
  const parts = selector.trim().match(/^([a-z]*)((?:\.[\w-]+|\[[^\]]+\])*)$/i);
  assert.ok(parts, `the fake document cannot parse the selector ${selector}`);
  const [, tag, rest] = parts;
  if (tag && node.tagName !== tag.toUpperCase()) return false;
  for (const token of rest.match(/\.[\w-]+|\[[^\]]+\]/g) ?? []) {
    if (token.startsWith('.')) {
      if (!node.classList.contains(token.slice(1))) return false;
    } else {
      const [name, value] = token.slice(1, -1).split('=');
      if (!node.attributes.has(name)) return false;
      if (value !== undefined && node.attributes.get(name) !== value.replace(/^["']|["']$/g, '')) {
        return false;
      }
    }
  }
  return true;
}

function element(tag, attributes, children = []) {
  const node = new Element(tag, attributes);
  node.append(...children);
  return node;
}

const EMULATORS = [
  { group: 'Commodore', crate: 'emu198x-amiga', terms: ['Commodore Amiga', 'Commodore', 'A500', 'A1200'] },
  { group: 'Commodore', crate: 'emu198x-c64', terms: ['Commodore 64 and 128', 'Commodore', 'C64', 'C128'] },
  { group: 'Other', crate: 'emu198x-amstrad-cpc', terms: ['Amstrad CPC', 'Amstrad', 'CPC 464', 'CPC 6128'] },
  { group: 'Other', crate: 'emu198x-sega-mega-drive', terms: ['Mega Drive', 'Sega', 'Genesis'] },
];
const BUILDS = [
  ['macos', 'aarch64-apple-darwin.tar.gz'],
  ['macos', 'x86_64-apple-darwin.tar.gz'],
  ['windows', 'x86_64-pc-windows-msvc.zip'],
  ['linux', 'x86_64-unknown-linux-gnu.tar.gz'],
  ['linux', 'aarch64-unknown-linux-gnu.tar.gz'],
];
const url = (crate, file) => `https://github.com/emu198x/emu198x/releases/download/v0.5.0/${crate}-${file}`;

function emulator({ crate, terms }, builds = BUILDS) {
  const link = ([, file]) => element('a', { href: url(crate, file) });
  const systems = [...new Set(builds.map(([os]) => os))];
  return element('li', { 'data-emulator': '', 'data-terms': JSON.stringify(terms) }, [
    ...systems.map((os) => element('div', { 'data-main': os, hidden: '' }, builds.filter(([on]) => on === os).map(link))),
    element('details', {}, [element('summary', {}, [element('span', { 'data-others-label': '' })]), ...builds.map(link)]),
  ]);
}

function buildDocument(list = EMULATORS.map((entry) => emulator(entry))) {
  const groups = new Map();
  list.forEach((node, at) => {
    const name = EMULATORS[at].group;
    if (!groups.has(name)) groups.set(name, element('section', { 'data-group': '' }));
    groups.get(name).append(node);
  });
  const root = element('body', {}, [
    element('div', { id: 'finder', hidden: '' }, [
      element('input', { id: 'find' }),
      element('select', { id: 'platform' }),
      element('p', { id: 'platform-note', hidden: '' }),
    ]),
    element('nav', { id: 'makers' }),
    element('p', { id: 'search-status' }),
    element('div', { id: 'no-match', hidden: '' }, [
      element('span', { id: 'no-match-query' }),
      element('button', { id: 'clear-search' }),
    ]),
    ...groups.values(),
  ]);
  const document = {
    getElementById: (id) => root.querySelector(`[id="${id}"]`),
    querySelectorAll: (selector) => root.querySelectorAll(selector),
  };
  return { document, root };
}

// A link a reader can reach: still in the tree, and no ancestor hiding it.
/**
 * Every download the page still offers, by any route a person could take.
 *
 * "Reachable" is deliberately wider than "visible". A link that is on screen
 * but carries aria-hidden is gone for a screen reader; one with tabindex="-1"
 * is gone for the keyboard. Both leave the DOM untouched, so a check that only
 * looked at display and visibility would call them reachable and let the page
 * quietly stop offering most of its archives to some of its readers.
 *
 * Known limit, stated rather than left to be discovered: this walks the tree,
 * it does not lay it out. Hiding by clipping — height 0 with overflow hidden,
 * or moving an item off-screen — is invisible here, and would need a real
 * layout engine to catch. The property is "still offered", and geometry is
 * the part of that this cannot see.
 */
function reachableDownloads(root) {
  const found = [];
  const walk = (node) => {
    if (node.hidden) return;
    const display = node.style?.display ?? '';
    const visibility = node.style?.visibility ?? '';
    if (display === 'none' || visibility === 'hidden') return;
    if (node.getAttribute?.('aria-hidden') === 'true') return;
    if (node.getAttribute?.('inert') !== null && node.getAttribute?.('inert') !== undefined) return;
    if (node.tagName === 'A' && (node.getAttribute('href') ?? '').includes('/releases/download/')) {
      if (node.getAttribute('tabindex') === '-1') return;
      found.push(node.getAttribute('href'));
    }
    for (const child of node.childNodes) walk(child);
  };
  walk(root);
  return found;
}

async function open(navigator, { location, list } = {}) {
  const page = buildDocument(list);
  const before = new Set(reachableDownloads(page.root));
  startDownloads({ document: page.document, navigator });
  startSearch({ document: page.document, location });
  const get = (id) => page.document.getElementById(id);
  return {
    ...page,
    get,
    before,
    reachable: () => new Set(reachableDownloads(page.root)),
    buttons: () => page.root.querySelectorAll('[data-main]').filter((main) => !main.hidden)
      .map((main) => main.querySelectorAll('a').map((link) => link.getAttribute('href'))),
    shown: () => page.root.querySelectorAll('[data-emulator]')
      .filter((node) => !node.hidden && !node.parentNode.hidden).length,
    type: (query) => {
      get('find').value = query;
      get('find').fire('input');
    },
    pick: (platform) => {
      get('platform').value = platform;
      get('platform').fire('change');
    },
  };
}

const SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15';
const MAC = { userAgent: SAFARI, maxTouchPoints: 0 };

// --- which system -------------------------------------------------------------

for (const [name, navigator, os] of [
  ['Chrome on a Mac', { userAgent: '', userAgentData: { platform: 'macOS' } }, 'macos'],
  ['Safari', MAC, 'macos'],
  ['Windows with no client hints', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }, 'windows'],
  ['Chrome on Linux', { userAgent: '', userAgentData: { platform: 'Linux' } }, 'linux'],
  ['Firefox on Linux', { userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0' }, 'linux'],
  ['an iPad asking for desktop pages', { userAgent: SAFARI, maxTouchPoints: 5 }, null],
  ['an iPhone', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)' }, null],
  ['Android', { userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 9)' }, null],
  ['Android with client hints', { userAgent: '', userAgentData: { platform: 'Android' } }, null],
  ['Chrome OS', { userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)' }, null],
]) {
  test(`${name}: ${os ?? 'no system is chosen, and the page says why'}`, async () => {
    assert.equal(detect(navigator), os);
    const page = await open(navigator);
    assert.equal(page.get('platform').value, os ?? '');
    assert.equal(page.get('platform-note').hidden, os !== null);
  });
}

// --- choosing never takes a download away -------------------------------------

test('a Mac is offered both processors for every emulator, Apple silicon first', async () => {
  const page = await open(MAC);
  assert.deepEqual(page.buttons(), EMULATORS.map(({ crate }) => [url(crate, BUILDS[0][1]), url(crate, BUILDS[1][1])]));
  assert.equal(page.get('finder').hidden, false);
});

for (const os of ['macos', 'windows', 'linux', '']) {
  test(`choosing ${os || 'no computer'} leaves every download reachable`, async () => {
    const page = await open(MAC);
    page.pick(os);
    assert.equal(page.before.size, EMULATORS.length * BUILDS.length);
    assert.deepEqual(page.reachable(), page.before);
    assert.deepEqual(page.buttons(), os
      ? EMULATORS.map(({ crate }) => BUILDS.filter(([on]) => on === os).map(([, file]) => url(crate, file)))
      : []);
  });
}

test('an emulator with no build for the system offers its list', async () => {
  const list = EMULATORS.map((entry, at) => emulator(entry, at === 0 ? BUILDS.slice(0, 2) : BUILDS));
  const page = await open({ userAgent: 'Mozilla/5.0 (Windows NT 10.0)' }, { list });
  assert.equal(page.buttons().length, EMULATORS.length - 1);
  assert.equal(list[0].querySelector('[data-others-label]').textContent, 'Choose a download');
  assert.equal(list[1].querySelector('[data-others-label]').textContent, 'Other downloads');
});

test('a chosen computer lasts for the visit, and the next visit detects again', async () => {
  const first = await open(MAC);
  first.pick('windows');
  const second = await open(MAC);
  assert.equal(second.get('platform').value, 'macos');
});

// --- search -------------------------------------------------------------------

for (const [query, crates] of [
  ['a1200', ['emu198x-amiga']],
  ['CPC 6128', ['emu198x-amstrad-cpc']],
  ['cpc6128', ['emu198x-amstrad-cpc']],
  ['megadrive', ['emu198x-sega-mega-drive']],
  ['genesis', ['emu198x-sega-mega-drive']],
  ['commodore', ['emu198x-amiga', 'emu198x-c64']],
  ['commodore 64', ['emu198x-c64']],
  ['c 64', ['emu198x-c64']],
  ['playstation', []],
  ['rive', []],
]) {
  test(`searching for "${query}" finds ${crates.join(' and ') || 'nothing'}`, () => {
    assert.deepEqual(EMULATORS.filter(({ terms }) => finds(query, terms)).map(({ crate }) => crate), crates);
  });
}

test('a search hides the rest, and clearing it brings every download back', async () => {
  const page = await open(MAC);
  page.type('amiga');
  assert.equal(page.shown(), 1);
  assert.equal(page.get('search-status').textContent, '1 emulator found.');
  page.type('');
  assert.equal(page.shown(), EMULATORS.length);
  assert.deepEqual(page.reachable(), page.before);
  assert.equal(page.get('makers').hidden, false);
});

test('a search that finds nothing says so and offers the whole list', async () => {
  const page = await open(MAC);
  page.type('playstation');
  assert.equal(page.shown(), 0);
  assert.equal(page.get('no-match').hidden, false);
  assert.equal(page.get('no-match-query').textContent, 'playstation');
  page.get('clear-search').fire('click');
  assert.equal(page.get('find').value, '');
  assert.equal(page.get('no-match').hidden, true);
  assert.deepEqual(page.reachable(), page.before);
});

test('a link can open the page on one emulator', async () => {
  const page = await open(MAC, { location: { search: '?q=amiga' } });
  assert.equal(page.get('find').value, 'amiga');
  assert.equal(page.shown(), 1);
});
