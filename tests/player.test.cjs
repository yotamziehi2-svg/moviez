const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const listeners = {};
  const timers = new Map();
  let timerId = 0;
  const window = { addEventListener: (type, fn) => { listeners[type] = fn; } };
  const context = {
    window, document: { createElement: () => ({}) },
    setTimeout: fn => { timers.set(++timerId, fn); return timerId; },
    clearTimeout: id => timers.delete(id), Date,
  };
  vm.runInNewContext(fs.readFileSync('player.js', 'utf8'), context);
  const frame = { contentWindow: {}, src: '' };
  const statuses = [];
  const playback = [];
  const player = window.MovieZPlayer.createPlayer(frame, s => statuses.push(s), p => playback.push(p));
  return { player, frame, statuses, playback, listeners, timers, api: window.MovieZPlayer };
}

test('la sélection automatique essaie la source suivante après un délai sans chargement', () => {
  const { player, frame, statuses, timers } = setup();
  player.load({ id: 12, type: 'movie' }, 1, 1, 'auto');
  assert.match(frame.src, /vidzee\.wtf\/embed\/movie\/12/);
  [...timers.values()][0]();
  assert.match(frame.src, /vidzee\.wtf\/v2\/embed\/movie\/12/);
  assert.equal(statuses.at(-1).source, 'vidzee2');
  player.stop();
  assert.equal(frame.src, 'about:blank');
});

test('seuls les événements du lecteur courant confirment la lecture', () => {
  const { player, frame, statuses, playback, listeners } = setup();
  player.load({ id: 12, type: 'movie' }, 1, 1, 'vidzee');
  const event = {
    origin: 'https://player.vidzee.wtf', source: frame.contentWindow,
    data: { type: 'PLAYER_EVENT', data: {
      event: 'timeupdate', currentTime: 30, duration: 600, tmdbId: 12, mediaType: 'movie',
    } },
  };
  listeners.message({ ...event, origin: 'https://example.com' });
  assert.equal(playback.length, 0);
  listeners.message(event);
  assert.equal(statuses.at(-1).state, 'playing');
  assert.equal(playback[0].time, 30);
  player.stop();
  listeners.message(event);
  assert.equal(playback.length, 1);
});

test('une page ouverte reste à vérifier et peut être confirmée manuellement', () => {
  const { player, frame, statuses } = setup();
  player.load({ id: 43, type: 'tv' }, 2, 3, 'vidsrc');
  assert.match(frame.src, /tv\/43\/2\/3/);
  frame.onload();
  assert.equal(statuses.at(-1).state, 'unconfirmed');
  assert.equal(statuses.at(-1).canConfirm, true);
  player.confirm();
  assert.equal(statuses.at(-1).state, 'confirmed');
});
