const body = document.body;
const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress span');
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');

if (menuToggle && mobileNav) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    mobileNav.hidden = !open;
  });

  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', '打开导航');
    });
  });
}

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

let ticking = false;
function updateScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateScroll);
    ticking = true;
  }
}, { passive: true });
updateScroll();

const echoTabs = [...document.querySelectorAll('.echo-tab')];
const echoImage = document.querySelector('#echo-image');
const echoPanel = document.querySelector('#echo-panel');
const echoCaption = document.querySelector('#echo-caption');

function selectEchoTab(tab, focus = false) {
  if (!echoImage || !echoPanel || !echoCaption) return;
  echoTabs.forEach(item => {
    const active = item === tab;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
  });
  echoImage.style.opacity = '0';
  const nextImage = new Image();
  nextImage.src = tab.dataset.image;
  nextImage.onload = () => {
    echoImage.src = nextImage.src;
    echoImage.alt = tab.dataset.alt;
    echoImage.style.opacity = '1';
  };
  echoPanel.setAttribute('aria-labelledby', tab.id);
  echoCaption.textContent = `${tab.querySelector('.tab-number').textContent} — ${tab.querySelector('strong').textContent}`;
  if (focus) tab.focus();
}

echoTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectEchoTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % echoTabs.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + echoTabs.length) % echoTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = echoTabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectEchoTab(echoTabs[next], true);
    }
  });
});

const directorThumbs = [...document.querySelectorAll('.director-thumb')];
const directorImage = document.querySelector('#director-image');
const directorFile = document.querySelector('#director-file');
const directorCurrent = document.querySelector('#director-current');
const directorPrev = document.querySelector('#director-prev');
const directorNext = document.querySelector('#director-next');
let directorIndex = 0;

function selectDirector(index) {
  if (!directorThumbs.length || !directorImage || !directorFile || !directorCurrent) return;
  directorIndex = (index + directorThumbs.length) % directorThumbs.length;
  const thumb = directorThumbs[directorIndex];
  directorImage.style.opacity = '0';
  const nextImage = new Image();
  nextImage.src = thumb.dataset.image;
  nextImage.onload = () => {
    directorImage.src = nextImage.src;
    directorImage.alt = `导演台${thumb.dataset.label}界面`;
    directorImage.style.opacity = '1';
  };
  directorThumbs.forEach((item, i) => {
    const active = i === directorIndex;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
  });
  directorFile.textContent = `导演台 / ${thumb.dataset.label}`;
  directorCurrent.textContent = String(directorIndex + 1).padStart(2, '0');
}

directorThumbs.forEach((thumb, index) => {
  thumb.addEventListener('click', () => selectDirector(index));
  thumb.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index + 1;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = directorThumbs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectDirector(next);
      directorThumbs[(next + directorThumbs.length) % directorThumbs.length].focus();
    }
  });
});

if (directorPrev) directorPrev.addEventListener('click', () => selectDirector(directorIndex - 1));
if (directorNext) directorNext.addEventListener('click', () => selectDirector(directorIndex + 1));

const modal = document.querySelector('#video-modal');
const video = document.querySelector('#preview-video');
const videoTitle = document.querySelector('#video-title');
const videoTrigger = document.querySelectorAll('[data-video]');
let lastFocused;

function openVideo(trigger) {
  if (!modal || !video || !videoTitle) return;
  lastFocused = trigger;
  videoTitle.textContent = trigger.dataset.title;
  video.src = trigger.dataset.video;
  modal.hidden = false;
  body.classList.add('modal-open');
  modal.querySelector('[data-close-modal]')?.focus();
  video.play().catch(() => {});
}

function closeVideo() {
  if (!modal || !video) return;
  video.pause();
  video.removeAttribute('src');
  video.load();
  modal.hidden = true;
  body.classList.remove('modal-open');
  if (lastFocused) lastFocused.focus();
}

if (modal && video) {
  videoTrigger.forEach(trigger => trigger.addEventListener('click', () => openVideo(trigger)));
  modal.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', closeVideo));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.hidden) closeVideo();
    if (event.key === 'Tab' && !modal.hidden) {
      const focusable = [...modal.querySelectorAll('button, video')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

const navSections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.desktop-nav a')].filter(link => link.getAttribute('href')?.startsWith('#'));
if (navLinks.length && navSections.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.style.color = active ? 'var(--orange)' : '';
        });
      }
    });
  }, { rootMargin: '-25% 0px -60% 0px' });
  navSections.forEach(section => sectionObserver.observe(section));
}
