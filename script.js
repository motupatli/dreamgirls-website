// SunoVerse — simple static music site JS
// Place this file as script.js in your SunoVerse folder

const DATA_FILE = 'data.json';
const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const seek = document.getElementById('seek');
const cur = document.getElementById('cur');
const dur = document.getElementById('dur');
const playerTitle = document.getElementById('playerTitle');
const playerDesc = document.getElementById('playerDesc');
const playerCover = document.getElementById('playerCover');
const nowPlaying = document.getElementById('nowPlaying');
const downloadBtn = document.getElementById('downloadBtn');
const likeBtn = document.getElementById('likeBtn');
const tracksGrid = document.getElementById('tracksGrid');

let tracks = [];
let currentIndex = -1;
let isPlaying = false;

// time formatting
function fmt(t){
  if(!t || isNaN(t)) return '0:00';
  const s = Math.floor(t%60); const m = Math.floor(t/60);
  return `${m}:${s.toString().padStart(2,'0')}`;
}

// load data.json
fetch(DATA_FILE)
  .then(r => r.json())
  .then(data => {
    tracks = data;
    renderGrid();
    if(tracks.length>0) loadTrack(0, false);
  })
  .catch(err => {
    console.error('data.json load failed', err);
    tracksGrid.innerHTML = `<div style="color:#9fb6cd">No tracks found. Add songs + update data.json</div>`;
  });

// render track cards
function renderGrid(){
  tracksGrid.innerHTML = tracks.map((t,i) => {
    return `<div class="trackCard" data-idx="${i}">
      <img src="${t.cover}" alt="${t.title}">
      <div class="trackMeta">
        <h3>${escapeHtml(t.title)}</h3>
        <p>${escapeHtml(t.desc)}</p>
        <div class="cardBtns">
          <button class="playSmall" data-idx="${i}">▶ Play</button>
          <a class="downloadSmall" href="${t.file}" download>⬇</a>
        </div>
      </div>
    </div>`;
  }).join('');
  // attach listeners
  document.querySelectorAll('.playSmall').forEach(b=>b.addEventListener('click', e=>{
    const idx = parseInt(e.currentTarget.dataset.idx); loadTrack(idx, true);
  }));
}

// load track into player
function loadTrack(idx, autostart=true){
  if(idx<0 || idx>=tracks.length) return;
  currentIndex = idx;
  const t = tracks[idx];
  audio.src = t.file;
  playerTitle.textContent = t.title;
  playerDesc.textContent = t.desc;
  playerCover.src = t.cover;
  nowPlaying.textContent = `${t.title}`;
  // update download link
  downloadBtn.onclick = ()=>{ downloadFile(t.file, `${t.title.replace(/\s+/g,'_')}.mp3`); };
  likeBtn.onclick = ()=>{ toggleLike(idx); };
  if(autostart) play();
}

// play/pause
function play(){
  if(!audio.src) return;
  audio.play();
  isPlaying = true;
  playBtn.textContent = '❚❚';
}
function pause(){
  audio.pause();
  isPlaying = false;
  playBtn.textContent = '▶';
}
playBtn.addEventListener('click', ()=>{
  if(!audio.src) return;
  isPlaying ? pause() : play();
});

// audio events
audio.addEventListener('loadedmetadata', ()=>{
  seek.max = Math.floor(audio.duration);
  dur.textContent = fmt(audio.duration);
});
audio.addEventListener('timeupdate', ()=>{
  seek.value = Math.floor(audio.currentTime);
  cur.textContent = fmt(audio.currentTime);
});
audio.addEventListener('ended', ()=>{
  playBtn.textContent = '▶';
  isPlaying = false;
});

// seek
seek.addEventListener('input', ()=>{ audio.currentTime = seek.value; });

// download helper
function downloadFile(url, name){
  const a = document.createElement('a'); a.href = url; a.download = name || '';
  document.body.appendChild(a); a.click(); a.remove();
}

// simple like (localStorage)
function toggleLike(idx){
  const key = 'sv-likes';
  const raw = localStorage.getItem(key);
  const likes = raw? JSON.parse(raw): {};
  likes[idx] = !likes[idx];
  localStorage.setItem(key, JSON.stringify(likes));
  likeBtn.textContent = likes[idx] ? '♥ Liked' : '♡ Like';
}

// quick escape
function escapeHtml(s){ return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// DEV: demo uploader (adds a placeholder entry) — remove later
document.getElementById('uploadDummy').addEventListener('click', ()=>{
  const demo = {
    title: 'Demo — Cosmic Pulse',
    desc: 'Drop demo by SunoVerse.',
    file: 'songs/cosmic_pulse.mp3',
    cover: 'covers/placeholder.jpg'
  };
  tracks.unshift(demo);
  renderGrid();
  alert('Demo entry added. Put actual files (songs/cosmic_pulse.mp3 & covers/placeholder.jpg) in folders.');
});

// deploy link hint (opens GitHub pages docs)
document.getElementById('deployLink').addEventListener('click', (e)=>{
  e.preventDefault();
  const url = 'https://pages.github.com/';
  window.open(url, '_blank');
});
