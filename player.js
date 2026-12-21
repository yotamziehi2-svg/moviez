// Intégrations de lecteurs MovieZ. Les sources sans événements restent à confirmer.
(function () {
  'use strict';

  const sources = [
    {
      id: 'vidzee', name: 'VidZee', origin: 'https://player.vidzee.wtf',
      url: (m, s, e) => m.type === 'movie'
        ? `https://player.vidzee.wtf/embed/movie/${m.id}`
        : `https://player.vidzee.wtf/embed/tv/${m.id}/${s}/${e}`,
    },
    {
      id: 'vidzee2', name: 'VidZee V2', origin: 'https://player.vidzee.wtf',
      url: (m, s, e) => m.type === 'movie'
        ? `https://player.vidzee.wtf/v2/embed/movie/${m.id}`
        : `https://player.vidzee.wtf/v2/embed/tv/${m.id}/${s}/${e}`,
    },
    {
      id: 'vidzy', name: 'Vidzy (VF)',
      url: (m, s, e) => m.type === 'movie'
        ? `https://vidzy.org/movie/${m.id}`
        : `https://vidzy.org/serie/${m.id}/${s}/${e}`,
    },
    {
      id: 'vidsrc', name: 'VidSrc',
      url: (m, s, e) => m.type === 'movie'
        ? `https://vidsrc.to/embed/movie/${m.id}`
        : `https://vidsrc.to/embed/tv/${m.id}/${s}/${e}`,
    },
    {
      id: 'embedsu', name: 'Embed.su',
      url: (m, s, e) => m.type === 'movie'
        ? `https://embed.su/embed/movie/${m.id}`
        : `https://embed.su/embed/tv/${m.id}/${s}/${e}`,
    },
    {
      id: 'superembed', name: 'SuperEmbed',
      url: (m, s, e) => m.type === 'movie'
        ? `https://multiembed.mov/?video_id=${m.id}&tmdb=1`
        : `https://multiembed.mov/?video_id=${m.id}&tmdb=1&s=${s}&e=${e}`,
    },
  ];

  function normalizeSource(id) {
    return id === 'auto' || sources.some(source => source.id === id) ? id : 'auto';
  }

  function populateSelect(select, selected) {
    const automatic = document.createElement('option');
    automatic.value = 'auto';
    automatic.textContent = 'Automatique';
    select.replaceChildren(automatic, ...sources.map(source => {
      const option = document.createElement('option');
      option.value = source.id;
      option.textContent = source.name;
      return option;
    }));
    select.value = normalizeSource(selected);
  }

  function createPlayer(frame, onStatus, onPlayback) {
    let session = null;
    let timer = null;
    let lastSavedAt = 0;
    const confirmed = new Set();
    const states = new Map();
    let activeSource = sources[0].id;

    function key(media, season, episode, source) {
      return [media.type, media.id, season, episode, source].join(':');
    }

    function stop() {
      clearTimeout(timer);
      session = null;
      frame.onload = null;
      frame.onerror = null;
      frame.src = 'about:blank';
    }

    function load(media, season, episode, preferred) {
      const automatic = preferred === 'auto';
      const candidates = automatic
        ? [...sources].sort((a, b) => Number(confirmed.has(key(media, season, episode, b.id))) -
            Number(confirmed.has(key(media, season, episode, a.id))))
        : [sources.find(s => s.id === normalizeSource(preferred)) || sources[0]];

      function attempt(index) {
        clearTimeout(timer);
        const source = candidates[index];
        activeSource = source.id;
        const current = { media, season, episode, source, state: 'loading', loaded: false };
        session = current;
        lastSavedAt = 0;
        const previouslyConfirmed = confirmed.has(key(media, season, episode, source.id));
        const report = (state, canConfirm = false) => {
          states.set(key(media, season, episode, source.id), state);
          onStatus({ source: source.id, state, previouslyConfirmed, canConfirm });
        };
        const fallback = () => {
          if (session !== current) return;
          if (automatic && index + 1 < candidates.length) {
            states.set(key(media, season, episode, source.id), 'error');
            attempt(index + 1);
          } else {
            current.state = 'error';
            report('error');
          }
        };
        report('loading');
        frame.onload = () => {
          if (session !== current || current.state === 'playing' || current.state === 'paused') return;
          current.loaded = true;
          clearTimeout(timer);
          current.state = 'unconfirmed';
          report('unconfirmed', true);
        };
        frame.onerror = fallback;
        timer = setTimeout(() => {
          if (session !== current || current.state === 'playing' || current.state === 'paused') return;
          if (!current.loaded) fallback();
        }, 12000);
        frame.src = source.url(media, season, episode);
      }
      attempt(0);
    }

    function handleMessage(event) {
      const current = session;
      if (!current || !current.source.origin || event.origin !== current.source.origin ||
          event.source !== frame.contentWindow || event.data?.type !== 'PLAYER_EVENT') return;
      const data = event.data.data;
      if (!data || String(data.tmdbId) !== String(current.media.id) || data.mediaType !== current.media.type) return;
      if (current.media.type === 'tv' &&
          (Number(data.season) !== current.season || Number(data.episode) !== current.episode)) return;
      if (!['play', 'pause', 'seeked', 'ended', 'timeupdate'].includes(data.event)) return;
      const time = Number(data.currentTime);
      const duration = Number(data.duration);
      if (!Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0 || time < 0) return;
      clearTimeout(timer);
      const played = data.event === 'play' || data.event === 'ended' || (data.event === 'timeupdate' && time > 0);
      if (played) confirmed.add(key(current.media, current.season, current.episode, current.source.id));
      const state = data.event === 'ended' ? 'ended' : data.event === 'pause' ? 'paused'
        : played ? 'playing' : current.state;
      if (state !== current.state) {
        current.state = state;
        states.set(key(current.media, current.season, current.episode, current.source.id), state);
        onStatus({ source: current.source.id, state, previouslyConfirmed: confirmed.has(key(current.media, current.season, current.episode, current.source.id)), canConfirm: false });
      }
      if (data.event !== 'timeupdate' || Date.now() - lastSavedAt >= 5000) {
        lastSavedAt = Date.now();
        onPlayback({ media: current.media, season: current.season, episode: current.episode,
          time: Math.min(time, duration), duration, event: data.event });
      }
    }

    function confirm() {
      if (!session) return;
      confirmed.add(key(session.media, session.season, session.episode, session.source.id));
      session.state = 'confirmed';
      states.set(key(session.media, session.season, session.episode, session.source.id), 'confirmed');
      onStatus({ source: session.source.id, state: 'confirmed', previouslyConfirmed: true, canConfirm: false });
    }

    function next(id) {
      const index = sources.findIndex(source => source.id === (id === 'auto' ? activeSource : id));
      return sources[(index + 1) % sources.length].id;
    }

    function describe(select) {
      if (!session) return;
      for (const source of sources) {
        const option = [...select.options].find(o => o.value === source.id);
        if (!option) continue;
        const sourceKey = key(session.media, session.season, session.episode, source.id);
        const state = states.get(sourceKey);
        const suffix = confirmed.has(sourceKey) ? ' · confirmée'
          : state === 'error' ? ' · indisponible'
          : state === 'unconfirmed' ? ' · à vérifier' : '';
        option.textContent = source.name + suffix;
      }
    }

    window.addEventListener('message', handleMessage);
    return { load, stop, confirm, next, describe };
  }

  window.MovieZPlayer = { sources, normalizeSource, populateSelect, createPlayer };
})();
