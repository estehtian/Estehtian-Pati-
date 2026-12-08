'use strict';

const STORAGE_KEY = 'creator-index-demo-v1';
const seedCreators = [
  { id: 'nara', name: 'Nara Putri', handle: '@naraputri', videos: 184, views: 2400000, votes: 2480, category: 'Lifestyle' },
  { id: 'raka', name: 'Raka Visual', handle: '@rakavisual', videos: 132, views: 1800000, votes: 1930, category: 'Kreator' },
  { id: 'sasa', name: 'Sasa Daily', handle: '@sasadiary', videos: 217, views: 3200000, votes: 1760, category: 'Lifestyle' },
  { id: 'bima', name: 'Bima Pradana', handle: '@bimapradana', videos: 96, views: 980000, votes: 1240, category: 'Edukasi' },
  { id: 'kinan', name: 'Kinan Studio', handle: '@kinanstudio', videos: 153, views: 2100000, votes: 910, category: 'Seni' },
  { id: 'dimas', name: 'Dimas Explore', handle: '@dimasexplore', videos: 88, views: 1400000, votes: 660, category: 'Travel' },
  { id: 'luna', name: 'Luna Berbagi', handle: '@lunaberbagi', videos: 109, views: 760000, votes: 390, category: 'Komunitas' },
  { id: 'arya', name: 'Arya Motion', handle: '@aryamotion', videos: 305, views: 4700000, votes: 240, category: 'Kreator' }
];
let creators = loadCreators();
let sortBy = 'votes';
let searchTerm = '';
let toastTimer;

function loadCreators() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : seedCreators.map((creator) => ({ ...creator }));
  } catch {
    return seedCreators.map((creator) => ({ ...creator }));
  }
}

function saveCreators() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(creators));
  } catch {
    showToast('Penyimpanan browser tidak tersedia; perubahan hanya sementara.');
  }
}

function formatNumber(number) {
  return new Intl.NumberFormat('id-ID').format(number);
}

function compactNumber(number) {
  if (number >= 1000000) return `${(number / 1000000).toFixed(1).replace('.', ',')} jt`;
  if (number >= 1000) return `${(number / 1000).toFixed(number >= 10000 ? 0 : 1).replace('.', ',')} rb`;
  return formatNumber(number);
}

function render() {
  const list = document.getElementById('creator-list');
  const empty = document.getElementById('empty-state');
  const query = searchTerm.toLocaleLowerCase('id');
  const filtered = creators
    .filter((creator) => `${creator.name} ${creator.handle} ${creator.category}`.toLocaleLowerCase('id').includes(query))
    .sort((a, b) => b[sortBy] - a[sortBy]);

  list.replaceChildren();
  filtered.forEach((creator, index) => {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    const creatorCell = document.createElement('div');
    creatorCell.className = 'creator-cell';

    const rank = document.createElement('span');
    rank.className = `rank${index < 3 ? ' top-rank' : ''}`;
    rank.textContent = String(index + 1).padStart(2, '0');

    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = creator.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

    const identity = document.createElement('span');
    const name = document.createElement('span');
    name.className = 'creator-name';
    name.textContent = creator.name;
    const handle = document.createElement('span');
    handle.className = 'creator-handle';
    handle.textContent = creator.handle;
    identity.append(name, handle);
    creatorCell.append(rank, avatar, identity);
    cell.append(creatorCell);
    row.append(cell);

    const videos = document.createElement('td');
    videos.textContent = formatNumber(creator.videos);
    row.append(videos);
    const views = document.createElement('td');
    views.className = 'trend';
    views.textContent = compactNumber(creator.views);
    row.append(views);
    const votes = document.createElement('td');
    votes.textContent = formatNumber(creator.votes);
    row.append(votes);
    const action = document.createElement('td');
    const voteButton = document.createElement('button');
    voteButton.type = 'button';
    voteButton.className = 'vote-button';
    voteButton.dataset.creatorId = creator.id;
    voteButton.textContent = '＋ Dukung';
    voteButton.setAttribute('aria-label', `Dukung ${creator.name}`);
    action.append(voteButton);
    row.append(action);
    list.append(row);
  });

  empty.hidden = filtered.length !== 0;
  document.getElementById('result-count').textContent = String(filtered.length).padStart(2, '0');
  document.getElementById('creator-count').textContent = String(creators.length).padStart(2, '0');
  document.getElementById('video-count').textContent = formatNumber(creators.reduce((total, creator) => total + creator.videos, 0));
  document.getElementById('vote-count').textContent = compactNumber(creators.reduce((total, creator) => total + creator.votes, 0)).toUpperCase();
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function initializePageViews() {
  const views = [
    { id: 'leaderboard', label: 'Peringkat' },
    { id: 'studio', label: 'Affiliate Studio' },
    { id: 'submit', label: 'Daftarkan kreator' },
    { id: 'about', label: 'Tentang' }
  ];
  const metrics = document.querySelector('.metrics');
  const switcher = document.createElement('nav');
  switcher.className = 'page-switcher';
  switcher.setAttribute('aria-label', 'Pilih fitur');
  switcher.setAttribute('role', 'tablist');
  switcher.setAttribute('aria-label', 'Navigasi fitur utama');

  views.forEach(({ id, label }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'page-switch';
    button.dataset.pageView = id;
    button.setAttribute('role', 'tab');
    button.textContent = label;
    switcher.append(button);
  });
  metrics.after(switcher);

  function activate(id, scroll = false) {
    const selected = views.some((view) => view.id === id) ? id : 'leaderboard';
    views.forEach(({ id: viewId }) => {
      const panel = document.getElementById(viewId);
      if (panel) panel.hidden = viewId !== selected;
      const button = switcher.querySelector(`[data-page-view="${viewId}"]`);
      button.classList.toggle('active', viewId === selected);
      button.setAttribute('aria-selected', String(viewId === selected));
    });
    document.querySelectorAll('.main-nav a[href^="#"]').forEach((link) => {
      const target = link.getAttribute('href').slice(1);
      link.classList.toggle('active', target === selected || (target === 'home' && selected === 'leaderboard'));
    });
    if (scroll) switcher.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  switcher.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page-view]');
    if (button) activate(button.dataset.pageView);
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.closest('.page-switcher')) return;
    const target = link.getAttribute('href').slice(1);
    if (target === 'home') { event.preventDefault(); activate('leaderboard', true); return; }
    if (views.some((view) => view.id === target)) {
      event.preventDefault();
      activate(target, true);
      history.replaceState(null, '', `#${target}`);
    }
  });
  const initial = views.some((view) => view.id === location.hash.slice(1)) ? location.hash.slice(1) : 'leaderboard';
  activate(initial);
}

