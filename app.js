/* =====================================================================
   Χριστουγεννιάτικη κάρτα σε φάκελο (απλό HTML/CSS/JS + GSAP).
   Ο φάκελος/άνοιγμα είναι από την κάρτα «Τριαντάφυλλο & Κρίνος»,
   οι ευχές από την πρώτη χριστουγεννιάτικη κάρτα.

   👉 Τα κείμενα αλλάζουν ΜΟΝΟ στο CONFIG εδώ πάνω.
   ===================================================================== */

const CONFIG = {
  greeting: ['Καλά', 'Χριστούγεννα!'],
  salutation: 'Στους ανθρώπους που χαίρομαι που έχω στη ζωή μου,',
  paragraphs: [
    'Αυτά τα Χριστούγεννα θέλω να σας πω ένα ευχαριστώ που συχνά μένει ανείπωτο. Για μια κουβέντα που μου έκανε καλό, για ένα γέλιο που μου άλλαξε τη μέρα, για τις φορές που με ρωτήσατε πώς είμαι και περιμένατε στ’ αλήθεια να ακούσετε την απάντηση. Μερικά από αυτά μπορεί να τα έχετε ξεχάσει. Εγώ τα θυμάμαι ακόμα.',
    'Για τη νέα χρονιά, σας εύχομαι υγεία, λίγη περισσότερη ηρεμία και ανθρώπους με τους οποίους μπορείτε να είστε ο εαυτός σας, ακόμα και στις δύσκολες μέρες. Κι όταν κάποιος σας κάνει καλό, να του το λέτε. Μπορεί να είναι η πρώτη φορά που μαθαίνει πόσο πολύ σήμαινε για εσάς κάτι που έκανε τόσο απλά.',
  ],
  closing: 'Καλά Χριστούγεννα και καλή χρονιά, με όλη μου την αγάπη.',
  signature: 'Your Name',
};

/* ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const music = $('#music');

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

/* ---------------- μεγέθη (κάρτα + φάκελος) ---------------- */
const S = {};
const ENV_R = 1504 / 986;          // αναλογία ύψους/πλάτους του φακέλου (img/closed.webp)
function sizes() {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  S.vw = vw; S.vh = vh;
  S.cw = Math.min(vw * 0.9, 440);
  S.fh = Math.min(S.cw * 1.5, vh * 0.86);
  S.top = Math.max(10, (vh - S.fh) / 2);
  S.ew = Math.min(vw * 0.7, (vh * 0.6) / ENV_R, 400);
  S.eh = S.ew * ENV_R;
  const r = document.documentElement.style;
  r.setProperty('--cw', S.cw + 'px'); r.setProperty('--fh', S.fh + 'px'); r.setProperty('--top', S.top + 'px');
  r.setProperty('--ew', S.ew + 'px'); r.setProperty('--eh', S.eh + 'px');
}

/* ---------------- κείμενα: κάθε λέξη σε δικό της span ---------------- */
function words(el, text) {
  el.textContent = '';
  text.split(/\s+/).forEach((w, i, a) => {
    const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s);
    if (i < a.length - 1) el.appendChild(document.createTextNode(' '));
  });
}
function applyTexts() {
  $('.greet').innerHTML = CONFIG.greeting.map(l => `<span></span>`).join('');
  $$('.greet span').forEach((s, i) => (s.textContent = CONFIG.greeting[i]));
  $('.sal').textContent = CONFIG.salutation;
  const letter = $('#s-letter');
  CONFIG.paragraphs.forEach(p => { const el = document.createElement('p'); el.className = 'wl'; words(el, p); letter.appendChild(el); });
  words($('.close'), CONFIG.closing);
  $('.sig').textContent = CONFIG.signature;
}
/* ---------------- ΣΕΙΡΑ: λέξη-λέξη, η μία μετά την άλλη ----------------
   Ένα ρολόι (rAF) προχωρά μόνο όταν η σελίδα φαίνεται. Κάθε βήμα περιμένει το προηγούμενο,
   και αν η επόμενη λέξη είναι κάτω από την οθόνη, περιμένει μέχρι ο επισκέπτης να κυλήσει. */
