// Sidebar toggle
const sidebar = document.querySelector('.sidebar');
const menuToggle = document.querySelector('.menu-toggle');
const overlay = document.querySelector('.sidebar-overlay');

function openSidebar() {
  sidebar.classList.add('open');
  menuToggle.classList.add('open');
  overlay.style.display = 'block';
  requestAnimationFrame(() => overlay.classList.add('visible'));
}

function closeSidebar() {
  sidebar.classList.remove('open');
  menuToggle.classList.remove('open');
  overlay.classList.remove('visible');
  setTimeout(() => { overlay.style.display = 'none'; }, 300);
}

menuToggle.addEventListener('click', () => {
  sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
});

overlay.addEventListener('click', closeSidebar);

// Close sidebar on nav link click (mobile)
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      closeSidebar();
    }
  });
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

function updateActiveNav() {
  const scrollPos = window.scrollY + 100;
  // A short last section can't scroll up to the top of the window
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atBottom
    ? sections[sections.length - 1]
    : [...sections].findLast(section => scrollPos >= section.offsetTop);
  if (!current) return;
  navLinks.forEach(link => {
    link.classList.toggle('active', link.hash === '#' + current.id);
  });
}

// Scroll-triggered animations using IntersectionObserver
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
});

// Observe all fade-in elements and timeline items
document.querySelectorAll('.fade-in, .timeline-item').forEach(el => {
  observer.observe(el);
});

// Update nav on scroll
window.addEventListener('scroll', updateActiveNav);
updateActiveNav();

// Typing animation for roles
(function() {
  const el = document.querySelector('.role-text');
  if (!el) return;
  const article = document.querySelector('.role-article');
  const roles = JSON.parse(el.dataset.roles);
  el.textContent = '';

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;
  const typeSpeed = 80;
  const deleteSpeed = 40;
  const pauseAfterType = 2000;
  const pauseAfterDelete = 400;

  function tick() {
    const current = roles[roleIndex];

    if (!deleting) {
      article.textContent = /^[aeiou]/i.test(current) ? 'an' : 'a';
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
      if (charIndex === current.length) {
        setTimeout(() => { deleting = true; tick(); }, pauseAfterType);
        return;
      }
      setTimeout(tick, typeSpeed);
    } else {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, pauseAfterDelete);
        return;
      }
      setTimeout(tick, deleteSpeed);
    }
  }

  // Start after the fadeInUp animation completes
  setTimeout(tick, 1400);
})();

// Parallax. data-scroll is the share of the scroll that a layer moves by, data-mouse its shift in px with the
// mouse at the edge of the window, and data-repeat the height of a tiled layer, which wraps around. data-drift is a
// share of the distance to a line at 70% of the window's height, for layers further down the page.
(function() {
  const layers = [...document.querySelectorAll('[data-scroll], [data-mouse], [data-drift]')].map(el => ({
    el,
    scroll: Number(el.dataset.scroll ?? 0),
    mouse: Number(el.dataset.mouse ?? 0),
    repeat: Number(el.dataset.repeat ?? Infinity),
    drift: Number(el.dataset.drift ?? 0)
  }));
  if (!layers.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let target = 0;
  let mouse = 0;
  let frame = 0;

  function draw() {
    frame = 0;
    const scrollY = reduced.matches ? 0 : window.scrollY;
    if (reduced.matches) target = 0;
    mouse += (target - mouse) * 0.08;
    if (Math.abs(target - mouse) < 0.002) mouse = target;
    // translate and not transform, which the CSS animations use
    // Read before the writes below, to lay the page out once per frame
    const distances = layers.map(({ el, drift }) => drift && !reduced.matches
      ? el.parentElement.getBoundingClientRect().top - window.innerHeight * 0.7
      : 0);
    layers.forEach(({ el, scroll, mouse: shift, repeat, drift }, i) => {
      const y = ((scrollY * scroll) % repeat) + Math.max(-50, Math.min(50, distances[i] * drift));
      el.style.translate = `${(mouse * shift).toFixed(1)}px ${y.toFixed(1)}px`;
    });
    if (mouse !== target) schedule();
  }

  function schedule() {
    frame ||= requestAnimationFrame(draw);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    target = (event.clientX / window.innerWidth) * 2 - 1;
    schedule();
  });
  reduced.addEventListener('change', schedule);
  schedule();
})();

