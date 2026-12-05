const gate = document.querySelector('#gate');
const opening = document.querySelector('#opening');
const page = document.querySelector('#page');
const music = document.querySelector('#music');
const sound = document.querySelector('#sound');
const scenes = [...document.querySelectorAll('.scene')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const languageButton = document.querySelector('#language');
const translations = [
  ['.hero .label', 'വിവാഹ ക്ഷണം'],
  ['.hero h1', 'ഹംസ'], ['.hero .script:not(h1)', 'ദിൽന ഫാത്തിമ'],
  ['.hero-date', 'തിങ്കൾ · 28 ഡിസംബർ 2026'],
  ['.hint em', 'താഴേക്ക്'],
  ['.verse .quote', '“നിങ്ങളെ നാം ഇണകളായി സൃഷ്ടിച്ചു.”'],
  ['.verse .label', 'സൂറത്തു നബഅ് · 78:8'],
  ['.invite .label', 'പരമകാരുണികനും കരുണാനിധിയുമായ<br>അല്ലാഹുവിന്റെ നാമത്തിൽ'],
  ['.invite .lead', 'അല്ലാഹുവിന്റെ അനുഗ്രഹത്താലും<br>കുടുംബങ്ങളുടെ ആശംസകളോടെയും<br>വിവാഹത്തിലേക്ക് സ്നേഹപൂർവം ക്ഷണിക്കുന്നു'],
  ['.invite .name:nth-of-type(4)', 'ഹംസ'],
  ['.invite .body.small:nth-of-type(5)', 'അബ്ദുൽ റഷീദ് &amp; റസിയ ദമ്പതികളുടെ മകൻ<br>കുളുക്കല്ലൂർ, പട്ടാമ്പി, പാലക്കാട്'],
  ['.invite .name:nth-of-type(7)', 'ദിൽന ഫാത്തിമ'],
  ['.invite .body.small:nth-of-type(8)', 'അമീർ &amp; ഫൗസിയ ദമ്പതികളുടെ മകൾ<br>തെക്കേകാവുമ്മൽ'],
  ['.when .label', 'തീയതി'], ['.date-side:first-child', 'തിങ്കൾ'], ['.date-side:last-child', 'ഡിസംബർ'],
  ['.time', 'രാവിലെ 11:30'], ['.when .label:nth-of-type(5)', 'സ്ഥലം'],
  ['.venue', 'ഗാലക്സി ഓഡിറ്റോറിയം'], ['.when .body', 'ചെമ്മൻകുഴി, വെള്ളപ്പുഴ'],
  ['.thanks-top .label', 'സ്നേഹത്തോടെ'], ['.thanks-top .script', 'നന്ദി'],
  ['.thanks-mid .body', 'നിങ്ങളുടെ സാന്നിധ്യവും പ്രാർത്ഥനയും<br>ഞങ്ങൾക്ക് അനുഗ്രഹമാണ്.'],
  ['.thanks-mid .name', 'ഹംസ &amp;<br>ദിൽന ഫാത്തിമ'], ['.thanks-mid .label', 'കുടുംബാംഗങ്ങളും'],
  ['.back', 'മുകളിലേക്ക്'], ['.gate-hint', 'ക്ഷണം തുറക്കാൻ തൊടൂ']
].map(([selector, ml]) => { const node = document.querySelector(selector); return node && {node, en: node.innerHTML, ml}; }).filter(Boolean);
let language = 'en';
languageButton.addEventListener('click', () => {
  language = language === 'en' ? 'ml' : 'en';
  document.documentElement.lang = language;
  document.body.classList.toggle('malayalam', language === 'ml');
  translations.forEach(({node, en, ml}) => { node.innerHTML = language === 'ml' ? ml : en; });
  languageButton.textContent = language === 'en' ? 'മലയാളം' : 'English';
  languageButton.setAttribute('aria-label', language === 'en' ? 'Switch language to Malayalam' : 'Switch language to English');
  document.querySelector('.btn.ghost').lastChild.textContent = language === 'ml' ? ' വഴി കാണാം' : ' Open in Maps';
  document.querySelector('#calendar').lastChild.textContent = language === 'ml' ? ' കലണ്ടറിൽ ചേർക്കുക' : ' Add to calendar';
});

// The video is left just before its last frames, while the light inside the envelope is at its fullest.
const OPENING_LEAVE_AT = 2.25;
const PETAL_COUNT = 6;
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
    const flower = i % 2 ? 'assets/web/falling-blossom-blush.png' : 'assets/web/falling-blossom.png';
    petal.style.cssText = `--img:url('${flower}');--x:${rand(8, 88)}%;--s:${rand(2.8, 4.1)}cqh;--t:${rand(17, 25)}s;--d:${-rand(0, 25)}s;--drift:${rand(-9, 9)}cqw;--spin:${rand(-180, 180)}deg`;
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
    'UID:dilna-hamza-2026-12-28@wedding',
    'DTSTAMP:20261201T000000Z',
    'DTSTART:20261228T060000Z',
    'DTEND:20261228T093000Z',
    'SUMMARY:Hamza & Dilna Fathima - Wedding',
    'LOCATION:Galaxy Auditorium\\, Chemman Kuzhi\\, Vellappuzha',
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
