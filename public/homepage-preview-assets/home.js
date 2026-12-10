const root = document.documentElement;
const themeToggle = document.querySelector('[data-theme-toggle]');
const themeColor = document.querySelector('meta[name="theme-color"]');
const motionToggle = document.querySelector('[data-motion-toggle]');
const heroStage = document.querySelector('.hero-stage');
const heroVideo = heroStage.querySelector('video');
const videos = [...document.querySelectorAll('video')];
const faces = [...document.querySelectorAll('.reveal > *')];
const reveal = document.querySelector('.reveal');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const visibleVideos = new Set();
let motionOverride = null;
let revealFrame = 0;

function applyTheme(theme, save = false) {
  const light = theme === 'light';
  const nextTheme = light ? 'dark' : 'light';
  root.dataset.theme = theme;
  themeToggle.querySelector('.theme-icon').textContent = light ? '☾' : '☀';
  themeToggle.querySelector('.theme-name').textContent = light ? 'Dark' : 'Light';
  themeToggle.setAttribute('aria-label', 'Switch to ' + nextTheme + ' theme');
  themeColor.content = light ? '#f8f7f2' : '#090909';
  if (save) {
    try { localStorage.setItem('scanme-preview-theme', theme); } catch {}
  }
}

function syncVideo(video) {
  if ((motionOverride ?? !reducedMotion.matches) && !document.hidden && visibleVideos.has(video)) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}

function syncMotion() {
  const enabled = motionOverride ?? !reducedMotion.matches;
  const label = enabled ? 'Pause animations' : 'Play animations';
  motionToggle.toggleAttribute('data-paused', !enabled);
  motionToggle.setAttribute('aria-label', label);
  motionToggle.title = label;
  videos.forEach(syncVideo);
}

function updateReveal() {
  revealFrame = 0;
  const { top, height } = reveal.getBoundingClientRect();
  const progress = (innerHeight * .89 - top) / (height * .6 + innerHeight * .26);
  faces.forEach((part, index) => {
    const weight = Math.max(0, Math.min(1, progress * 2 - index * .25));
    part.style.setProperty('--reveal-opacity', .73 + .27 * weight);
  });
}

function scheduleReveal() {
  if (!revealFrame) revealFrame = requestAnimationFrame(updateReveal);
}

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) visibleVideos.add(target);
    else visibleVideos.delete(target);
    syncVideo(target);
  }
}, { threshold: .3 });

applyTheme(root.dataset.theme);
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true));
heroVideo.addEventListener('playing', () => heroStage.setAttribute('data-playing', ''));
heroVideo.addEventListener('pause', () => heroStage.removeAttribute('data-playing'));
motionToggle.hidden = false;
motionToggle.addEventListener('click', () => {
  motionOverride = !(motionOverride ?? !reducedMotion.matches);
  syncMotion();
});
reducedMotion.addEventListener('change', () => {
  motionOverride = null;
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
videos.forEach((video) => observer.observe(video));
syncMotion();
scheduleReveal();
addEventListener('scroll', scheduleReveal, { passive: true });
addEventListener('resize', scheduleReveal);