const STEPS = [];
function buildSteps() {
  const wordStep = w => ({ el: w, wait: 0.15 + (/[.!;]$/.test(w.textContent) ? 0.45 : /[,·]$/.test(w.textContent) ? 0.2 : 0), run: () => w.classList.add('on') });
  $$('#s-letter .wl').forEach((p, i, a) => {
    $$('.w', p).forEach(w => STEPS.push(wordStep(w)));
    STEPS[STEPS.length - 1].wait += 0.6;                       // παύση ανάμεσα στις παραγράφους
  });
  STEPS.push({ el: $('.toast'), wait: 2.6, run: () => $('.toast').classList.add('in') });
  STEPS.push({ el: $('.close'), wait: 0, run: () => $('#s-close').classList.add('in') });
  $$('.close .w').forEach(w => STEPS.push(wordStep(w)));
  STEPS.push({ el: $('.sigwrap'), wait: 4.2, run: () => $('.sigwrap').classList.add('on') });
  STEPS.push({ el: $('.replay'), wait: 0, run: () => $('.peek').classList.add('in') });
}
let seqOn = false, seqI = 0, seqWait = 0, seqLast = 0;
function startSequence() { seqOn = true; seqLast = performance.now(); requestAnimationFrame(seqTick); }
function seqTick(now) {
  const dt = Math.min(0.1, (now - seqLast) / 1000); seqLast = now;
  if (!document.hidden && !document.body.classList.contains('paused')) {
    seqWait -= dt;
    if (seqWait <= 0 && seqI < STEPS.length) {
      const st = STEPS[seqI], r = st.el.getBoundingClientRect();
      if (r.top < innerHeight * 0.9) { st.run(); seqWait = st.wait; seqI++; }   // αλλιώς περιμένει την κύλιση
    }
  }
  if (seqI < STEPS.length) requestAnimationFrame(seqTick);
}

/* ---------------- χιόνι ---------------- */
function snow() {
  if (RM) return;
  const n = S.vw < 700 ? 10 : 18;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div'), front = i % 4 === 0;
    p.className = 'flake' + (front ? ' front' : '');
    p.style.cssText = `--x:${rnd(-4, 100)}vw;--s:${rnd(12, 26)}px;--d:${rnd(16, 28)}s;--dl:${rnd(-28, 0)}s;--r:${rnd(5, 10)}s;--sw:${rnd(-12, 12)}vw;--o:${front ? rnd(.35, .55) : rnd(.5, .85)}`;
    p.innerHTML = '<img src="img/snowflake.webp" alt="">';
    $('#snow').appendChild(p);
  }
}

/* ---------------- μουσική ---------------- */
let pausedByHide = false;
function startMusic() {
  music.currentTime = 0; music.volume = 0;
  music.play().then(() => gsap.to(music, { volume: 0.85, duration: 2.5 })).catch(() => {});
}
// όταν ο επισκέπτης φεύγει από τη σελίδα: σταματούν μουσική, κινήσεις και λέξεις· συνεχίζουν όταν γυρίσει
function onHide() {
  document.body.classList.add('paused'); gsap.globalTimeline.pause();
  if (!music.paused && !music.ended) { music.pause(); pausedByHide = true; }
}
function onShow() {
  document.body.classList.remove('paused'); gsap.globalTimeline.resume(); seqLast = performance.now();
  if (pausedByHide) { pausedByHide = false; music.play().catch(() => {}); }
}
document.addEventListener('visibilitychange', () => (document.hidden ? onHide() : onShow()));
window.addEventListener('pagehide', onHide);
window.addEventListener('pageshow', () => { if (!document.hidden) onShow(); });

