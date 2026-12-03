const entrance = document.querySelector('#entrance');
const invitation = document.querySelector('#invitation');
const stage = document.querySelector('.stage');
const next = document.querySelector('#next-intro');
const panels = ['show-bismillah', 'show-ayah', 'show-couple'];
let step = 0;
let timer;
function showStep(index) {
  clearTimeout(timer);
  step = index;
  stage.classList.remove(...panels);
  stage.classList.add(panels[index]);
  next.innerHTML = index === 2 ? 'Explore the invitation <span aria-hidden="true">↓</span>' : 'Continue <span aria-hidden="true">↓</span>';
  if (index < 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(() => showStep(index + 1), index === 0 ? 5000 : 11000);
}
document.querySelector('#open').addEventListener('click', () => {
  entrance.classList.add('opening');
  document.body.classList.remove('sealed');
  invitation.inert = false;
  showStep(0);
  setTimeout(() => { entrance.hidden = true; next.focus({ preventScroll: true }); }, 1400);
});
next.addEventListener('click', () => {
  if (step < 2) showStep(step + 1);
  else document.querySelector('#names').scrollIntoView({ behavior: 'smooth' });
});
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  reveals.forEach(element => observer.observe(element));
} else reveals.forEach(element => element.classList.add('visible'));
