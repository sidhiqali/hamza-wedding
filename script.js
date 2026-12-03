const gate = document.querySelector('#gate');
const opening = document.querySelector('#opening');
const canvas = document.querySelector('#canvas');
const track = document.querySelector('#track');
const petals = document.querySelector('#petals');
const twinkles = document.querySelector('#twinkles');
const backgrounds = [...document.querySelectorAll('.bg')];
const beats = [...document.querySelectorAll('.scene')];
const music = document.querySelector('#music');
const sound = document.querySelector('#sound');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll distance, in screens, at which each beat starts.
const STOPS = [0, 1, 2, 3, 4];
const END = 4.3;
const PETAL_SCENES = [0, 4];
const PETAL_COUNT = 9;
const TWINKLE_COUNT = 16;
const OPENING_RATE = 1.2;
// The video is left just before its last frames, while the light inside the envelope is at its fullest.
const OPENING_LEAVE_AT = 5.2;

let current = -1;
let ticking = false;
let entered = false;

for (let i = 0; i < TWINKLE_COUNT; i++) {
  const dot = document.createElement('i');
  const rand = (min, max) => min + Math.random() * (max - min);
  // Kept to the edges, where the flowers and candles are.
  const x = Math.random() < 0.5 ? rand(1, 24) : rand(76, 99);
  dot.style.cssText = `--x:${x}%;--y:${rand(2, 92)}%;--s:${rand(0.6, 1.5)}cqh;--t:${rand(2.4, 5)}s;--d:${-rand(0, 5)}s`;
  twinkles.append(dot);
}

track.style.height = `${(END + 1) * 100}vh`;
beats.forEach(beat => {
  beat.querySelectorAll('.ln').forEach((line, i) => line.style.setProperty('--i', i));
});

for (let i = 0; i < PETAL_COUNT; i++) {
  const petal = document.createElement('i');
  const rand = (min, max) => min + Math.random() * (max - min);
  petal.style.cssText = `--img:url('assets/web/petal-${(i % 6) + 1}.webp');--x:${rand(2, 92)}%;--s:${rand(2, 3.6)}cqh;--t:${rand(11, 19)}s;--d:${-rand(0, 19)}s;--drift:${rand(-14, 14)}cqw;--spin:${rand(-420, 420)}deg`;
  petals.append(petal);
}

function update() {
  ticking = false;
  const y = scrollY / innerHeight;

  let index = 0;
  STOPS.forEach((stop, i) => {
    if (y >= stop - 0.5) index = i;
  });
  if (index === current) return;
  current = index;
  beats.forEach((beat, i) => beat.classList.toggle('on', i === index));
  backgrounds.forEach((bg, i) => bg.classList.toggle('on', i === index));
  canvas.classList.toggle('petals-on', PETAL_SCENES.includes(index));
  canvas.classList.toggle('at-end', index === beats.length - 1);
}

function requestUpdate() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(update);
}

function enter() {
  if (entered) return;
  entered = true;
  gate.classList.add('leaving');
  document.body.classList.remove('sealed');
  canvas.classList.add('ready');
  setTimeout(() => {
    gate.hidden = true;
    opening.pause();
  }, reducedMotion ? 0 : 1700);
}

function setMusic(on) {
  sound.setAttribute('aria-pressed', String(on));
  sound.setAttribute('aria-label', on ? 'Stop the music' : 'Play the music');
  if (!on) return music.pause();
  music.play().catch(() => setMusic(false));
}

// nasheed.mp3 is cut to begin 5.67s into the song, so the song's 10th second lands as the envelope finishes opening.
function startMusic() {
  canvas.classList.add('music-started');
  setMusic(true);
}

function openEnvelope() {
  if (gate.classList.contains('playing')) return;
  gate.classList.add('playing');
  startMusic();
  if (reducedMotion) return enter();
  opening.playbackRate = OPENING_RATE;
  opening.play().catch(enter);
}

function downloadCalendar() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hamza and Dilna//Wedding//EN',
    'BEGIN:VEVENT',
    'UID:dilna-hamza-2026-12-27@wedding',
    'DTSTAMP:20261201T000000Z',
    'DTSTART:20261227T060000Z',
    'DTEND:20261227T093000Z',
    'SUMMARY:Hamza & Dilna Fathima - Wedding',
    'LOCATION:Thekkekovummal\\, Thiruvallur',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  link.download = 'dilna-hamza-wedding.ics';
  link.click();
  URL.revokeObjectURL(link.href);
}

function preload() {
  const urls = ['landing', 'verse', 'invite', 'date', 'closing'].map(name => `assets/web/bg-${name}.jpg`)
    .concat(['assets/calligraphy/ayah.png', 'assets/calligraphy/bismillah.png'])
    .concat([...document.querySelectorAll('.scene img')].map(img => img.src));
  return Promise.all(urls.map(url => new Promise(resolve => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = url;
  })));
}

gate.addEventListener('click', openEnvelope);
opening.addEventListener('timeupdate', () => {
  if (opening.currentTime >= OPENING_LEAVE_AT) enter();
});
opening.addEventListener('ended', enter);
opening.addEventListener('error', () => {
  if (gate.classList.contains('playing')) enter();
});
sound.addEventListener('click', () => setMusic(music.paused));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause();
  else if (sound.getAttribute('aria-pressed') === 'true' && entered) music.play().catch(() => setMusic(false));
});
document.querySelector('#calendar').addEventListener('click', downloadCalendar);
document.querySelector('#replay').addEventListener('click', () => {
  scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});
addEventListener('scroll', requestUpdate, { passive: true });
addEventListener('resize', requestUpdate);

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
update();

Promise.all([preload(), document.fonts ? document.fonts.ready : null]).then(() => {
  gate.disabled = false;
  // ?at=2 skips the envelope and jumps to that many screens of scroll, for checking a scene.
  const at = new URLSearchParams(location.search).get('at');
  if (at !== null) {
    gate.hidden = true;
    enter();
    scrollTo(0, Number(at) * innerHeight);
    update();
  }
});