/* ---------------- INTRO ---------------- */
let idle, opened = false;
function placeCardInEnvelope() {
  const s0 = (0.84 * S.ew) / S.cw;
  gsap.set('#icard', { y: 0.04 * S.eh, scale: s0, transformOrigin: '50% 50%' });
}
function preload(srcs) {
  return Promise.all(srcs.map(src => new Promise(res => {
    const im = new Image(); im.onload = im.onerror = () => (im.decode ? im.decode().catch(() => {}).then(res) : res()); im.src = src;
  })));
}
async function intro() {
  placeCardInEnvelope();
  gsap.set('#stage', { opacity: 0 });
  gsap.set('#hint', { opacity: 0 });
  await Promise.race([preload(['img/closed.webp', 'img/envelope.webp', 'img/seal.webp', 'img/lining.webp', 'img/bottomflap.webp',
    'img/paper-ivory.webp', 'img/paper-burgundy.webp', 'img/santa-recline.webp']), new Promise(r => setTimeout(r, 6000))]);
  gsap.to('#stage', { opacity: 1, duration: 1.4, ease: 'power2.out' });
  gsap.to('#hint', { opacity: 1, duration: 1, delay: 1.2 });
  gsap.fromTo('.shine', { backgroundPosition: '160% 0' }, { backgroundPosition: '-60% 0', duration: 1.6, delay: 1, ease: 'power1.inOut' });
  idle = gsap.to('#stage', { y: -6, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  $('#seal').addEventListener('click', open);
  $('#stage').addEventListener('click', open);
}
function open() {
  if (opened) return; opened = true;
  startMusic();
  idle && idle.kill();
  gsap.to('#stage', { y: 0, duration: 0.5 });
  const E = S.eh, vh = S.vh;
  const flap = (sel, prop, to, at, dur) => {
    tl.to(sel, { [prop]: to, duration: dur, ease: 'power2.inOut' }, at)
      .to(`${sel} .face`, { '--sh': 0.32, duration: dur / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at)
      .set(sel, { zIndex: 3 }, at + dur / 2);
  };
  const tl = gsap.timeline({ onComplete: handoff });
  const D = -0.75;
  gsap.killTweensOf('#hint');
  gsap.set('#hint', { opacity: 0, visibility: 'hidden' });
  // 1. λάμψη φωτός· ο κλειστός φάκελος και η σφραγίδα αλλάζουν όσο τα καλύπτει το φως
  tl
    .fromTo('.flash', { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 0)
    .set(['.closed', '#seal'], { opacity: 0 }, 0.42)
    .to('.flash', { opacity: 0, scale: 1.35, duration: 1.2, ease: 'power2.inOut' }, 0.5)
    .to('.glow', { opacity: 1, duration: 1.4 }, 0.5);
  // 2. ανοίγουν τα φύλλα: πάνω, αριστερό, δεξί, κάτω
  flap('.flap.top', 'rotationX', 180, 1.25 + D, 1.35);
  tl.set('.whole', { opacity: 0 }, 2.25 + D);
  flap('.flap.left', 'rotationY', -180, 2.25 + D, 1.15);
  flap('.flap.right', 'rotationY', 180, 2.6 + D, 1.15);
  flap('.flap.bottom', 'rotationX', -180, 2.95 + D, 1.15);
  // 3–4. η κάρτα ανεβαίνει, ο φάκελος κατεβαίνει και φεύγει
  tl.to('#icard', { y: 0, scale: 0.965, duration: 2.9, ease: 'power2.inOut' }, 3.55 + D)
    .to('.envp', { y: vh / 2 + 1.3 * E, duration: 3.0, ease: 'power1.inOut' }, 3.6 + D)
    .to('.glow', { opacity: 0, duration: 1.2 }, 4.8 + D)
    // 5. αργό κινηματογραφικό zoom
    .to('#icard', { scale: 1, duration: 1.7, ease: 'sine.inOut' }, 6.45 + D);
  if (RM) tl.timeScale(2.5);
}

/* ---------------- η κάρτα γίνεται η κύρια σελίδα ---------------- */
function handoff() {
  const main = $('#main'), card = $('#card');
  main.classList.add('show'); main.removeAttribute('aria-hidden');
  document.body.classList.add('on-main');
  $('#intro').style.display = 'none';
  $('.ui').classList.add('show');
  gsap.fromTo('.front > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.22, ease: 'power2.out' });
  gsap.fromTo('.front .santa', { x: -40, rotation: -8 }, { x: 0, rotation: 0, duration: 1.8, ease: 'back.out(1.4)' });
  // Η κάρτα παίρνει ΑΜΕΣΩΣ όλο της το μήκος (καμία αλλαγή ύψους = κανένα τρέμουλο στο κινητό)·
  // μια ελαφριά «μάσκα» (clip-path) την ξεδιπλώνει προς τα κάτω, και η κύλιση ξεκλειδώνει αμέσως.
  const cut = Math.max(0, card.offsetHeight - S.fh), side = '-80px';
  const done = () => { card.style.transition = ''; card.style.clipPath = ''; card.style.webkitClipPath = ''; };
  card.style.clipPath = card.style.webkitClipPath = `inset(${side} ${side} ${cut}px ${side})`;
  card.getBoundingClientRect();                                     // εφαρμόζει την αρχική μάσκα
  requestAnimationFrame(() => {
    card.style.transition = 'clip-path 1.4s cubic-bezier(.4,0,.2,1) .9s, -webkit-clip-path 1.4s cubic-bezier(.4,0,.2,1) .9s';
    card.style.clipPath = card.style.webkitClipPath = `inset(${side} ${side} ${side} ${side})`;
  });
  card.addEventListener('transitionend', done, { once: true });
  ['touchstart', 'wheel'].forEach(ev => addEventListener(ev, done, { once: true, passive: true }));   // αν κυλήσει νωρίς, η μάσκα φεύγει
  document.body.classList.remove('lock');
  requestAnimationFrame(startSequence);
}

/* ---------------- εκκίνηση ---------------- */
function init() {
  sizes();
  applyTexts();
  buildSteps();
  snow();
  intro();
  $('[data-go]').addEventListener('click', e => {
    if (document.body.classList.contains('lock')) return;
    $('#' + e.currentTarget.dataset.go).scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('.replay').addEventListener('click', () => { window.scrollTo(0, 0); location.reload(); });
  $('#mute').addEventListener('click', () => { music.muted = !music.muted; $('#mute').textContent = music.muted ? '×' : '♪'; });
  let lastW = S.vw;
  addEventListener('resize', () => {
    const w = document.documentElement.clientWidth;
    if (!opened) { sizes(); placeCardInEnvelope(); lastW = w; return; }
    if (Math.abs(w - lastW) > 40 && !document.body.classList.contains('lock')) { sizes(); lastW = w; }
  });
}
init();
