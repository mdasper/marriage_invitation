const opening = document.getElementById('opening');
const seal = document.getElementById('seal');
const site = document.getElementById('site');
const audio = document.getElementById('audio');
const musicBtn = document.getElementById('musicBtn');
const scrollProgress = document.getElementById('scrollProgress');
const heroImg = document.getElementById('heroImg');
const keepsakeTray = document.getElementById('keepsakeTray');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Live Countdown to 24 December 2026, 10:00 AM IST
const target = new Date('2026-12-24T10:00:00+05:30').getTime();
let lastSec = null;

function tick() {
  const diff = Math.max(0, target - Date.now());
  const d = String(Math.floor(diff / 86400000)).padStart(2, '0');
  const h = String(Math.floor(diff / 3600000) % 24).padStart(2, '0');
  const m = String(Math.floor(diff / 60000) % 60).padStart(2, '0');
  const s = String(Math.floor(diff / 1000) % 60).padStart(2, '0');

  document.getElementById('d').textContent = d;
  document.getElementById('h').textContent = h;
  document.getElementById('m').textContent = m;
  const secEl = document.getElementById('s');
  secEl.textContent = s;

  if (lastSec !== null && lastSec !== s && !prefersReducedMotion) {
    secEl.classList.remove('tick-pop');
    void secEl.offsetWidth;
    secEl.classList.add('tick-pop');
  }
  lastSec = s;
}
tick();
setInterval(tick, 1000);

// 2. Scroll Progress Hairline & Subtle Hero Parallax
let scrollRaf = false;
function onScroll() {
  if (scrollRaf) return;
  scrollRaf = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
    scrollProgress.style.width = pct + '%';

    if (heroImg && !prefersReducedMotion && y < window.innerHeight * 1.2) {
      heroImg.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(${(1 + y * 0.00012).toFixed(4)})`;
    }
    scrollRaf = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });

// 3. Ambient Floating Gold Particles
function initParticles(canvasId, count) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || prefersReducedMotion) return null;

  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let rafId = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const dots = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.8 + Math.random() * 1.9,
    vy: 0.15 + Math.random() * 0.35,
    vx: (Math.random() - 0.5) * 0.25,
    alpha: 0.2 + Math.random() * 0.55,
  }));

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.y -= d.vy;
      d.x += d.vx;
      if (d.y < -6) {
        d.y = h + 6;
        d.x = Math.random() * w;
      }
      if (d.x < -6) d.x = w + 6;
      if (d.x > w + 6) d.x = -6;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(246, 225, 173, ${d.alpha})`;
      ctx.fill();
    }
    rafId = requestAnimationFrame(frame);
  }
  frame();

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}

const stopOpeningParticles = initParticles('openingParticles', 28);
initParticles('heroParticles', 32);

// 4. Royal Gate Opening & Short One-Time Audio
document.documentElement.classList.add('opening-locked');
document.body.classList.add('opening-locked');

function setMusicPlayingState(playing, ended = false) {
  musicBtn.classList.toggle('playing', playing);
  const label = musicBtn.querySelector('.music-label');
  if (playing) {
    label.textContent = 'PLAYING';
  } else {
    label.textContent = ended ? 'REPLAY' : 'PAUSED';
  }
}

function startMusic() {
  audio.currentTime = 0;
  audio.play().then(() => setMusicPlayingState(true)).catch(() => setMusicPlayingState(false));
}

audio.addEventListener('ended', () => {
  setMusicPlayingState(false, true);
});

seal.addEventListener('click', () => {
  if (opening.classList.contains('open')) return;
  opening.classList.add('open');

  setTimeout(() => {
    site.classList.add('show');
    musicBtn.style.display = 'inline-flex';
    document.documentElement.classList.remove('opening-locked');
    document.body.classList.remove('opening-locked');
    startMusic();
  }, 240);

  setTimeout(() => {
    if (stopOpeningParticles) stopOpeningParticles();
    opening.classList.add('done');
    opening.remove();
  }, 1750);
});

musicBtn.addEventListener('click', () => {
  if (audio.paused) {
    if (audio.ended || audio.currentTime >= audio.duration - 0.1) {
      audio.currentTime = 0;
    }
    audio.play().then(() => setMusicPlayingState(true)).catch(() => setMusicPlayingState(false));
  } else {
    audio.pause();
    setMusicPlayingState(false);
  }
});

// 5. Scroll-Triggered Choreographed Reveals
const panels = [...document.querySelectorAll('.panel')];
const panelIo = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible', 'revealed');
      panelIo.unobserve(e.target);
    }
  }),
  { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
);
panels.forEach((p) => panelIo.observe(p));

const revealItems = [...document.querySelectorAll('[data-reveal]')];
const itemIo = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const delay = Number(e.target.dataset.delay || 0);
    if (delay > 0 && !prefersReducedMotion) {
      e.target.style.transitionDelay = delay + 'ms';
    }
    e.target.classList.add('is-in');
    itemIo.unobserve(e.target);
  }),
  { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
);
revealItems.forEach((el) => itemIo.observe(el));