document.addEventListener('DOMContentLoaded', () => {
  initializePageViews();
  render();

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((item) => {
        item.classList.toggle('active', item === tab);
        item.setAttribute('aria-selected', String(item === tab));
      });
      sortBy = tab.dataset.sort;
      render();
    });
  });

  document.getElementById('creator-search').addEventListener('input', (event) => {
    searchTerm = event.target.value.trim();
    render();
  });

  document.getElementById('creator-list').addEventListener('click', (event) => {
    const button = event.target.closest('.vote-button');
    if (!button) return;
    const creator = creators.find((item) => item.id === button.dataset.creatorId);
    if (!creator) return;
    creator.votes += 1;
    saveCreators();
    render();
    showToast(`Dukungan untuk ${creator.name} tersimpan di browser ini.`);
  });

  document.getElementById('creator-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const handleInput = document.getElementById('creator-handle');
    const urlInput = document.getElementById('video-url');
    const message = document.getElementById('form-message');
    const handle = handleInput.value.trim().replace(/^@+/, '');
    let url;
    try {
      url = new URL(urlInput.value.trim());
    } catch {
      message.textContent = 'Masukkan tautan video yang valid.';
      return;
    }
    if (!handle || !/(^|\.)tiktok\.com$/i.test(url.hostname)) {
      message.textContent = 'Gunakan username dan tautan dari domain TikTok.';
      return;
    }
    const normalizedHandle = `@${handle}`;
    if (creators.some((creator) => creator.handle.toLowerCase() === normalizedHandle.toLowerCase())) {
      message.textContent = 'Username tersebut sudah ada di direktori demo.';
      return;
    }
    const id = `local-${Date.now()}`;
    creators.unshift({ id, name: handle.replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()), handle: normalizedHandle, videos: 1, views: 0, votes: 0, category: 'Komunitas', url: url.href });
    saveCreators();
    sortBy = 'votes';
    document.querySelectorAll('.tab').forEach((tab) => {
      const active = tab.dataset.sort === sortBy;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    searchTerm = '';
    document.getElementById('creator-search').value = '';
    render();
    event.currentTarget.reset();
    message.textContent = 'Kreator ditambahkan ke direktori lokal browser ini.';
    showToast('Data demo tersimpan secara lokal.');
  });
});
