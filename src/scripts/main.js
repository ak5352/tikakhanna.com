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
