const audio = new Audio();
audio.volume = 0.8;

const rFileInput   = document.getElementById('rFileInput');
const rPlayBtn     = document.getElementById('rPlayBtn');
const rMuteBtn     = document.getElementById('rMuteBtn');
const rLoopBtn     = document.getElementById('rLoopBtn');
const rSkipBack    = document.getElementById('rSkipBack');
const rSkipFwd     = document.getElementById('rSkipFwd');
const rVolSlider   = document.getElementById('rVolSlider');
const rSpeedSlider = document.getElementById('rSpeedSlider');
const rTrackName   = document.getElementById('rTrackName');
const rTimeDisplay = document.getElementById('rTimeDisplay');
const rDurDisplay  = document.getElementById('rDurDisplay');
const tapeFill     = document.getElementById('tapeFill');
const tapeTrack    = document.getElementById('tapeTrack');
const reelL        = document.getElementById('reelL');
const reelR        = document.getElementById('reelR');
const recLight     = document.getElementById('recLight');
const rLoopBadge   = document.getElementById('rLoopBadge');
const rMuteBadge   = document.getElementById('rMuteBadge');
const vuRow        = document.getElementById('vuRow');

for (let i = 0; i < 16; i++) {
  const bar = document.createElement('div');
  bar.className = 'vu-bar';
  const fill = document.createElement('div');
  fill.className = 'vu-fill';
  bar.appendChild(fill);
  vuRow.appendChild(bar);
}

function fmt(s) {
  s = Math.max(0, Math.floor(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

let vuAnim = null;
function animateVU(playing) {
  if (vuAnim) { cancelAnimationFrame(vuAnim); vuAnim = null; }
  const fills = vuRow.querySelectorAll('.vu-fill');
  if (!playing) {
    fills.forEach(f => { f.style.width = '0%'; f.className = 'vu-fill'; });
    return;
  }
  function tick() {
    fills.forEach((f, i) => {
      const w = Math.max(0, Math.min(100, 30 + Math.random() * 55 + Math.sin(Date.now() / 200 + i) * 20));
      f.style.width = w + '%';
      f.className = 'vu-fill' + (w > 85 ? ' hot' : w > 65 ? ' warn' : '');
    });
    vuAnim = requestAnimationFrame(tick);
  }
  tick();
}

rFileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  audio.src = URL.createObjectURL(file);
  audio.load();
  rTrackName.textContent = file.name.replace(/\.[^.]+$/, '').toUpperCase();
  rPlayBtn.textContent = 'PLAY';
  reelL.classList.remove('spin');
  reelR.classList.remove('spin');
  recLight.classList.remove('active');
  tapeFill.style.width = '0%';
  rTimeDisplay.textContent = '00:00';
  animateVU(false);
});

audio.addEventListener('loadedmetadata', () => {
  rDurDisplay.textContent = '/ ' + fmt(audio.duration);
});

audio.addEventListener('timeupdate', () => {
  if (!isFinite(audio.duration)) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  tapeFill.style.width = pct.toFixed(2) + '%';
  rTimeDisplay.textContent = fmt(audio.currentTime);
});

audio.addEventListener('ended', () => {
  if (!audio.loop) {
    rPlayBtn.textContent = 'PLAY';
    reelL.classList.remove('spin');
    reelR.classList.remove('spin');
    recLight.classList.remove('active');
    animateVU(false);
  }
});

rPlayBtn.addEventListener('click', () => {
  if (!audio.src) return;
  if (audio.paused) {
    audio.play();
    rPlayBtn.textContent = 'PAUSE';
    reelL.classList.add('spin');
    reelR.classList.add('spin');
    recLight.classList.add('active');
    animateVU(true);
  } else {
    audio.pause();
    rPlayBtn.textContent = 'PLAY';
    reelL.classList.remove('spin');
    reelR.classList.remove('spin');
    recLight.classList.remove('active');
    animateVU(false);
  }
});

rMuteBtn.addEventListener('click', () => {
  audio.muted = !audio.muted;
  rMuteBtn.classList.toggle('on', audio.muted);
  rMuteBadge.classList.toggle('on', audio.muted);
});

rLoopBtn.addEventListener('click', () => {
  audio.loop = !audio.loop;
  rLoopBtn.classList.toggle('on', audio.loop);
  rLoopBadge.classList.toggle('on', audio.loop);
});

rSkipBack.addEventListener('click', () => {
  audio.currentTime = Math.max(0, audio.currentTime - 10);
});

rSkipFwd.addEventListener('click', () => {
  audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
});

rVolSlider.addEventListener('input', () => {
  audio.volume = parseFloat(rVolSlider.value);
  document.getElementById('rVolVal').textContent = Math.round(rVolSlider.value * 100) + '%';
  if (audio.muted && audio.volume > 0) {
    audio.muted = false;
    rMuteBtn.classList.remove('on');
    rMuteBadge.classList.remove('on');
  }
});

rSpeedSlider.addEventListener('input', () => {
  audio.playbackRate = parseFloat(rSpeedSlider.value);
  document.getElementById('rSpeedVal').textContent = parseFloat(rSpeedSlider.value).toFixed(2) + 'x';
});

tapeTrack.addEventListener('click', e => {
  if (!audio.src || !isFinite(audio.duration)) return;
  const rect = tapeTrack.getBoundingClientRect();
  audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
});

document.addEventListener('keydown', e => {
  const tag = document.activeElement.tagName;
  if (tag === 'INPUT' && document.activeElement.type !== 'range') return;
  if (e.code === 'Space')      { e.preventDefault(); rPlayBtn.click(); }
  if (e.code === 'ArrowLeft')  { e.preventDefault(); rSkipBack.click(); }
  if (e.code === 'ArrowRight') { e.preventDefault(); rSkipFwd.click(); }
  if (e.code === 'KeyM')       { rMuteBtn.click(); }
  if (e.code === 'KeyL')       { rLoopBtn.click(); }
  if (e.code === 'ArrowUp') {
    e.preventDefault();
    rVolSlider.value = Math.min(1, parseFloat(rVolSlider.value) + 0.05).toFixed(2);
    rVolSlider.dispatchEvent(new Event('input'));
  }
  if (e.code === 'ArrowDown') {
    e.preventDefault();
    rVolSlider.value = Math.max(0, parseFloat(rVolSlider.value) - 0.05).toFixed(2);
    rVolSlider.dispatchEvent(new Event('input'));
  }
});