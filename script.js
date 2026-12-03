const gate = document.querySelector('#gate');
const opening = document.querySelector('#opening');
const page = document.querySelector('#page');
const music = document.querySelector('#music');
const sound = document.querySelector('#sound');
const scenes = [...document.querySelectorAll('.scene')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The video is left just before its last frames, while the light inside the envelope is at its fullest.
const OPENING_LEAVE_AT = 2.25;
const PETAL_COUNT = 9;
const TWINKLE_COUNT = 9;
const REVEAL_AT = 0.3;

let entered = false;

const rand = (min, max) => min + Math.random() * (max - min);

scenes.forEach(scene => {
  scene.querySelectorAll('.ln').forEach((line, i) => line.style.setProperty('--i', i));
});

document.querySelectorAll('.twinkles').forEach(layer => {
  for (let i = 0; i < TWINKLE_COUNT; i++) {
    const dot = document.createElement('i');
    // Kept to the edges, where the flowers and candles are.
    const x = Math.random() < 0.5 ? rand(1, 24) : rand(76, 99);
    dot.style.cssText = `--x:${x}%;--y:${rand(2, 92)}%;--s:${rand(0.6, 1.5)}cqh;--t:${rand(2.4, 5)}s;--d:${-rand(0, 5)}s`;
    layer.append(dot);
  }
});

document.querySelectorAll('.petals').forEach(layer => {
  for (let i = 0; i < PETAL_COUNT; i++) {
    const petal = document.createElement('i');
    petal.style.cssText = `--img:url('assets/web/petal-${(i % 6) + 1}.webp');--x:${rand(2, 92)}%;--s:${rand(2, 3.6)}cqh;--t:${rand(11, 19)}s;--d:${-rand(0, 19)}s;--drift:${rand(-14, 14)}cqw;--spin:${rand(-420, 420)}deg`;
    layer.append(petal);
  }
});

const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('on');
    reveal.unobserve(entry.target);
  });
}, { threshold: REVEAL_AT });

function enter() {
  if (entered) return;
  entered = true;
  gate.classList.add('leaving');
  document.body.classList.remove('sealed');
  page.classList.add('ready');
  scenes[0].classList.add('on');
  scenes.slice(1).forEach(scene => reveal.observe(scene));
  setTimeout(() => {
    gate.hidden = true;
    opening.pause();
  }, reducedMotion ? 0 : 1200);
}

function setMusic(on) {
  sound.setAttribute('aria-pressed', String(on));
  sound.setAttribute('aria-label', on ? 'Stop the music' : 'Play the music');
  if (!on) return music.pause();
  music.play().catch(() => setMusic(false));
}

// nasheed.mp3 is cut to begin 7.85s into the song, so the song's 10th second lands as the envelope finishes opening.
function startMusic() {
  document.body.classList.add('music-started');
  setMusic(true);
}

function openEnvelope() {
  if (gate.classList.contains('playing')) return;
  gate.classList.add('playing');
  startMusic();
  if (reducedMotion) return enter();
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
  link.download = 'hamza-dilna-wedding.ics';
  link.click();
  URL.revokeObjectURL(link.href);
}

function preload() {
  const urls = ['assets/web/bg-landing.jpg', 'assets/web/couple-hands.webp'];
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
document.querySelector('#next').addEventListener('click', () => scenes[1].scrollIntoView());
document.querySelector('#calendar').addEventListener('click', downloadCalendar);
document.querySelector('#replay').addEventListener('click', () => scrollTo({ top: 0 }));
addEventListener('scroll', () => page.classList.toggle('scrolled', scrollY > innerHeight * 0.15), { passive: true });

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

Promise.all([preload(), document.fonts ? document.fonts.ready : null]).then(() => {
  gate.disabled = false;
  // ?at=2 skips the envelope and jumps to that scene, for checking it.
  const at = new URLSearchParams(location.search).get('at');
  if (at !== null) {
    gate.hidden = true;
    enter();
    scenes[Number(at)].scrollIntoView({ behavior: 'instant' });
  }
});