// The cat and the cauldrons say a random line when clicked, and a different one than the time before
const stillMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cat = document.querySelector('.cat');
const cauldrons = document.querySelectorAll('.cauldron');

function onClick(speaker, move) {
  const speech = speaker.querySelector('.speech');
  const says = JSON.parse(speaker.dataset.says);
  let timer;

  speaker.querySelector('button').addEventListener('click', () => {
    const others = says.filter(line => line !== speech.textContent);
    speech.textContent = others[Math.floor(Math.random() * others.length)] ?? says[0];
    speech.classList.add('visible');
    clearTimeout(timer);
    timer = setTimeout(() => speech.classList.remove('visible'), 2600);
    if (!stillMotion.matches) move();
  });
}

// Swings the pot, with its bubbles at five times their speed
function shake(cauldron) {
  const pot = cauldron.querySelector('svg');
  const bubbles = [...pot.querySelectorAll('.bubble')].flatMap(bubble => bubble.getAnimations());
  pot.getAnimations().forEach(animation => animation.cancel());
  bubbles.forEach(animation => animation.updatePlaybackRate(5));
  const swing = [0, -9, 8, -8, 7, -5, 4, -2, 0];
  pot.animate(
    swing.map(degrees => ({ transform: `translateX(${degrees / 2}px) rotate(${degrees}deg)` })),
    { duration: 700, easing: 'ease-in-out' }
  ).onfinish = () => bubbles.forEach(animation => animation.updatePlaybackRate(1));
}

cauldrons.forEach(cauldron => onClick(cauldron, () => shake(cauldron)));

if (cat) {
  onClick(cat, () => {
    cauldrons.forEach(shake);
    cat.querySelector('svg').animate(
      [{ transform: 'none' }, { transform: 'translateY(-12px) scale(0.96, 1.05)' }, { transform: 'scale(1.05, 0.94)' }, { transform: 'none' }],
      { duration: 380, easing: 'ease-out' }
    );
  });
}

// Image viewer. A picture opens at the size that fits the window, and a click on it toggles the size of the file.
const viewer = document.querySelector('.viewer');

if (viewer) {
  const stage = viewer.querySelector('.viewer-stage');
  const image = stage.appendChild(new Image());

  function updateCursor() {
    image.classList.toggle('can-grow', image.style.getPropertyValue('--w') > image.offsetWidth * 1.1);
  }

  document.querySelectorAll('.zoom').forEach(link => {
    link.addEventListener('click', event => {
      // Cmd, Ctrl and Shift open the file in a new tab or window
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const thumbnail = link.querySelector('img');
      image.classList.remove('full');
      image.style.setProperty('--w', link.dataset.width);
      image.style.setProperty('--h', link.dataset.height);
      // Shown until the file has loaded
      image.style.backgroundImage = `url("${thumbnail.currentSrc}")`;
      image.src = link.href;
      image.alt = thumbnail.alt;
      viewer.showModal();
      updateCursor();
    });
  });

  image.addEventListener('click', event => {
    if (!image.matches('.full, .can-grow')) return viewer.close();
    const box = image.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    if (image.classList.toggle('full')) {
      stage.scrollTo(x * image.offsetWidth - stage.clientWidth / 2, y * image.offsetHeight - stage.clientHeight / 2);
    } else {
      updateCursor();
    }
  });

  stage.addEventListener('click', event => {
    if (event.target === stage) viewer.close();
  });
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  window.addEventListener('resize', updateCursor);
}