// 6. 3-Medallion Royal Keepsake Scratch Reveal
(() => {
  const medallions = [...document.querySelectorAll('.medallion')];
  const trayStatus = document.getElementById('trayStatus');
  const trayBanner = document.getElementById('trayBanner');
  const burst = document.getElementById('heartBurst');
  const instruction = document.getElementById('scratchInstruction');
  const quickBtn = document.getElementById('quickRevealBtn');
  if (!medallions.length || !burst) return;

  const symbols = ['✦', '♥', '✧', '♥'];
  let unveiledCount = 0;

  function fireBurst(count = 44) {
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'burst-heart';
      h.textContent = symbols[i % symbols.length];
      h.style.color = i % 2 === 0 ? '#f6e1ad' : '#d4af63';
      const angle = (Math.PI * 2 * i / count) + (Math.random() - 0.5) * 0.2;
      const distance = 75 + Math.random() * 155;
      h.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
      h.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
      h.style.setProperty('--rot', ((Math.random() * 70) - 35) + 'deg');
      h.style.fontSize = (13 + Math.random() * 14) + 'px';
      burst.appendChild(h);
      h.addEventListener('animationend', () => h.remove(), { once: true });
    }
  }

  function updateProgress() {
    if (trayStatus) {
      trayStatus.textContent = unveiledCount === medallions.length
        ? 'ALL 3 SEALS UNVEILED — SAVE THE DATE'
        : `${unveiledCount} OF 3 SEALS UNVEILED`;
    }
    if (unveiledCount === medallions.length) {
      trayBanner?.classList.add('show');
      if (quickBtn) quickBtn.classList.add('hidden');
      if (instruction) instruction.textContent = '24 December 2026 · 10:00 AM – 12:00 PM';
      fireBurst(48);
    }
  }

  const revealFns = [];

  medallions.forEach((med, idx) => {
    const canvas = med.querySelector('.medallion-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let revealed = false;
    let cleared = 0;

    function paintCoin() {
      const r = med.getBoundingClientRect();
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = r.width / 2;
      const cy = r.height / 2;
      const rad = Math.min(cx, cy);

      const g = ctx.createRadialGradient(cx * 0.72, cy * 0.68, rad * 0.1, cx, cy, rad);
      g.addColorStop(0, '#fff2c6');
      g.addColorStop(0.45, '#d4af63');
      g.addColorStop(0.85, '#a87d35');
      g.addColorStop(1, '#7a561e');

      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 248, 224, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad - 8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#4a3010';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 18px Georgia, serif';
      ctx.fillText('✦', cx, cy - 8);
      ctx.font = '600 9px Cinzel, Georgia, serif';
      ctx.fillText(['DATE', 'MONTH', 'TIME'][idx] || 'SEAL', cx, cy + 12);
      ctx.globalCompositeOperation = 'source-over';
    }

    function revealCoin() {
      if (revealed) return;
      revealed = true;
      unveiledCount++;
      med.classList.add('unveiled');
      canvas.style.transition = 'opacity 0.45s ease';
      canvas.style.opacity = '0';
      setTimeout(() => { canvas.style.display = 'none'; }, 460);
      updateProgress();
    }

    function scratch(e) {
      if (!drawing || revealed) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      cleared++;
      if (cleared > 8) revealCoin();
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (revealed) return;
      drawing = true;
      canvas.setPointerCapture?.(e.pointerId);
      scratch(e);
    });
    canvas.addEventListener('pointermove', scratch);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) =>
      canvas.addEventListener(n, () => { drawing = false; })
    );
    window.addEventListener('resize', () => { if (!revealed) paintCoin(); });
    paintCoin();
    revealFns.push(revealCoin);
  });

  if (quickBtn) {
    quickBtn.addEventListener('click', () => {
      revealFns.forEach((fn, i) => setTimeout(fn, i * 160));
    });
  }
})();

// 7. Download .ICS Calendar Event
document.getElementById('downloadIcsBtn')?.addEventListener('click', () => {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kanmani Masala & Dall Mill//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    'UID:hanifa-fathima-nikah-20261224@wedding',
    'DTSTAMP:20261201T000000Z',
    'DTSTART:20261224T043000Z',
    'DTEND:20261224T063000Z',
    'SUMMARY:Nikah Ceremony - H. Mohamed Hanifa & P. Parish Fathima',
    'DESCRIPTION:Kanmani Masala & Dall Mill cordially invites you to the Nikah ceremony of H. Mohamed Hanifa (S/o Mr. M. Hakkim) and P. Parish Fathima (D/o Mr. AP. Ismail).',
    'LOCATION:Velu Mahal, Ramalakshmi Nagar, NH 44, Chennamanayakkanpatti, Settinaickenpatti, Tamil Nadu 624004',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Hanifa-Fathima-Nikah-2026.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// 8. Share on WhatsApp
document.getElementById('shareWaBtn')?.addEventListener('click', () => {
  const shareUrl = window.location.href.startsWith('http') ? `\n\nInvitation Link: ${window.location.href}` : '';
  const text =
    `Bismillah-ir-Rahman-ir-Rahim\n` +
    `*Kanmani Masala & Dall Mill* cordially invites you to the Nikah Ceremony of\n\n` +
    `*H. Mohamed Hanifa* (S/o Mr. M. Hakkim)\n&\n*P. Parish Fathima* (D/o Mr. AP. Ismail)\n\n` +
    `Date: Thursday, 24 December 2026\n` +
    `Time: 10:00 AM - 12:00 PM\n` +
    `Venue: Velu Mahal, Ramalakshmi Nagar, NH 44, Chennamanayakkanpatti, Settinaickenpatti, Tamil Nadu 624004` +
    shareUrl;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
});

// 9. Moment Gallery Lightbox
(() => {
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCap = document.getElementById('lightboxCaption');
  const lbClose = document.getElementById('lightboxClose');
  if (!lightbox || !lbImg || !lbCap) return;

  function openLightbox(card) {
    const img = card.querySelector('img');
    const cap = card.querySelector('figcaption');
    if (!img) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.moment-card').forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });
})();
