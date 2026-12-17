/**
 * Show the builds for the visitor's operating system, and find an emulator by
 * name. /downloads/ uses both, /systems/ the search, and each machine's page the
 * builds.
 *
 * Every archive is in the HTML before this runs. The script shows one of the
 * button groups already in each emulator's entry and leaves the full list
 * alone, so a wrong guess costs a visitor one more click and never a download.
 *
 * It asks for the operating system only. Safari and Firefox do not say which
 * processor a Mac has, so each processor gets its own button instead.
 */

/** 'macos', 'windows', 'linux', or null for a system with no build. */
export function detect(navigator) {
  const platform = navigator.userAgentData?.platform;
  if (platform === 'macOS') return 'macos';
  if (platform === 'Windows') return 'windows';
  if (platform === 'Linux') return 'linux';
  if (platform) return null;

  // Phones and Chrome OS borrow desktop names in this string: Android says
  // Linux and an iPhone says "like Mac OS X". None of them can run a build.
  const agent = navigator.userAgent;
  if (/Android|CrOS|iPhone|iPad|iPod/.test(agent)) return null;
  if (/Windows/.test(agent)) return 'windows';
  // An iPad also asks for desktop pages as a Mac. No Mac has a touchscreen.
  if (/Macintosh|Mac OS X/.test(agent)) return navigator.maxTouchPoints > 1 ? null : 'macos';
  if (/Linux|X11/.test(agent)) return 'linux';
  return null;
}

/** Show the buttons for one operating system. */
export function chooseSystem(document, os) {
  for (const group of document.querySelectorAll('[data-main]')) {
    group.hidden = group.getAttribute('data-main') !== os;
  }
  for (const emulator of document.querySelectorAll('[data-emulator]')) {
    const found = [...emulator.querySelectorAll('[data-main]')].some((group) => !group.hidden);
    emulator.querySelector('[data-others-label]').textContent = found ? 'Other downloads' : 'Choose a download';
  }
}

const words = (text) => text.toLowerCase().split(/[^a-z0-9+]+/).filter(Boolean);
const squash = (text) => words(text).join('');

/**
 * Whether a search finds an emulator. Each word typed may start any word of
 * any name ("cpc 6128", "commodore 64"), or the whole search may be a name
 * spaced another way ("megadrive", "zx 81").
 */
export function finds(query, terms) {
  const wanted = words(query);
  if (wanted.length === 0) return true;
  const all = terms.flatMap(words);
  if (wanted.every((word) => all.some((candidate) => candidate.startsWith(word)))) return true;
  const joined = squash(query);
  return terms.some((term) => squash(term).startsWith(joined));
}

/** Show only what a search finds. An empty search shows everything. */
export function search(document, query) {
  let shown = 0;
  for (const group of document.querySelectorAll('[data-group]')) {
    let inGroup = 0;
    for (const emulator of group.querySelectorAll('[data-emulator]')) {
      const hit = finds(query, JSON.parse(emulator.getAttribute('data-terms')));
      emulator.hidden = !hit;
      if (hit) inGroup += 1;
    }
    group.hidden = inGroup === 0;
    shown += inGroup;
  }

  const searching = words(query).length > 0;
  document.getElementById('makers').hidden = searching;
  document.getElementById('no-match').hidden = shown > 0;
  document.getElementById('no-match-query').textContent = query.trim();
  document.getElementById('search-status').textContent = !searching
    ? ''
    : shown === 1 ? '1 emulator found.' : `${shown} emulators found.`;
  return shown;
}

export function startSearch({ document, location }) {
  const field = document.getElementById('find');
  document.getElementById('finder').hidden = false;

  field.addEventListener('input', () => search(document, field.value));
  field.form?.addEventListener('submit', (event) => event.preventDefault());
  document.getElementById('clear-search').addEventListener('click', () => {
    field.value = '';
    search(document, '');
    field.focus();
  });

  const query = new URLSearchParams(location?.search ?? '').get('q');
  if (query) {
    field.value = query;
    search(document, query);
  }
}

/**
 * The choice is not stored. A remembered one looks like detection that does not
 * work: choose Windows once, and a Mac is offered Windows on every later visit.
 */
export function startDownloads({ document, navigator }) {
  const picker = document.getElementById('platform');
  const note = document.getElementById('platform-note');

  const os = detect(navigator);
  picker.value = os ?? '';
  note.hidden = os !== null;
  chooseSystem(document, os);

  picker.addEventListener('change', () => {
    note.hidden = true;
    chooseSystem(document, picker.value || null);
  });
}
