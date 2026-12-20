document.documentElement.classList.add('js');

const typingElement = document.getElementById('typing-text');
if (typingElement && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const phrases = ['Machine Learning Engineer', 'Python Developer', 'Data Science Engineer'];
  let phraseIndex = 0;
  let characterIndex = 0;
  let deleting = false;

  function type() {
    const phrase = phrases[phraseIndex];
    typingElement.textContent = deleting
      ? phrase.substring(0, characterIndex - 1)
      : phrase.substring(0, characterIndex + 1);
    characterIndex += deleting ? -1 : 1;

    if (!deleting && characterIndex === phrase.length) {
      deleting = true;
      window.setTimeout(type, 1800);
      return;
    }
    if (deleting && characterIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
    }
    window.setTimeout(type, deleting ? 55 : 90);
  }

  type();
}

window.addEventListener('scroll', () => {
  const scrollBar = document.getElementById('scroll-bar');
  if (scrollBar) {
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    scrollBar.style.width = `${scrollRange > 0 ? (window.scrollY / scrollRange) * 100 : 0}%`;
  }
  document.getElementById('site-header')?.classList.toggle('scrolled', window.scrollY > 24);
}, { passive: true });

const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion) {
  const canvas = document.createElement('canvas');
  canvas.className = 'ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const context = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];

  function resizeAmbientCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(width < 600 ? 26 : 52, Math.floor(width / (width < 600 ? 18 : 26)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      radius: Math.random() * 1.25 + 0.65,
      color: Math.random() > 0.72 ? '157, 145, 199' : '88, 203, 209'
    }));
  }

  function drawAmbient() {
    context.clearRect(0, 0, width, height);
    particles.forEach((particle, index) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;

      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(${particle.color}, 0.62)`;
      context.shadowColor = `rgba(${particle.color}, 0.7)`;
      context.shadowBlur = particle.radius > 1.4 ? 8 : 4;
      context.fill();
      context.shadowBlur = 0;

      for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex++) {
        const next = particles[nextIndex];
        const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
        if (distance < 135) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(next.x, next.y);
          const color = particle.color === next.color ? particle.color : '120, 166, 190';
          context.strokeStyle = `rgba(${color}, ${0.16 * (1 - distance / 135)})`;
          context.lineWidth = 0.7;
          context.stroke();
        }
      }
    });
    window.requestAnimationFrame(drawAmbient);
  }

  resizeAmbientCanvas();
  window.addEventListener('resize', resizeAmbientCanvas, { passive: true });
  drawAmbient();

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (finePointer.matches) {
    document.querySelectorAll('.project-card, .skill-group').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 2.5}deg) rotateY(${x * 2.5}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  const heroInner = document.querySelector('.hero-inner');
  if (heroInner && finePointer.matches) {
    window.addEventListener('pointermove', event => {
      const x = (event.clientX / window.innerWidth - 0.5) * 8;
      const y = (event.clientY / window.innerHeight - 0.5) * 8;
      heroInner.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }, { passive: true });
  }
}

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
  const clearPointerGlow = () => {
    document.body.style.removeProperty('--pointer-x');
    document.body.style.removeProperty('--pointer-y');
  };

  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    document.body.style.setProperty('--pointer-x', `${event.clientX}px`);
    document.body.style.setProperty('--pointer-y', `${event.clientY}px`);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', clearPointerGlow);
}

if (reducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach(element => element.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(element => {
    const siblings = [...element.parentElement.children].filter(sibling =>
      sibling.matches('.reveal, .reveal-left, .reveal-right')
    );
    const siblingIndex = siblings.indexOf(element);
    element.style.setProperty('--reveal-delay', `${Math.min(siblingIndex, 4) * 80}ms`);
    revealObserver.observe(element);
  });
}

const siteNav = document.querySelector('.site-nav');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
const mobileNavQuery = window.matchMedia('(max-width: 900px)');

function setNavOpen(isOpen, restoreFocus = false) {
  if (!navToggle || !navLinks) return;
  const shouldOpen = isOpen && mobileNavQuery.matches;
  navLinks.classList.toggle('open', shouldOpen);
  navLinks.inert = mobileNavQuery.matches && !shouldOpen;
  navLinks.setAttribute('aria-hidden', String(mobileNavQuery.matches && !shouldOpen));
  navToggle.setAttribute('aria-expanded', String(shouldOpen));
  navToggle.setAttribute('aria-label', shouldOpen ? 'Close navigation menu' : 'Open navigation menu');
  const icon = navToggle.querySelector('i');
  if (icon) icon.className = shouldOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  if (restoreFocus && !shouldOpen) navToggle.focus();
}

if (siteNav && navToggle && navLinks) {
  setNavOpen(false);
  navToggle.addEventListener('click', () => setNavOpen(!navLinks.classList.contains('open')));
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setNavOpen(false));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navLinks.classList.contains('open')) {
      setNavOpen(false, true);
    }
  });
  const handleNavBreakpointChange = () => setNavOpen(false);
  if (typeof mobileNavQuery.addEventListener === 'function') {
    mobileNavQuery.addEventListener('change', handleNavBreakpointChange);
  } else {
    mobileNavQuery.addListener(handleNavBreakpointChange);
  }

  const sectionLinks = navLinks.querySelectorAll('a[href^="#"]');
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(link => {
          link.toggleAttribute('aria-current', link.hash === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));
  }
}

const copyrightYear = document.getElementById('copyright-year');
if (copyrightYear) copyrightYear.textContent = new Date().getFullYear();

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const requiredFields = [
    [contactForm.querySelector('[name="name"]'), 'Please enter your name.'],
    [contactForm.querySelector('[name="message"]'), 'Please enter a message.']
  ].filter(([field]) => field);

  requiredFields.forEach(([field]) => {
    field.addEventListener('input', () => field.setCustomValidity(''));
  });

  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const subjectInput = String(formData.get('subject') || '').trim();
    const subject = (subjectInput || `Portfolio contact from ${name}`).replace(/[\r\n]+/g, ' ');
    const message = String(formData.get('message') || '').trim();

    requiredFields.forEach(([field, validationMessage]) => {
      field.setCustomValidity(field.value.trim() ? '' : validationMessage);
    });
    if (!contactForm.reportValidity()) return;

    const body = [`Name: ${name}`, `Email: ${email}`, '', message].join('\n');
    const mailto = `mailto:devendrakumbhare005@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const successMessage = document.getElementById('form-success');
    if (successMessage) {
      successMessage.textContent = 'Opening your email app with this message addressed to Devendra.';
      successMessage.style.display = 'block';
    }
    window.location.href = mailto;
  });
}
