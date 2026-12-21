/**
 * =========================================================================
 * MovieZ — APPLICATION CLIENT COMPLÈTE (DARK CINEMA PREMIUM)
 * Architecture SPA : Sidebar persistante, 9 Vues, Carrousels, Recherche avancée,
 * Fiche détaillée avec saisons/épisodes, Lecteur plein écran multi-serveurs
 * (Vidzy, VidSrc, EmbedSu, SuperEmbed), Profil avec statistiques, Sauvegardes JSON.
 * =========================================================================
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. CONFIGURATION & CONSTANTES TMDB
  // =========================================================================
  const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
  const TMDB_IMG_POSTER = 'https://image.tmdb.org/t/p/w500';
  const TMDB_IMG_BACKDROP = 'https://image.tmdb.org/t/p/original';
  const FALLBACK_POSTER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80';
  const FALLBACK_BACKDROP = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1400&q=80';

  // Récupération de la clé API TMDB
  let apiKey = (window.CONFIG && window.CONFIG.TMDB_API_KEY) ||
    localStorage.getItem('tmdb_api_key') ||
    'b50b12e7db90800c59536e2bbd8f4aa7';

  // Clés de stockage persistant (Local Storage + Cookies de secours)
  const STORAGE_KEYS = {
    wishlist: 'zetflix_wishlist',
    history: 'zetflix_history',
    downloads: 'zetflix_downloads',
    settings: 'zetflix_settings',
    profile: 'zetflix_profile',
    notifications: 'zetflix_notifications',
  };

  function storageGet(key, fallback = []) {
    try {
      const val = localStorage.getItem(key);
      if (val) return JSON.parse(val);
    } catch (e) {}
    try {
      const match = document.cookie.match(new RegExp('(^| )' + key + '=([^;]+)'));
      if (match) return JSON.parse(decodeURIComponent(match[2]));
    } catch (e) {}
    return fallback;
  }

  function storageSet(key, data) {
    const json = JSON.stringify(data);
    try {
      localStorage.setItem(key, json);
    } catch (e) {}
    try {
      const expires = new Date(Date.now() + 365 * 864e5).toUTCString();
      const truncated = json.length > 3800 ? JSON.stringify(data.slice(0, 15)) : json;
      document.cookie = `${key}=${encodeURIComponent(truncated)};expires=${expires};path=/;SameSite=Lax`;
    } catch (e) {}
  }

  // Listes persistantes en mémoire
  let wishlist = storageGet(STORAGE_KEYS.wishlist, []);
  let historyList = storageGet(STORAGE_KEYS.history, []);
  let settings = storageGet(STORAGE_KEYS.settings, {
    preferredServer: 'auto',
    playbackQuality: 'auto',
    smoothAnim: true,
  });

  // Profil par défaut (Conforme à la maquette)
  let profile = storageGet(STORAGE_KEYS.profile, {
    name: 'Ziehi Yotam',
    tier: 'Premium',
    email: 'ziehi.yotam@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=260&q=80',
    joinedDate: 'Abonné depuis le 12 janv. 2026',
    expiryDate: 'Actif jusqu\'au 12 fév. 2027',
  });

  // Bibliothèque de téléchargements simulée par défaut (12 titres premium)
  let defaultDownloads = [
    { id: 603692, title: 'John Wick: Chapter 4', media_type: 'movie', poster_path: '/vZloFAK7NKnMGKEsl6Zi7GJfMeF.jpg', vote_average: 8.2, release_date: '2023', size: '3.4 Go', progress: 100 },
    { id: 634649, title: 'Spider-Man: No Way Home', media_type: 'movie', poster_path: '/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg', vote_average: 8.0, release_date: '2021', size: '2.8 Go', progress: 100 },
    { id: 27205, title: 'Inception', media_type: 'movie', poster_path: '/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg', vote_average: 8.4, release_date: '2010', size: '2.9 Go', progress: 100 },
    { id: 157336, title: 'Interstellar', media_type: 'movie', poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', vote_average: 8.4, release_date: '2014', size: '3.6 Go', progress: 100 },
    { id: 76600, title: 'Avatar: The Way of Water', media_type: 'movie', poster_path: '/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg', vote_average: 7.7, release_date: '2022', size: '3.8 Go', progress: 100 },
    { id: 414906, title: 'The Batman', media_type: 'movie', poster_path: '/74xTEgt7R36Fpooo50r9T25onhq.jpg', vote_average: 7.7, release_date: '2022', size: '3.1 Go', progress: 100 },
    { id: 693134, title: 'Dune: Part Two', media_type: 'movie', poster_path: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', vote_average: 8.3, release_date: '2024', size: '3.9 Go', progress: 100 },
    { id: 85937, title: 'Demon Slayer: Kimetsu no Yaiba', media_type: 'tv', poster_path: '/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg', vote_average: 8.7, release_date: '2019', size: '1.9 Go', progress: 100 },
    { id: 299534, title: 'Avengers: Endgame', media_type: 'movie', poster_path: '/or06FN3Dka5tukK1e9sl16pB3iy.jpg', vote_average: 8.3, release_date: '2019', size: '3.7 Go', progress: 100 },
    { id: 155, title: 'The Dark Knight', media_type: 'movie', poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg', vote_average: 8.5, release_date: '2008', size: '2.7 Go', progress: 100 },
    { id: 475557, title: 'Joker', media_type: 'movie', poster_path: '/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', vote_average: 8.2, release_date: '2019', size: '2.5 Go', progress: 100 },
    { id: 361743, title: 'Top Gun: Maverick', media_type: 'movie', poster_path: '/62HCnUTziyWcpDaBO2i1DX17ljH.jpg', vote_average: 8.2, release_date: '2022', size: '2.6 Go', progress: 100 },
  ];
  let downloadsList = storageGet(STORAGE_KEYS.downloads, defaultDownloads);

  // =========================================================================
  // 2. ÉTAT GLOBAL DE L'APPLICATION
  // =========================================================================
  let currentView = 'home';
  let catalogType = 'movie'; // 'movie' ou 'tv'
  let heroSlides = [];
  let currentHeroIdx = 0;

  // État lecteur vidéo
  let activeMedia = null;
  let currentSeason = 1;
  let currentEpisode = 1;
  let currentServer = MovieZPlayer.normalizeSource(settings.preferredServer);
  let videoEngine = null;
  let activeSource = 'vidzee';
  let playerRequestId = 0;
  let trailerMode = false;


  // État recherche avancée
  let searchDebounceTimer = null;
  let activeSearchCategory = 'all'; // 'all', 'movie', 'tv', ou genre id

  // =========================================================================
  // 3. APPELS API TMDB (AVEC GESTION D'ERREURS & FALLBACKS)
  // =========================================================================
  async function fetchTMDB(endpoint, params = {}) {
    if (!apiKey) throw new Error('Clé API TMDB non configurée.');
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.set('language', 'fr-FR');
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, v);
      }
    }

    const headers = { Accept: 'application/json' };
    if (apiKey.startsWith('eyJ')) {
      headers['Authorization'] = `Bearer ${apiKey.trim()}`;
    } else {
      url.searchParams.set('api_key', apiKey.trim());
    }

    const res = await fetch(url.toString(), { headers });
    if (!res.ok) throw new Error(`TMDB error ${res.status}`);
    return res.json();
  }

  function isMovie(item) {
    if (!item) return true;
    if (item.media_type === 'tv' || item.type === 'tv') return false;
    if (item.media_type === 'movie' || item.type === 'movie') return true;
    if (item.number_of_seasons !== undefined || item.seasons !== undefined) return false;
    if (item.first_air_date) return false;
    if (item.name && !item.title) return false;
    return true;
  }

  function formatTime(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const hours = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (hours > 0) {
      return `${hours}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  }

  // =========================================================================
  // 4. ROUTEUR SPA (SWITCHVIEW) & GESTION DE L'INTERFACE
  // =========================================================================
  function switchView(viewName, { focusSearch = true } = {}) {
    stopPagination();
    currentView = viewName;

    // Fermer les menus déroulants ouverts
    closeAllDropdowns();

    // Mettre à jour la navigation active (Sidebar & Mobile)
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.mobile-bottom-bar .mob-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    // Masquer toutes les sections et afficher la vue courante
    document.querySelectorAll('.view-screen').forEach(sec => {
      sec.classList.remove('active');
    });

    // Adapter les vues composites (ex: 'movies' ou 'series' -> view-catalog)
    let targetSectionId = `view-${viewName}`;
    if (viewName === 'movies' || viewName === 'series') {
      targetSectionId = 'view-catalog';
    }

    const targetSection = document.getElementById(targetSectionId);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    // Scroll tout en haut du viewport
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Initialisation ou rechargement selon la vue sélectionnée
    switch (viewName) {
      case 'home':
        loadHomeData();
        break;
      case 'movies':
        document.getElementById('catalogSortSelect').style.display = '';
        catalogType = 'movie';
        document.getElementById('catalogViewTitle').textContent = 'Films & Blockbusters';
        document.getElementById('catalogViewSubtitle').textContent = 'Explorez tous les chefs-d\'œuvre cinématographiques en haute définition.';
        loadCatalogData();
        break;
      case 'series':
        document.getElementById('catalogSortSelect').style.display = '';
        catalogType = 'tv';
        document.getElementById('catalogViewTitle').textContent = 'Séries Télévisées';
        document.getElementById('catalogViewSubtitle').textContent = 'Découvrez les saisons complètes et les nouvelles séries événement.';
        loadCatalogData();
        break;
      case 'explore':
        loadExploreData();
        break;
      case 'search':
        if (focusSearch) document.getElementById('dedicatedSearchInput').focus();
        if (!document.getElementById('dedicatedSearchInput').value.trim()) {
          loadSearchDiscovery();
        }
        break;
      case 'library':
        renderWishlist();
        break;
      case 'history':
        renderHistory();
        break;
      case 'downloads':
        renderDownloads();
        break;
      case 'profile':
        updateProfileUI();
        break;
      case 'settings':
        updateSettingsUI();
        break;
    }

    updateStatsCounters();
  }

  // =========================================================================
  // 5. VUE ACCUEIL : HERO BANNER & CARROUSELS MULTIPLES
  // =========================================================================
  const HOME_ROWS_CONFIG = [
    { title: 'Recommandations pour toi', endpoint: '/movie/top_rated', isTop10: false, filterType: 'movie' },
    { title: 'Tendances du moment', endpoint: '/trending/all/day', isTop10: false },
    { title: 'Sorties cinéma récentes', endpoint: '/movie/now_playing', isTop10: false, filterType: 'movie' },
    { title: 'Top 10 des programmes en France', endpoint: '/trending/all/week', isTop10: true },
    { title: 'Séries populaires', endpoint: '/tv/popular', isTop10: false, filterType: 'tv' },
    { title: 'Science-fiction', endpoint: '/discover/movie', params: { with_genres: 878 } },
    { title: 'Action et thrillers', endpoint: '/discover/movie', params: { with_genres: '28,53' } },
    { title: 'Comédies', endpoint: '/discover/movie', params: { with_genres: 35 } },
    { title: 'Productions françaises', endpoint: '/discover/movie', params: { with_original_language: 'fr' } },
  ];

  let homeDataLoaded = false;
  let homeLoading = false;
  async function loadHomeData() {
    if (homeDataLoaded || homeLoading) return;
    homeLoading = true;
    const container = document.getElementById('homeRowsContainer');
    container.innerHTML = '<p class="catalog-status" role="status">Chargement du catalogue…</p>';
    try {
      const [trending, ...rows] = await Promise.allSettled([
        fetchTMDB('/trending/all/day'),
        ...HOME_ROWS_CONFIG.map(row => fetchTMDB(row.endpoint, row.params || {})),
      ]);
      if (trending.status === 'fulfilled') {
        heroSlides = (trending.value.results || []).filter(item =>
          (item.media_type === 'movie' || item.media_type === 'tv') && item.backdrop_path && item.overview).slice(0, 5);
        if (heroSlides.length) setupHeroBanner(heroSlides);
      }
      container.innerHTML = '';
      rows.forEach((result, index) => {
        if (result.status !== 'fulfilled') return;
        const config = HOME_ROWS_CONFIG[index];
        let items = (result.value.results || []).filter(i => i.poster_path && i.media_type !== 'person');
        if (config.filterType) items = items.map(i => ({ ...i, media_type: config.filterType }));
        if (config.isTop10) items = items.slice(0, 10);
        if (items.length) container.appendChild(renderCarouselRow(config.title, items, config.isTop10, config));
      });
      homeDataLoaded = rows.every(result => result.status === 'fulfilled') && trending.status === 'fulfilled';
      if (!homeDataLoaded) {
        const status = document.createElement('div');
        status.className = 'catalog-status';
        status.setAttribute('role', 'status');
        status.textContent = 'Une partie du catalogue est indisponible. ';
        const retry = document.createElement('button');
        retry.className = 'btn btn-glass-secondary';
        retry.textContent = 'Réessayer';
        retry.onclick = () => loadHomeData();
        status.appendChild(retry);
        container.appendChild(status);
        if (!heroSlides.length) document.getElementById('heroTitle').textContent = 'Catalogue indisponible';
      }
    } finally {
      homeLoading = false;
    }
  }

  function setupHeroBanner(slides) {
    const dotsContainer = document.getElementById('heroDots');
    dotsContainer.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-dot';
      dot.setAttribute('aria-label', 'Sélection ' + (idx + 1));
      dot.onclick = () => showHeroSlide(idx);
      dotsContainer.appendChild(dot);
    });
    showHeroSlide(0);
  }

  function showHeroSlide(index) {
    currentHeroIdx = index;
    const item = heroSlides[index];
    if (!item) return;

    const isMov = isMovie(item);
    const title = item.title || item.name || '';
    const year = (item.release_date || item.first_air_date || '').slice(0, 4) || 'Année inconnue';
    const rating = item.vote_average ? item.vote_average.toFixed(1) : '8.0';
    const backdropUrl = item.backdrop_path ? `${TMDB_IMG_BACKDROP}${item.backdrop_path}` : FALLBACK_BACKDROP;

    document.getElementById('heroBackdrop').style.backgroundImage = `url('${backdropUrl}')`;
    document.getElementById('heroTitle').textContent = title;
    document.getElementById('heroYear').textContent = year;
    document.getElementById('heroGenre').textContent = isMov ? 'Film' : 'Série';
    document.querySelector('.hero-tag-spotlight').lastChild.textContent = isMov ? ' Film à la une' : ' Série à la une';
    document.getElementById('heroRating').textContent = `★ ${rating}`;
    document.getElementById('heroSynopsis').textContent = item.overview || 'Regardez dès maintenant sur MovieZ.';

    // État du bouton Wishlist
    const inWishlist = wishlist.some(w => w.id === item.id);
    document.getElementById('heroWishlistText').textContent = inWishlist ? 'Dans ma liste' : 'Ajouter à ma liste';

    document.getElementById('heroPlayBtn').onclick = () => openPlayer({ ...item, media_type: isMov ? 'movie' : 'tv' });
    document.getElementById('heroWishlistBtn').onclick = () => {
      toggleWishlist({ ...item, media_type: isMov ? 'movie' : 'tv' });
      const nowIn = wishlist.some(w => w.id === item.id);
      document.getElementById('heroWishlistText').textContent = nowIn ? 'Dans ma liste' : 'Ajouter à ma liste';
    };

    // Actualiser les dots
    document.querySelectorAll('#heroDots .hero-dot').forEach((dot, idx) => {
      dot.setAttribute('aria-pressed', String(idx === index));
      dot.classList.toggle('active', idx === index);
    });
  }

  function renderCarouselRow(title, items, isTop10 = false, config = null) {
    const row = document.createElement('div');
    row.className = 'catalog-row';

    const header = document.createElement('div');
    header.className = 'catalog-row-header';
    header.innerHTML = `
      <h3 class="row-heading-text">${title}</h3>
      <button type="button" class="row-view-all-link">Voir tout →</button>
    `;
    header.querySelector('.row-view-all-link').onclick = () => config ? openCollection(config) : switchView('explore');
    row.appendChild(header);

    const slider = document.createElement('div');
    slider.className = 'catalog-row-slider';

    const track = document.createElement('div');
    track.className = 'catalog-track';

    items.forEach((item, pos) => {
      const card = createMediaCard(item, {
        topRank: isTop10 ? (pos + 1) : null,
      });
      track.appendChild(card);
    });

    // Les rangées de l’accueil chargent aussi la suite à l’approche du bord droit.
    if (config && !isTop10) {
      let page = 1;
      let total = 500;
      let loading = false;
      let failed = false;
      const seen = new Set(items.map(item => (isMovie(item) ? 'movie' : 'tv') + ':' + item.id));
      const retry = document.createElement('button');
      retry.className = 'carousel-retry';
      retry.type = 'button';
      retry.textContent = 'Réessayer';
      retry.hidden = true;

      async function loadMore() {
        if (loading || failed || page >= total || page >= 500 || currentView !== 'home') return;
        loading = true;
        try {
          const data = await fetchTMDB(config.endpoint, { ...config.params, page: page + 1 });
          page++;
          total = Math.min(500, data.total_pages || page);
          for (const raw of data.results || []) {
            if (!raw.poster_path || raw.media_type === 'person') continue;
            const item = config.filterType ? { ...raw, media_type: config.filterType } : raw;
            const key = (isMovie(item) ? 'movie' : 'tv') + ':' + item.id;
            if (seen.has(key)) continue;
            seen.add(key);
            track.appendChild(createMediaCard(item));
          }
          retry.hidden = true;
        } catch (error) {
          failed = true;
          retry.hidden = false;
        } finally {
          loading = false;
        }
      }

      retry.onclick = () => { failed = false; loadMore(); };
      track.addEventListener('scroll', () => {
        if (track.scrollWidth - track.scrollLeft - track.clientWidth < 450) loadMore();
      }, { passive: true });
      slider.appendChild(retry);
    }

    const leftBtn = document.createElement('button');
    leftBtn.className = 'slider-arrow-btn left';
    leftBtn.innerHTML = '‹';
    leftBtn.onclick = () => track.scrollBy({ left: -window.innerWidth * 0.65, behavior: 'smooth' });

    const rightBtn = document.createElement('button');
    rightBtn.className = 'slider-arrow-btn right';
    rightBtn.innerHTML = '›';
    rightBtn.onclick = () => track.scrollBy({ left: window.innerWidth * 0.65, behavior: 'smooth' });

    slider.append(leftBtn, track, rightBtn);
    row.appendChild(slider);
    return row;
  }

  function openCollection(config) {
    currentView = 'collection';
    closeAllDropdowns();
    document.querySelectorAll('.sidebar-nav .nav-item, .mobile-bottom-bar .mob-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.view-screen').forEach(section => section.classList.remove('active'));
    document.getElementById('view-catalog').classList.add('active');
    document.getElementById('catalogViewTitle').textContent = config.title;
    document.getElementById('catalogViewSubtitle').textContent = 'Sélection du catalogue';
    document.getElementById('catalogSortSelect').style.display = 'none';
    window.scrollTo({ top: 0 });
    startPagination('catalog', async page => {
      const data = await fetchTMDB(config.endpoint, { ...config.params, page });
      return {
        items: (config.isTop10 ? (data.results || []).slice(0, 10) : (data.results || []))
          .filter(i => i.media_type !== 'person').map(item =>
            ({ ...item, ...(config.filterType ? { media_type: config.filterType } : {}) })),
        total: config.isTop10 ? 1 : data.total_pages || 1,
      };
    });
  }

  // =========================================================================
  // 6. GÉNÉRATEUR DE CARTES DE MÉDIAS (MEDIA CARD)
  // =========================================================================
  function createMediaCard(item, options = {}) {
    const {
      topRank = null,
      showProgress = false,
      progressPercent = 0,
      isDownload = false,
    } = options;

    const isMov = isMovie(item);
    const mediaType = isMov ? 'movie' : 'tv';
    const title = item.title || item.name || 'Titre inconnu';
    const posterUrl = item.poster_path ? `${TMDB_IMG_POSTER}${item.poster_path}` : FALLBACK_POSTER;
    const year = (item.release_date || item.first_air_date || '').slice(0, 4) || '2024';
    const rating = item.vote_average ? item.vote_average.toFixed(1) : '8.1';

    const card = document.createElement('div');
    card.className = 'media-card';
    card.tabIndex = 0;
    card.setAttribute('aria-label', 'Détails : ' + title);
    card.addEventListener('keydown', (event) => {
      if (event.target === card && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        openDetailsModal({ ...item, media_type: mediaType });
      }
    });
    if (topRank) {
      card.classList.add('is-top-ranked');
      card.dataset.rank = topRank;
    }

    const inWishlist = wishlist.some(w => w.id === item.id);

    card.innerHTML = `
      <div class="card-poster-box">
        <img src="${posterUrl}" alt="${title}" loading="lazy">
        <span class="card-pill-tag">${isMov ? 'Film' : 'Série'}</span>
        <span class="card-rating-float">★ ${rating}</span>
        
        <div class="card-hover-actions">
          <button class="card-circle-btn quick-play-btn" title="Regarder immédiatement">▶</button>
          <button class="card-circle-btn quick-wish-btn" title="${inWishlist ? 'Retirer' : 'Ajouter à ma liste'}">${inWishlist ? '✓' : '+'}</button>
          <button class="card-circle-btn quick-info-btn" title="Plus de détails">ℹ</button>
        </div>

        ${showProgress ? `
          <div class="card-progress-bar">
            <div class="card-progress-fill" style="width: ${progressPercent}%;"></div>
          </div>
        ` : ''}
      </div>

      <div class="card-meta-caption">
        <div class="card-caption-title" title="${title}">${title}</div>
        <div class="card-caption-sub">
          <span>${year}</span>
          <span>${isDownload ? (item.size || '3.2 Go') : (isMov ? 'Ultra HD' : 'Série TV')}</span>
        </div>
      </div>
    `;

    // Événements sur la carte
    card.addEventListener('click', (e) => {
      // Si on clique sur un bouton hover spécifique
      if (e.target.closest('.quick-play-btn')) {
        e.stopPropagation();
        openPlayer({ ...item, media_type: mediaType });
        return;
      }
      if (e.target.closest('.quick-wish-btn')) {
        e.stopPropagation();
        toggleWishlist({ ...item, media_type: mediaType });
        const nowIn = wishlist.some(w => w.id === item.id);
        const btn = card.querySelector('.quick-wish-btn');
        if (btn) {
          btn.textContent = nowIn ? '✓' : '+';
          btn.title = nowIn ? 'Retirer' : 'Ajouter à ma liste';
        }
        return;
      }
      if (e.target.closest('.quick-info-btn')) {
        e.stopPropagation();
        openDetailsModal({ ...item, media_type: mediaType });
        return;
      }

      // Par défaut au clic sur la carte : ouvrir la fiche détaillée
      openDetailsModal({ ...item, media_type: mediaType });
    });

    return card;
  }

  // =========================================================================
  // 7. VUE CATALOGUE (FILMS / SÉRIES AVEC TRI)
  // =========================================================================
  // Une seule pagination active à la fois. Les réponses d’une ancienne vue sont ignorées.
  let pagination = null;

  function stopPagination() {
    if (!pagination) return;
    pagination.observer?.disconnect();
    pagination.controls.hidden = true;
    pagination.controls.querySelector('button').onclick = null;
    document.getElementById(pagination.kind + 'Loader').style.display = 'none';
    pagination = null;
  }

  function startPagination(kind, fetchPage) {
    stopPagination();
    const grid = document.getElementById(kind + 'Grid');
    const loader = document.getElementById(kind + 'Loader');
    const controls = document.getElementById(kind + 'More');
    const button = controls.querySelector('button');
    const status = controls.querySelector('.pagination-status');
    const state = { kind, controls, page: 1, total: Infinity, loading: false,
      paused: false, emptyPages: 0, seen: new Set(), observer: null };
    pagination = state;
    grid.replaceChildren();
    controls.hidden = false;
    status.textContent = '';
    button.textContent = 'Charger la suite';
    button.hidden = false;

    async function loadNext() {
      if (pagination !== state || state.loading || state.page > state.total || state.page > 500) return;
      state.loading = true;
      state.paused = false;
      loader.style.display = 'flex';
      button.disabled = true;
      status.textContent = 'Chargement…';
      try {
        const result = await fetchPage(state.page);
        if (pagination !== state) return;
        state.total = Math.min(500, Math.max(1, result.total || 1));
        let added = 0;
        for (const item of result.items || []) {
          if (!item.poster_path || item.media_type === 'person') continue;
          const key = (isMovie(item) ? 'movie' : 'tv') + ':' + item.id;
          if (state.seen.has(key)) continue;
          state.seen.add(key);
          grid.appendChild(createMediaCard(item));
          added++;
        }
        state.emptyPages = added ? 0 : state.emptyPages + 1;
        state.page++;
        state.paused = state.emptyPages >= 2;
        status.textContent = state.page > state.total
          ? (state.seen.size ? 'Fin du catalogue.' : 'Aucun titre trouvé.')
          : state.paused ? 'Aucun nouveau titre sur les dernières pages.' : '';
        button.textContent = 'Charger la suite';
        controls.hidden = state.page > state.total;
        if (controls.hidden) {
          state.observer?.disconnect();
          if (!state.seen.size) {
            controls.hidden = false;
            button.hidden = true;
          }
        } else {
          button.hidden = false;
        }
      } catch (error) {
        if (pagination !== state) return;
        state.paused = true;
        status.textContent = 'Chargement impossible. Vous pouvez réessayer.';
        button.textContent = 'Réessayer';
      } finally {
        if (pagination === state) {
          state.loading = false;
          loader.style.display = 'none';
          button.disabled = false;
          if (!state.paused && !controls.hidden && 'IntersectionObserver' in window) {
            requestAnimationFrame(() => {
              if (pagination !== state || state.loading || state.paused) return;
              const rect = controls.getBoundingClientRect();
              if (rect.top < window.innerHeight + 500 && rect.bottom >= 0) loadNext();
            });
          }
        }
      }
    }

    button.onclick = loadNext;
    if ('IntersectionObserver' in window) {
      state.observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting) && !state.paused) loadNext();
      }, { rootMargin: '500px 0px' });
      state.observer.observe(controls);
    }
    loadNext();
  }

  function loadCatalogData() {
    const type = catalogType;
    const sort = document.getElementById('catalogSortSelect').value;
    let endpoint = '/' + type + '/popular';
    let params = {};
    if (sort === 'rating') endpoint = '/' + type + '/top_rated';
    else if (sort === 'recent') endpoint = type === 'movie' ? '/movie/now_playing' : '/tv/on_the_air';
    else if (sort === 'title') {
      endpoint = '/discover/' + type;
      params = { sort_by: type === 'movie' ? 'original_title.asc' : 'name.asc' };
    }
    startPagination('catalog', async page => {
      const data = await fetchTMDB(endpoint, { ...params, page });
      return { items: (data.results || []).map(item => ({ ...item, media_type: type })), total: data.total_pages };
    });
  }

  // =========================================================================
  // 8. VUE EXPLORER
  // =========================================================================
  let exploreDataCache = [];
  function loadExploreData() {
    const genre = document.getElementById('exploreGenreSelect').value;
    const type = document.getElementById('exploreTypeSelect').value;
    const year = document.getElementById('exploreYearSelect').value;
    const sort = document.getElementById('exploreOrderSelect').value;
    const tvGenres = { '28': '10759', '12': '10759', '878': '10765' };
    let types = type === 'all' ? ['movie', 'tv'] : [type];
    if (genre && ['27', '53', '10749'].includes(genre)) types = types.filter(t => t !== 'tv');
    const dataCache = [];
    exploreDataCache = dataCache;
    startPagination('explore', async page => {
      const results = await Promise.all(types.map(async target => {
        const params = { page, sort_by: target === 'tv' && sort === 'primary_release_date.desc' ? 'first_air_date.desc' : sort };
        if (genre) params.with_genres = target === 'tv' ? (tvGenres[genre] || genre) : genre;
        const dateKey = target === 'tv' ? 'first_air_date' : 'primary_release_date';
        const yearKey = target === 'tv' ? 'first_air_date_year' : 'primary_release_year';
        if (year === '2020s') params[dateKey + '.gte'] = '2020-01-01';
        else if (year === '2010s') {
          params[dateKey + '.gte'] = '2010-01-01';
          params[dateKey + '.lte'] = '2019-12-31';
        } else if (year === '2000s') params[dateKey + '.lte'] = '2009-12-31';
        else if (year) params[yearKey] = year;
        const data = await fetchTMDB('/discover/' + target, params);
        return { items: (data.results || []).map(item => ({ ...item, media_type: target })), total: data.total_pages || 1 };
      }));
      // Alterner les formats pour garder les deux visibles dans la vue mixte.
      const items = [];
      const max = Math.max(0, ...results.map(result => result.items.length));
      for (let i = 0; i < max; i++) {
        for (const result of results) if (result.items[i]) items.push(result.items[i]);
      }
      dataCache.push(...items);
      return { items, total: Math.max(1, ...results.map(result => result.total)) };
    });
  }

  // =========================================================================
  // 9. VUE RECHERCHE AVANCÉE (LIVE RECHERCHE AVEC FILTRES PILLS)
  // =========================================================================
  let searchRequestId = 0;
  async function loadSearchDiscovery() {
    const requestId = ++searchRequestId;
    const grid = document.getElementById('searchResultsGrid');
    const meta = document.getElementById('searchResultsMeta');
    const empty = document.getElementById('searchEmptyState');
    grid.innerHTML = '';
    empty.style.display = 'none';
    meta.style.display = 'block';
    document.getElementById('searchResultsCount').textContent = 'Titres populaires recommandés';

    try {
      const data = await fetchTMDB('/trending/all/day');
      if (requestId !== searchRequestId) return;
      const items = (data.results || []).filter(i => i.media_type === 'movie' || i.media_type === 'tv').slice(0, 18);
      items.forEach(item => grid.appendChild(createMediaCard(item)));
    } catch (e) {}
  }

  async function performDedicatedSearch(query) {
    const requestId = ++searchRequestId;
    const grid = document.getElementById('searchResultsGrid');
    const meta = document.getElementById('searchResultsMeta');
    const empty = document.getElementById('searchEmptyState');
    const countLabel = document.getElementById('searchResultsCount');

    if (!query || query.length < 2) {
      loadSearchDiscovery();
      return;
    }

    grid.innerHTML = '';
    empty.style.display = 'none';
    meta.style.display = 'block';
    countLabel.textContent = `Recherche de « ${query} » en cours...`;

    try {
      let endpoint = '/search/multi';
      if (activeSearchCategory === 'movie') endpoint = '/search/movie';
      else if (activeSearchCategory === 'tv') endpoint = '/search/tv';

      const data = await fetchTMDB(endpoint, { query });
      if (requestId !== searchRequestId) return;
      let results = (data.results || []).filter(i =>
        (!i.media_type || i.media_type === 'movie' || i.media_type === 'tv') && (i.title || i.name));

      // Filtrer par genre si sélectionné
      if (typeof activeSearchCategory === 'number') {
        results = results.filter(i => i.genre_ids && i.genre_ids.includes(activeSearchCategory));
      }

      if (results.length > 0) {
        countLabel.textContent = `${results.length} résultat${results.length > 1 ? 's' : ''} trouvé${results.length > 1 ? 's' : ''}`;
        results.forEach(item => grid.appendChild(createMediaCard(item)));
      } else {
        meta.style.display = 'none';
        empty.style.display = 'flex';
      }
    } catch (err) {
      if (requestId !== searchRequestId) return;
      countLabel.textContent = 'Recherche indisponible. Vérifiez votre connexion et réessayez.';
    }
  }

  // =========================================================================
  // 10. MA LISTE (WISHLIST) & HISTORIQUE DE VISIONNAGE
  // =========================================================================
  function toggleWishlist(item) {
    const idx = wishlist.findIndex(w => w.id === item.id);
    if (idx >= 0) {
      wishlist.splice(idx, 1);
    } else {
      wishlist.unshift({
        id: item.id,
        title: item.title || item.name || '',
        media_type: isMovie(item) ? 'movie' : 'tv',
        poster_path: item.poster_path,
        backdrop_path: item.backdrop_path,
        vote_average: item.vote_average,
        release_date: item.release_date || item.first_air_date,
        overview: item.overview,
        addedAt: Date.now(),
      });
    }
    storageSet(STORAGE_KEYS.wishlist, wishlist);
    updateStatsCounters();
    if (currentView === 'library') renderWishlist();
  }

  function renderWishlist() {
    const grid = document.getElementById('libraryGrid');
    const empty = document.getElementById('libraryEmptyState');
    grid.innerHTML = '';

    if (wishlist.length === 0) {
      empty.style.display = 'flex';
      document.getElementById('wishlistStatsSubtitle').textContent = 'Votre bibliothèque est actuellement vide.';
    } else {
      empty.style.display = 'none';
      document.getElementById('wishlistStatsSubtitle').textContent = `${wishlist.length} titre${wishlist.length > 1 ? 's' : ''} enregistré${wishlist.length > 1 ? 's' : ''} pour plus tard.`;
      wishlist.forEach(item => {
        grid.appendChild(createMediaCard(item));
      });
    }
  }

  function saveHistory(item, season = 1, episode = 1, progress = null, playback = null) {
    const isMov = isMovie(item);
    const existingIdx = historyList.findIndex(h => h.id === item.id);

    const historyEntry = {
      id: item.id,
      title: item.title || item.name || '',
      media_type: isMov ? 'movie' : 'tv',
      poster_path: item.poster_path,
      backdrop_path: item.backdrop_path,
      vote_average: item.vote_average,
      release_date: item.release_date || item.first_air_date,
      overview: item.overview,
      season,
      episode,
      progress: progress ?? (existingIdx >= 0 && historyList[existingIdx].season === season &&
        historyList[existingIdx].episode === episode ? historyList[existingIdx].progress || 0 : 0),
      playback: playback || (existingIdx >= 0 && historyList[existingIdx].season === season &&
        historyList[existingIdx].episode === episode ? historyList[existingIdx].playback : null),
      updatedAt: Date.now(),
    };

    if (existingIdx >= 0) {
      historyList.splice(existingIdx, 1);
    }
    historyList.unshift(historyEntry);
    storageSet(STORAGE_KEYS.history, historyList);
    updateStatsCounters();
  }

  function renderHistory() {
    const grid = document.getElementById('historyGrid');
    const empty = document.getElementById('historyEmptyState');
    grid.innerHTML = '';

    if (historyList.length === 0) {
      empty.style.display = 'flex';
    } else {
      empty.style.display = 'none';
      historyList.forEach(item => {
        grid.appendChild(createMediaCard(item, {
          showProgress: true,
          progressPercent: item.progress || 0,
        }));
      });
    }
  }

  function renderDownloads() {
    const grid = document.getElementById('downloadsGrid');
    grid.innerHTML = '';
    downloadsList.forEach(item => {
      grid.appendChild(createMediaCard(item, {
        isDownload: true,
        showProgress: true,
        progressPercent: 100,
      }));
    });
  }

  function updateStatsCounters() {
    const wCount = wishlist.length;
    const hCount = historyList.length;
    const dCount = downloadsList.length;

    // Badge sidebar
    const sideBadge = document.getElementById('sidebarWishlistCount');
    if (sideBadge) {
      sideBadge.textContent = wCount;
      sideBadge.style.display = wCount > 0 ? 'inline-block' : 'none';
    }

    // Statistiques profil
    const statH = document.getElementById('profileStatHistoryVal');
    const statW = document.getElementById('profileStatWishlistVal');
    const statD = document.getElementById('profileStatDownloadsVal');
    if (statH) statH.textContent = `(${hCount})`;
    if (statW) statW.textContent = `(${wCount})`;
    if (statD) statD.textContent = `(${dCount})`;
  }

  // =========================================================================
  // 11. FICHE DÉTAILLÉE D'UN FILM / SÉRIE (DETAILS MODAL)
  // =========================================================================
  let currentModalMedia = null;
  let detailsRequestId = 0;
  let modalSelectedSeason = 1;
  let modalSelectedEpisode = 1;
  let playerSeasonsList = [];
  let playerEpisodesList = [];

  async function openDetailsModal(item) {
    const requestId = ++detailsRequestId;
    currentModalMedia = item;
    document.getElementById('detailsModal').classList.add('active');
    document.querySelector('.details-modal-box').scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.getElementById('modalSeriesEpisodesBlock').style.display = 'none';
    document.getElementById('modalSimilarTrack').innerHTML = '';
    let isMov = isMovie(item);
    const id = item.id;

    // Récupérer la dernière saison / épisode regardé dans l'historique si disponible
    const historyItem = historyList.find(h => h.id === id);
    modalSelectedSeason = historyItem ? (parseInt(historyItem.season, 10) || 1) : 1;
    modalSelectedEpisode = historyItem ? (parseInt(historyItem.episode, 10) || 1) : 1;

    // Remplissage initial immédiat avec les données disponibles
    const title = item.title || item.name || '';
    const rating = item.vote_average ? item.vote_average.toFixed(1) : '8.2';
    const year = (item.release_date || item.first_air_date || '2024').slice(0, 4);
    const backdropUrl = item.backdrop_path ? `${TMDB_IMG_BACKDROP}${item.backdrop_path}` : (item.poster_path ? `${TMDB_IMG_POSTER}${item.poster_path}` : FALLBACK_BACKDROP);

    document.getElementById('modalBackdropImg').src = backdropUrl;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalTypeBadge').textContent = isMov ? 'FILM' : 'SÉRIE';
    document.getElementById('modalRuntime').textContent = '';
    document.getElementById('modalRating').textContent = `★ ${rating}`;
    document.getElementById('modalYear').textContent = year;
    document.getElementById('modalOverview').textContent = item.overview || 'Synopsis détaillé indisponible.';

    // Wishlist état
    const inWish = wishlist.some(w => w.id === id);
    document.getElementById('modalWishlistText').textContent = inWish ? 'Dans ma liste' : 'Ajouter à ma liste';

    document.getElementById('modalWishlistBtn').onclick = () => {
      toggleWishlist({ ...currentModalMedia, media_type: isMov ? 'movie' : 'tv' });
      const nowIn = wishlist.some(w => w.id === id);
      document.getElementById('modalWishlistText').textContent = nowIn ? 'Dans ma liste' : 'Ajouter à ma liste';
    };

    document.getElementById('modalPlayBtn').onclick = () => {
      const media = currentModalMedia;
      const season = modalSelectedSeason;
      const episode = modalSelectedEpisode;
      if (!media) return;
      closeDetailsModal();
      openPlayer(media, season, episode);
    };

    // Vérification approfondie auprès de TMDB pour certifier Film ou Série
    const episodesBlock = document.getElementById('modalSeriesEpisodesBlock');
    let deepDetails = null;

    try {
      deepDetails = await fetchTMDB(`/${isMov ? 'movie' : 'tv'}/${id}`);
    } catch (error) {
      console.warn('Détails TMDB indisponibles :', error);
    }

    if (requestId !== detailsRequestId) return;
    document.getElementById('modalTypeBadge').textContent = isMov ? 'FILM' : 'SÉRIE';
    document.getElementById('modalGenres').textContent = 'Non renseignés';
    document.getElementById('modalRuntime').textContent = isMov
      ? (deepDetails && deepDetails.runtime ? `${Math.floor(deepDetails.runtime / 60)}h ${deepDetails.runtime % 60}min` : 'Durée inconnue')
      : (deepDetails && deepDetails.number_of_seasons ? `${deepDetails.number_of_seasons} saison${deepDetails.number_of_seasons > 1 ? 's' : ''}` : 'Saisons complètes');

    if (deepDetails && deepDetails.genres && deepDetails.genres.length > 0) {
      document.getElementById('modalGenres').textContent = deepDetails.genres.map(g => g.name).join(', ');
    }

    // Gestion des saisons et épisodes
    if (!isMov) {
      episodesBlock.style.display = 'block';
      await loadModalSeasons(id, modalSelectedSeason, modalSelectedEpisode, deepDetails);
    } else {
      episodesBlock.style.display = 'none';
    }

    // Charger les titres similaires
    if (requestId !== detailsRequestId) return;
    loadModalSimilar(id, isMov, requestId);

    // Afficher la modale
    document.getElementById('detailsModal').classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeDetailsModal() {
    ++detailsRequestId;
    document.getElementById('detailsModal').classList.remove('active');
    document.body.style.overflow = '';
    currentModalMedia = null;
  }

  async function loadModalSimilar(id, isMov, requestId) {
    try {
      const type = isMov ? 'movie' : 'tv';
      const simData = await fetchTMDB(`/${type}/${id}/similar`);
      if (requestId !== detailsRequestId) return;
      const simTrack = document.getElementById('modalSimilarTrack');
      simTrack.innerHTML = '';
      (simData.results || []).filter(i => i.poster_path).slice(0, 8).forEach(simItem => {
        simTrack.appendChild(createMediaCard({ ...simItem, media_type: type }));
      });
    } catch (e) {}
  }

  async function loadModalSeasons(tvId, targetSeason = 1, targetEpisode = 1, existingDetails = null) {
    const seasonSelect = document.getElementById('modalSeasonSelect');
    seasonSelect.innerHTML = '<option>Chargement des saisons...</option>';
    try {
      const tvData = existingDetails || await fetchTMDB(`/tv/${tvId}`);
      const seasons = (tvData.seasons || []).filter(s => s.season_number > 0);
      seasonSelect.innerHTML = '';

      if (seasons.length === 0) {
        const opt = document.createElement('option');
        opt.value = '1';
        opt.textContent = 'Saison 1';
        seasonSelect.appendChild(opt);
        modalSelectedSeason = 1;
      } else {
        seasons.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.season_number;
          opt.textContent = `Saison ${s.season_number} (${s.episode_count || 10} épisodes)`;
          if (s.season_number === targetSeason) opt.selected = true;
          seasonSelect.appendChild(opt);
        });

        // Vérifier si la saison cible existe
        const hasTarget = seasons.some(s => s.season_number === targetSeason);
        modalSelectedSeason = hasTarget ? targetSeason : seasons[0].season_number;
        seasonSelect.value = modalSelectedSeason;
      }

      // Écouter le changement de saison
      seasonSelect.onchange = () => {
        modalSelectedSeason = parseInt(seasonSelect.value, 10) || 1;
        modalSelectedEpisode = 1;
        loadModalEpisodes(tvId, modalSelectedSeason, 1);
      };

      // Charger les épisodes de la saison sélectionnée
      await loadModalEpisodes(tvId, modalSelectedSeason, targetEpisode);

    } catch (e) {
      console.error('Erreur chargement saisons:', e);
      seasonSelect.innerHTML = '<option value="1">Saison 1</option>';
      await loadModalEpisodes(tvId, 1, 1);
    }
  }

  async function loadModalEpisodes(tvId, seasonNumber, targetEpisode = 1) {
    const epSelect = document.getElementById('modalEpisodeSelect');
    const list = document.getElementById('modalEpisodesList');
    epSelect.innerHTML = '<option>Chargement...</option>';
    list.innerHTML = '<div style="color:var(--text-muted);padding:14px;text-align:center;">Chargement des épisodes de la Saison ' + seasonNumber + '...</div>';

    try {
      const seasonData = await fetchTMDB(`/tv/${tvId}/season/${seasonNumber}`);
      if (!currentModalMedia || currentModalMedia.id !== tvId || modalSelectedSeason !== seasonNumber) return;
      const episodes = seasonData.episodes || [];
      list.innerHTML = '';
      epSelect.innerHTML = '';

      if (episodes.length === 0) {
        list.innerHTML = '<div style="color:var(--text-muted);padding:14px;text-align:center;">Aucun épisode répertorié pour cette saison.</div>';
        epSelect.innerHTML = '<option value="1">Épisode 1</option>';
        return;
      }

      // 1. Remplir le sélecteur d'épisodes
      episodes.forEach(ep => {
        const opt = document.createElement('option');
        opt.value = ep.episode_number;
        opt.textContent = `Ép. ${ep.episode_number} — ${ep.name || 'Épisode ' + ep.episode_number}`;
        if (ep.episode_number === targetEpisode) opt.selected = true;
        epSelect.appendChild(opt);
      });

      modalSelectedEpisode = targetEpisode;
      epSelect.value = modalSelectedEpisode;

      epSelect.onchange = () => {
        modalSelectedEpisode = parseInt(epSelect.value, 10) || 1;
        // Mettre en surbrillance l'épisode dans la liste
        document.querySelectorAll('#modalEpisodesList .episode-card-row').forEach(row => {
          row.classList.toggle('active', parseInt(row.dataset.epNum, 10) === modalSelectedEpisode);
        });
      };

      // 2. Remplir la liste visuelle interactive d'épisodes
      episodes.forEach(ep => {
        const row = document.createElement('div');
        row.className = `episode-card-row ${ep.episode_number === targetEpisode ? 'active' : ''}`;
        row.dataset.epNum = ep.episode_number;

        const thumbUrl = ep.still_path
          ? `${TMDB_IMG_POSTER}${ep.still_path}`
          : (currentModalMedia && currentModalMedia.backdrop_path ? `${TMDB_IMG_POSTER}${currentModalMedia.backdrop_path}` : FALLBACK_POSTER);

        const runtimeText = ep.runtime ? `${ep.runtime} min` : '';

        row.innerHTML = `
          <img src="${thumbUrl}" alt="Épisode ${ep.episode_number}" class="episode-card-thumb" loading="lazy">
          <div class="episode-card-body">
            <div class="episode-card-title">Épisode ${ep.episode_number} : ${ep.name || 'Épisode ' + ep.episode_number}</div>
            <div class="episode-card-sub">${runtimeText ? runtimeText + ' • ' : ''}${ep.overview || 'Regarder dès maintenant sur MovieZ.'}</div>
          </div>
          <button class="episode-card-play-action">▶ Lire</button>
        `;

        row.onclick = () => {
          const media = currentModalMedia;
          closeDetailsModal();
          if (media) openPlayer(media, seasonNumber, ep.episode_number);
        };

        list.appendChild(row);
      });

    } catch (e) {
      console.error('Erreur chargement épisodes:', e);
      list.innerHTML = '<div style="color:var(--text-muted);padding:14px;text-align:center;">Épisodes temporairement indisponibles.</div>';
      epSelect.innerHTML = '<option value="1">Épisode 1</option>';
    }
  }

  // =========================================================================
  // 12. LECTEUR VIDÉO IMMERSIF (VIDZY + MULTI-SERVEURS SANS PUB)
  // =========================================================================
  async function openPlayer(item, season = 1, episode = 1) {
    activeMedia = item;
    currentServer = MovieZPlayer.normalizeSource(settings.preferredServer);
    ++playerRequestId;
    trailerMode = false;
    document.getElementById('playerMessage').textContent = '';
    document.getElementById('playerTime').textContent = '';
    document.getElementById('playerWatchLink').hidden = true;
    document.getElementById('playerAttribution').hidden = true;
    document.getElementById('playerTrailerBtn').textContent = 'Bande-annonce';
    loadWatchOptions(item, playerRequestId);
    document.getElementById('playerServerSelect').value = currentServer;
    const isMov = isMovie(item);
    currentSeason = parseInt(season, 10) || 1;
    currentEpisode = parseInt(episode, 10) || 1;
    const title = item.title || item.name || 'Titre inconnu';

    document.getElementById('playerTitle').textContent = title;
    const epBadge = document.getElementById('playerEpisodeBadge');
    const seriesNav = document.getElementById('playerSeriesNavGroup');

    if (!isMov) {
      epBadge.textContent = `S${currentSeason} : E${currentEpisode}`;
      epBadge.style.display = 'inline-block';
      seriesNav.style.display = 'flex';
      setupPlayerSeriesNavigation(item.id, currentSeason, currentEpisode);
    } else {
      epBadge.style.display = 'none';
      seriesNav.style.display = 'none';
    }

    // Un lecteur intégré externe gère ses propres commandes et son temps de lecture.
    // Seule l'ouverture du titre est mémorisée ici.
    updatePlayerEmbed();
    saveHistory(item, currentSeason, currentEpisode);
    document.getElementById('videoPlayerModal').classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closePlayer() {
    document.getElementById('videoPlayerModal').classList.remove('active');
    videoEngine.stop();
    ++playerRequestId;
    document.body.style.overflow = '';
    activeMedia = null;

    if (currentView === 'history') renderHistory();
  }

  async function setupPlayerSeriesNavigation(tvId, targetSeason, targetEpisode) {
    const seasonSelect = document.getElementById('playerSeasonSelect');
    const episodeSelect = document.getElementById('playerEpisodeSelect');
    seasonSelect.innerHTML = '<option>Chargement...</option>';
    episodeSelect.innerHTML = '<option>Chargement...</option>';

    try {
      const tvData = await fetchTMDB(`/tv/${tvId}`);
      playerSeasonsList = (tvData.seasons || []).filter(s => s.season_number > 0);
      seasonSelect.innerHTML = '';

      if (playerSeasonsList.length === 0) {
        playerSeasonsList = [{ season_number: 1 }];
      }

      playerSeasonsList.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.season_number;
        opt.textContent = `Saison ${s.season_number}`;
        if (s.season_number === targetSeason) opt.selected = true;
        seasonSelect.appendChild(opt);
      });

      // Charger les épisodes de la saison ciblée
      await loadPlayerEpisodes(tvId, targetSeason, targetEpisode);

      seasonSelect.onchange = async () => {
        currentSeason = parseInt(seasonSelect.value, 10) || 1;
        currentEpisode = 1;
        await loadPlayerEpisodes(tvId, currentSeason, 1);
        updatePlayerEpisodeUI();
        updatePlayerEmbed();
        saveHistory(activeMedia, currentSeason, currentEpisode);
      };

      episodeSelect.onchange = () => {
        currentEpisode = parseInt(episodeSelect.value, 10) || 1;
        updatePlayerEpisodeUI();
        updatePlayerEmbed();
        saveHistory(activeMedia, currentSeason, currentEpisode);
      };

    } catch (e) {
      console.error('Erreur chargement saisons joueur:', e);
      seasonSelect.innerHTML = `<option value="${targetSeason}">Saison ${targetSeason}</option>`;
      episodeSelect.innerHTML = `<option value="${targetEpisode}">Épisode ${targetEpisode}</option>`;
    }
  }

  async function loadPlayerEpisodes(tvId, seasonNumber, targetEpisode = 1) {
    const episodeSelect = document.getElementById('playerEpisodeSelect');
    episodeSelect.innerHTML = '<option>Chargement...</option>';
    try {
      const seasonData = await fetchTMDB(`/tv/${tvId}/season/${seasonNumber}`);
      playerEpisodesList = seasonData.episodes || [];
      episodeSelect.innerHTML = '';

      if (playerEpisodesList.length === 0) {
        episodeSelect.innerHTML = `<option value="1">Épisode 1</option>`;
        currentEpisode = 1;
        return;
      }

      playerEpisodesList.forEach(ep => {
        const opt = document.createElement('option');
        opt.value = ep.episode_number;
        opt.textContent = `Ép. ${ep.episode_number} - ${ep.name || 'Épisode ' + ep.episode_number}`;
        if (ep.episode_number === targetEpisode) opt.selected = true;
        episodeSelect.appendChild(opt);
      });

      const hasTarget = playerEpisodesList.some(e => e.episode_number === targetEpisode);
      currentEpisode = hasTarget ? targetEpisode : playerEpisodesList[0].episode_number;
      episodeSelect.value = currentEpisode;
    } catch (e) {
      episodeSelect.innerHTML = `<option value="${targetEpisode}">Épisode ${targetEpisode}</option>`;
    }
  }

  function updatePlayerEpisodeUI() {
    const epBadge = document.getElementById('playerEpisodeBadge');
    if (epBadge) epBadge.textContent = `S${currentSeason} : E${currentEpisode}`;
  }

  async function loadWatchOptions(item, requestId) {
    try {
      const data = await fetchTMDB(`/${isMovie(item) ? 'movie' : 'tv'}/${item.id}/watch/providers`);
      const link = data.results?.FR?.link;
      if (requestId !== playerRequestId || !link) return;
      const anchor = document.getElementById('playerWatchLink');
      anchor.href = link;
      anchor.hidden = false;
      document.getElementById('playerAttribution').hidden = false;
    } catch (error) {
      // Les offres dépendent de la région et peuvent être absentes.
    }
  }

  async function showOfficialTrailer() {
    if (!activeMedia) return;
    if (trailerMode) {
      updatePlayerEmbed();
      return;
    }
    const item = activeMedia;
    const requestId = playerRequestId;
    const message = document.getElementById('playerMessage');
    message.textContent = 'Recherche de la bande-annonce…';
    try {
      const base = `/${isMovie(item) ? 'movie' : 'tv'}/${item.id}/videos`;
      let data = await fetchTMDB(base);
      const pickTrailer = list => list.find(v => v.site === 'YouTube' && v.type === 'Trailer' && v.official)
        || list.find(v => v.site === 'YouTube' && v.type === 'Trailer');
      let trailer = pickTrailer(data.results || []);
      if (!trailer) {
        data = await fetchTMDB(base, { language: 'en-US' });
        trailer = pickTrailer(data.results || []);
      }
      if (requestId !== playerRequestId || !activeMedia) return;
      if (!trailer) {
        message.textContent = 'Aucune bande-annonce disponible.';
        return;
      }
      trailerMode = true;
      videoEngine.stop();
      document.getElementById('playerLoaderSpinner').style.display = 'none';
      document.getElementById('streamingIframe').src = 'https://www.youtube.com/embed/' + encodeURIComponent(trailer.key);
      document.getElementById('playerTrailerBtn').textContent = 'Retour au lecteur';
      message.textContent = 'Bande-annonce YouTube';
    } catch (error) {
      if (requestId === playerRequestId) message.textContent = 'Bande-annonce momentanément indisponible.';
    }
  }

  function updatePlayerEmbed() {
    if (!activeMedia) return;
    trailerMode = false;
    document.getElementById('playerTime').textContent = '';
    document.getElementById('playerTrailerBtn').textContent = 'Bande-annonce';
    document.getElementById('playerMessage').textContent = '';
    videoEngine.load({ id: activeMedia.id, type: isMovie(activeMedia) ? 'movie' : 'tv' },
      currentSeason, currentEpisode, currentServer);
  }

  function initVideoEngine() {
    MovieZPlayer.populateSelect(document.getElementById('playerServerSelect'), currentServer);
    MovieZPlayer.populateSelect(document.getElementById('preferredServerSelect'), currentServer);
    videoEngine = MovieZPlayer.createPlayer(document.getElementById('streamingIframe'), status => {
      activeSource = status.source;
      videoEngine.describe(document.getElementById('playerServerSelect'));
      const sourceName = MovieZPlayer.sources.find(source => source.id === status.source)?.name || status.source;
      const labels = {
        loading: 'Ouverture du lecteur…',
        unconfirmed: 'Lecture non confirmée. Essayez une autre source si nécessaire.',
        error: 'Impossible d’ouvrir cette source.',
        playing: 'Lecture confirmée',
        paused: 'Lecture en pause',
        ended: 'Lecture terminée',
        confirmed: 'Lecture confirmée par vous',
      };
      document.getElementById('playerSourceStatus').textContent = sourceName + ' · ' + labels[status.state];
      document.getElementById('playerConfirmBtn').hidden = !status.canConfirm;
      document.getElementById('playerLoaderSpinner').style.display = status.state === 'loading' ? 'flex' : 'none';
    }, playback => {
      if (!activeMedia || trailerMode) return;
      const percent = Math.round(playback.time / playback.duration * 100);
      saveHistory(activeMedia, playback.season, playback.episode, percent,
        { time: playback.time, duration: playback.duration, source: activeSource });
      document.getElementById('playerTime').textContent =
        formatTime(playback.time) + ' / ' + formatTime(playback.duration);
    });
  }

  // =========================================================================
  // 13. PROFIL & PARAMÈTRES (SETTINGS)
  // =========================================================================
  function updateProfileUI() {
    document.getElementById('profileHeroName').innerHTML = `${profile.name} <span class="crown-hero">👑</span>`;
    document.getElementById('sidebarUserName').textContent = profile.name;
    document.getElementById('profilePageAvatar').src = profile.avatar;
    document.getElementById('sidebarAvatarImg').src = profile.avatar;
    document.getElementById('topbarAvatarImg').src = profile.avatar;
    document.querySelector('.profile-mini-name').textContent = profile.name;
    document.getElementById('settingsAccountName').textContent = profile.name;
  }

  function updateSettingsUI() {
    document.getElementById('tmdbApiKeyInput').value = apiKey;
    document.getElementById('preferredServerSelect').value = MovieZPlayer.normalizeSource(settings.preferredServer);
    document.getElementById('playbackQualitySelect').value = settings.playbackQuality || 'auto';
    document.getElementById('smoothAnimToggle').checked = settings.smoothAnim !== false;

    // IP locale pour TV Cast
    const host = window.location.hostname || '192.168.1.8';
    const port = window.location.port ? `:${window.location.port}` : '';
    document.getElementById('tvLocalUrl').textContent = `http://${host}${port}/`;
  }

  function exportUserData() {
    const data = {
      version: '3.0',
      exportDate: new Date().toISOString(),
      profile,
      wishlist,
      history: historyList,
      downloads: downloadsList,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zetflix_sauvegarde_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importUserData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.wishlist) {
          wishlist = parsed.wishlist;
          storageSet(STORAGE_KEYS.wishlist, wishlist);
        }
        if (parsed.history) {
          historyList = parsed.history;
          storageSet(STORAGE_KEYS.history, historyList);
        }
        if (parsed.profile) {
          profile = parsed.profile;
          storageSet(STORAGE_KEYS.profile, profile);
          updateProfileUI();
        }
        alert('✅ Sauvegarde MovieZ restaurée avec succès !');
        updateStatsCounters();
        switchView('home');
      } catch (err) {
        alert('⚠️ Fichier de sauvegarde invalide.');
      }
    };
    reader.readAsText(file);
  }

  // =========================================================================
  // 14. MENUS DÉROULANTS (NOTIFICATIONS, PROFIL, FULLSCREEN)
  // =========================================================================
  function closeAllDropdowns() {
    document.getElementById('notifDropdownPanel').classList.remove('active');
    document.getElementById('profileDropdownPanel').classList.remove('active');
    document.getElementById('searchGenreDropdown').classList.remove('active');
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  // =========================================================================
  // 15. INITIALISATION DES ÉCOUTEURS D'ÉVÉNEMENTS
  // =========================================================================
  function moveDirectionalFocus(event) {
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return;
    const scope = document.getElementById('videoPlayerModal').classList.contains('active')
      ? document.getElementById('videoPlayerModal')
      : document.getElementById('detailsModal').classList.contains('active')
        ? document.getElementById('detailsModal') : document;
    const focusables = [...scope.querySelectorAll('button, [tabindex="0"], select, input, a[href]')]
      .filter(el => !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    const origin = document.activeElement;
    if (!focusables.includes(origin)) return;
    const rect = origin.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    let best = null, score = Infinity;
    for (const el of focusables) {
      if (el === origin) continue;
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y;
      const forward = dx * direction[0] + dy * direction[1];
      if (forward < 2) continue;
      const sideways = Math.abs(dx * direction[1] - dy * direction[0]);
      const distance = forward + sideways * 2.5;
      if (distance < score) { score = distance; best = el; }
    }
    if (best) { event.preventDefault(); best.focus(); }
  }

  function initEventListeners() {
    document.addEventListener('keydown', moveDirectionalFocus);
    document.querySelectorAll('[role="button"][tabindex]').forEach(el => {
      el.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          el.click();
        }
      });
    });
    // 1. Navigation Sidebar & Mobile
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('.mobile-bottom-bar .mob-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.getElementById('sidebarUserCard').addEventListener('click', () => switchView('profile'));
    document.getElementById('brandLogo').addEventListener('click', () => switchView('home'));

    // 2. Recherche Globale (Topbar)
    const globalInput = document.getElementById('globalSearchInput');
    const globalClear = document.getElementById('globalSearchClear');
    globalInput.addEventListener('input', (e) => {
      const q = e.target.value;
      ++searchRequestId;
      if (q.trim().length >= 2) {
        document.getElementById('searchResultsGrid').innerHTML = '';
        document.getElementById('searchResultsMeta').style.display = 'block';
        document.getElementById('searchResultsCount').textContent = 'Recherche en cours…';
        document.getElementById('searchEmptyState').style.display = 'none';
      }
      globalClear.style.display = q ? 'block' : 'none';
      if (currentView !== 'search') {
        switchView('search', { focusSearch: false });
      }
      document.getElementById('dedicatedSearchInput').value = q;
      document.getElementById('dedicatedSearchClear').style.display = q ? 'block' : 'none';
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => performDedicatedSearch(q.trim()), 350);
    });

    globalClear.addEventListener('click', () => {
      globalInput.value = '';
      globalClear.style.display = 'none';
      document.getElementById('dedicatedSearchInput').value = '';
      document.getElementById('dedicatedSearchClear').style.display = 'none';
      clearTimeout(searchDebounceTimer);
      loadSearchDiscovery();
    });

    // 3. Recherche Avancée (Vue dédiée)
    const dedicatedInput = document.getElementById('dedicatedSearchInput');
    const dedicatedClear = document.getElementById('dedicatedSearchClear');
    dedicatedInput.addEventListener('input', (e) => {
      const q = e.target.value;
      ++searchRequestId;
      if (q.trim().length >= 2) {
        document.getElementById('searchResultsGrid').innerHTML = '';
        document.getElementById('searchResultsMeta').style.display = 'block';
        document.getElementById('searchResultsCount').textContent = 'Recherche en cours…';
        document.getElementById('searchEmptyState').style.display = 'none';
      }
      dedicatedClear.style.display = q ? 'block' : 'none';
      globalInput.value = q;
      globalClear.style.display = q ? 'block' : 'none';
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => performDedicatedSearch(q.trim()), 350);
    });

    dedicatedClear.addEventListener('click', () => {
      dedicatedInput.value = '';
      dedicatedClear.style.display = 'none';
      globalInput.value = '';
      globalClear.style.display = 'none';
      clearTimeout(searchDebounceTimer);
      loadSearchDiscovery();
    });

    // Filtres pills de recherche
    document.querySelectorAll('.search-filter-pills .filter-pill[data-sfilter]').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.search-filter-pills .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeSearchCategory = pill.dataset.sfilter;
        performDedicatedSearch(dedicatedInput.value.trim());
      });
    });

    // Dropdown Genre de recherche
    const genrePillBtn = document.getElementById('searchGenreFilterBtn');
    const genreDropdown = document.getElementById('searchGenreDropdown');
    genrePillBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      genreDropdown.classList.toggle('active');
    });

    genreDropdown.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const gid = parseInt(btn.dataset.genreId, 10);
        genrePillBtn.textContent = btn.textContent;
        activeSearchCategory = gid;
        genreDropdown.classList.remove('active');
        performDedicatedSearch(dedicatedInput.value.trim());
      });
    });

    // 4. Filtres de la vue Catalogue & Explorer
    document.getElementById('catalogSortSelect').addEventListener('change', loadCatalogData);
    document.getElementById('exploreGenreSelect').addEventListener('change', loadExploreData);
    document.getElementById('exploreTypeSelect').addEventListener('change', loadExploreData);
    document.getElementById('exploreYearSelect').addEventListener('change', loadExploreData);
    document.getElementById('exploreOrderSelect').addEventListener('change', loadExploreData);

    document.getElementById('resetExploreFiltersBtn').addEventListener('click', () => {
      document.getElementById('exploreGenreSelect').value = '';
      document.getElementById('exploreTypeSelect').value = 'all';
      document.getElementById('exploreYearSelect').value = '';
      document.getElementById('exploreOrderSelect').value = 'popularity.desc';
      loadExploreData();
    });

    document.getElementById('surpriseMeBtn').addEventListener('click', () => {
      if (exploreDataCache.length > 0) {
        const randomItem = exploreDataCache[Math.floor(Math.random() * exploreDataCache.length)];
        openDetailsModal(randomItem);
      }
    });

    // 5. Actions Vues Bibliothèque & Historique
    document.getElementById('clearWishlistBtn').addEventListener('click', () => {
      if (confirm('Voulez-vous retirer tous les titres de votre liste ?')) {
        wishlist = [];
        storageSet(STORAGE_KEYS.wishlist, wishlist);
        renderWishlist();
        updateStatsCounters();
      }
    });

    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
      if (confirm('Effacer tout votre historique de visionnage ?')) {
        historyList = [];
        storageSet(STORAGE_KEYS.history, historyList);
        renderHistory();
        updateStatsCounters();
      }
    });

    // 6. Profil Edit
    document.getElementById('editProfileBtn').addEventListener('click', () => {
      const newName = prompt('Nom de votre profil :', profile.name);
      if (newName && newName.trim()) {
        profile.name = newName.trim();
        storageSet(STORAGE_KEYS.profile, profile);
        updateProfileUI();
      }
    });

    // 7. Paramètres (Settings)
    document.querySelectorAll('.settings-nav-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.settings-nav-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const targetId = `spanel-${pill.dataset.spanel}`;
        document.querySelectorAll('.settings-panel').forEach(pan => pan.classList.remove('active'));
        const pan = document.getElementById(targetId);
        if (pan) pan.classList.add('active');
      });
    });

    document.getElementById('saveApiKeyBtn').addEventListener('click', () => {
      const val = document.getElementById('tmdbApiKeyInput').value.trim();
      if (val) {
        apiKey = val;
        localStorage.setItem('tmdb_api_key', apiKey);
        alert('✅ Clé TMDB enregistrée !');
        homeDataLoaded = false;
        loadHomeData();
      }
    });

    document.getElementById('exportBackupBtn').addEventListener('click', exportUserData);
    document.getElementById('importBackupInput').addEventListener('change', importUserData);

    document.getElementById('preferredServerSelect').addEventListener('change', (e) => {
      currentServer = e.target.value;
      settings.preferredServer = currentServer;
      storageSet(STORAGE_KEYS.settings, settings);
      const playerServer = document.getElementById('playerServerSelect');
      if (playerServer) playerServer.value = currentServer;
    });

    document.getElementById('copyTvUrlBtn').addEventListener('click', () => {
      const text = document.getElementById('tvLocalUrl').textContent;
      navigator.clipboard.writeText(text).then(() => {
        alert(`📺 Adresse copiée :\n${text}\nOuvrez ce lien dans le navigateur de votre TV !`);
      }).catch(() => {
        prompt('Copiez ce lien pour votre TV :', text);
      });
    });

    // 8. Modale Détails
    document.getElementById('closeDetailsBtn').addEventListener('click', closeDetailsModal);
    document.getElementById('closeDetailsBackdrop').addEventListener('click', closeDetailsModal);

    // 9. Lecteur Vidéo
    document.getElementById('playerExitBtn').addEventListener('click', closePlayer);

    document.getElementById('playerNextEpBtn').addEventListener('click', () => {
      if (!activeMedia || isMovie(activeMedia)) return;
      const currentIdx = playerEpisodesList.findIndex(e => e.episode_number === currentEpisode);
      if (currentIdx >= 0 && currentIdx < playerEpisodesList.length - 1) {
        currentEpisode = playerEpisodesList[currentIdx + 1].episode_number;
        document.getElementById('playerEpisodeSelect').value = currentEpisode;
        updatePlayerEpisodeUI();
        updatePlayerEmbed();
        saveHistory(activeMedia, currentSeason, currentEpisode);
      } else {
        const nextSeason = currentSeason + 1;
        const hasNext = playerSeasonsList.some(s => s.season_number === nextSeason);
        if (hasNext) {
          currentSeason = nextSeason;
          currentEpisode = 1;
          document.getElementById('playerSeasonSelect').value = currentSeason;
          loadPlayerEpisodes(activeMedia.id, currentSeason, 1).then(() => {
            updatePlayerEpisodeUI();
            updatePlayerEmbed();
            saveHistory(activeMedia, currentSeason, currentEpisode);
          });
        } else {
          alert('Vous avez atteint le dernier épisode disponible !');
        }
      }
    });

    document.getElementById('playerRetryBtn').addEventListener('click', updatePlayerEmbed);
    document.getElementById('playerTrailerBtn').addEventListener('click', showOfficialTrailer);
    document.getElementById('playerServerSelect').addEventListener('change', (e) => {
      currentServer = e.target.value;
      updatePlayerEmbed();
    });
    document.getElementById('playerNextSourceBtn').addEventListener('click', () => {
      currentServer = videoEngine.next(activeSource);
      document.getElementById('playerServerSelect').value = currentServer;
      updatePlayerEmbed();
    });
    document.getElementById('playerConfirmBtn').addEventListener('click', () => videoEngine.confirm());

    document.getElementById('playerFullscreenToggleBtn').addEventListener('click', () => {
      const player = document.getElementById('videoPlayerModal');
      if (!document.fullscreenElement) {
        player.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    document.getElementById('playerCastBtn').addEventListener('click', () => {
      const url = document.getElementById('tvLocalUrl').textContent;
      alert(`📺 Diffusion Smart TV :\nOuvrez l'adresse ${url} sur votre téléviseur pour lire ce film en direct.`);
    });

    document.getElementById('markWatchedCheckBtn').addEventListener('click', () => {
      if (activeMedia) {
        saveHistory(activeMedia, currentSeason, currentEpisode, 100);
        alert('✓ Marqué comme vu !');
      }
    });

    // 10. Topbar Menus Déroulants & Fullscreen
    document.getElementById('toggleFullscreenBtn').addEventListener('click', toggleFullscreen);

    const notifBtn = document.getElementById('notifBellBtn');
    const notifPanel = document.getElementById('notifDropdownPanel');
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifPanel.classList.toggle('active');
      document.getElementById('profileDropdownPanel').classList.remove('active');
    });

    const profTrigger = document.getElementById('topbarProfileTrigger');
    const profPanel = document.getElementById('profileDropdownPanel');
    profTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      profPanel.classList.toggle('active');
      notifPanel.classList.remove('active');
    });

    document.addEventListener('click', (e) => {
      if (!notifPanel.contains(e.target) && !notifBtn.contains(e.target)) {
        notifPanel.classList.remove('active');
      }
      if (!profPanel.contains(e.target) && !profTrigger.contains(e.target)) {
        profPanel.classList.remove('active');
      }
      if (!genreDropdown.contains(e.target) && !genrePillBtn.contains(e.target)) {
        genreDropdown.classList.remove('active');
      }
    });

    // Actions dans le menu profil
    document.querySelectorAll('.profile-panel [data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        profPanel.classList.remove('active');
        const act = btn.dataset.action;
        if (act === 'go-profile') switchView('profile');
        else if (act === 'go-library') switchView('library');
        else if (act === 'go-downloads') switchView('downloads');
        else if (act === 'go-settings') switchView('settings');
        else if (act === 'cast-tv') {
          switchView('settings');
          const pill = document.querySelector('.settings-nav-pill[data-spanel="playback"]');
          if (pill) pill.click();
        } else if (act === 'logout') {
          if (confirm('Voulez-vous vous déconnecter ?')) {
            switchView('home');
          }
        }
      });
    });

    // Raccourci touche Échap pour fermer les modales
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (document.getElementById('videoPlayerModal').classList.contains('active')) {
          closePlayer();
        } else if (document.getElementById('detailsModal').classList.contains('active')) {
          closeDetailsModal();
        } else {
          closeAllDropdowns();
        }
      }
    });
  }

  // =========================================================================
  // 16. EXPOSITION DE L'OBJET GLOBAL WINDOW.APP & DÉMARRAGE
  // =========================================================================
  window.app = {
    switchView,
    openDetailsModal,
    closeDetailsModal,
    openPlayer,
    closePlayer,
    toggleWishlist,
  };

  document.addEventListener('DOMContentLoaded', () => {
    initVideoEngine();
    updateProfileUI();
    updateStatsCounters();
    initEventListeners();
    switchView('home');
  });

})();
