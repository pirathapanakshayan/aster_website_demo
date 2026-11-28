/* ==========================================================================
   Aster — AI Startup Landing Page Template
   Motion: GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13.
   Every library is optional: if a CDN fails, the page still works and all
   content stays visible. prefers-reduced-motion turns the motion off.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGsap && !reduce;

  $$('.year').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------------------------------------------------------------
     1. Smooth scroll (Lenis) + anchor links
     --------------------------------------------------------------- */
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  const scrollToEl = (el) => {
    if (lenis) lenis.scrollTo(el, { offset: -88, duration: 1.3, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      scrollToEl(target);
      if (id === '#main') target.focus({ preventScroll: true });
      if (id === '#cta') setTimeout(() => $('#email')?.focus({ preventScroll: true }), 1100);
    })
  );

  /* ---------------------------------------------------------------
     2. Nav: glass after 40px, hides on scroll down, progress bar
     --------------------------------------------------------------- */
  const nav = $('.nav');
  const bar = $('.progress');
  const menu = $('#mobile-menu');
  const menuBtn = $('.menu-btn');
  let lastY = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('solid', y > 40);
    if (Math.abs(y - lastY) > 4) {
      const menuOpen = menu && !menu.classList.contains('hidden');
      nav.classList.toggle('hide', !menuOpen && y > lastY && y > 320);
      lastY = y;
    }
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  nav.addEventListener('focusin', () => nav.classList.remove('hide'));

  /* Mobile menu */
  function closeMenu() {
    if (!menu || menu.classList.contains('hidden')) return;
    menu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    $('.menu-open', menuBtn).classList.remove('hidden');
    $('.menu-close', menuBtn).classList.add('hidden');
  }
  menuBtn?.addEventListener('click', () => {
    if (!menu.classList.contains('hidden')) return closeMenu();
    menu.classList.remove('hidden');
    nav.classList.add('solid');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    $('.menu-open', menuBtn).classList.add('hidden');
    $('.menu-close', menuBtn).classList.remove('hidden');
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------------------------------------------------------------
     3. Aurora — soft light drawn on a low-res canvas.
        Colours come from the CSS tokens, so rebranding just works.
     --------------------------------------------------------------- */
  const canvas = $('.aurora');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const token = (name) =>
      getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim().split(/\s+/).map(Number);
    const A = token('accent');
    const G = token('glow');
    const blobs = [
      { c: A, a: 0.55, x: 0.32, y: 0.34, r: 0.42, sx: 0.13, sy: 0.17, p: 0 },
      { c: G, a: 0.34, x: 0.70, y: 0.28, r: 0.34, sx: 0.11, sy: 0.14, p: 2 },
      { c: A, a: 0.32, x: 0.60, y: 0.62, r: 0.44, sx: 0.09, sy: 0.12, p: 4 },
      { c: G, a: 0.20, x: 0.22, y: 0.66, r: 0.30, sx: 0.15, sy: 0.10, p: 1 },
    ];
    const SCALE = 0.35; // drawn small, scaled up by the browser = naturally soft
    let w = 1, h = 1, mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0, running = false;
    const t0 = performance.now();

    const size = () => {
      const r = canvas.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width * SCALE));
      h = canvas.height = Math.max(1, Math.round(r.height * SCALE));
    };
    const draw = (t) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      mx += (tmx - mx) * 0.04;
      my += (tmy - my) * 0.04;
      const field = Math.min(h, 1000 * SCALE); // keep the light behind the headline
      const span = Math.max(w, 640 * SCALE);
      for (const b of blobs) {
        const x = (b.x + Math.sin(t * b.sx + b.p) * 0.08 + mx * 0.05) * w;
        const y = (b.y + Math.cos(t * b.sy + b.p) * 0.07 + my * 0.04) * field;
        const r = b.r * span * (1 + Math.sin(t * 0.2 + b.p) * 0.06);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${b.a})`);
        g.addColorStop(1, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    };
    const loop = (now) => { draw((now - t0) / 1000); raf = requestAnimationFrame(loop); };
    const start = () => { if (running || reduce) return; running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    size();
    draw(0);
    addEventListener('resize', () => { size(); draw((performance.now() - t0) / 1000); }, { passive: true });
    if (finePointer && !reduce) {
      addEventListener('pointermove', (e) => {
        tmx = (e.clientX / innerWidth - 0.5) * 2;
        tmy = (e.clientY / innerHeight - 0.5) * 2;
      }, { passive: true });
    }
    let heroVisible = true;
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; heroVisible ? start() : stop(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : heroVisible && start()));
  }

  /* ---------------------------------------------------------------
     4. Signature: the interactive agent run in the hero
     --------------------------------------------------------------- */
  const TASKS = {
    webinar: {
      prompt: "Follow up with everyone from Tuesday's webinar and update the CRM.",
      steps: [
        ['Found ', '38 attendees', ' in the webinar export'],
        ['Matched ', '31 contacts', ' in your CRM, added 7 new'],
        ['Drafted ', '38 personal follow-ups', ' in your tone'],
      ],
      saved: '2 h 40 min saved', ready: 'ready to send',
      done: 'Sent 38 follow-ups and updated the CRM',
      draft: { to: 'Priya N.', count: '1 of 38', subject: "Thanks for joining Tuesday's webinar",
        body: "Hi Priya — you asked a great question about approval rules. Here's the recording and the 3-minute setup guide we promised." },
    },
    invoices: {
      prompt: 'Chase every invoice that is more than 30 days overdue.',
      steps: [
        ['Found ', '6 overdue invoices', ' worth $14,820'],
        ['Checked ', 'payment history', ' for each client'],
        ['Drafted ', '6 polite reminders', ' with the invoice attached'],
      ],
      saved: '1 h 15 min saved', ready: 'ready to send',
      done: 'Sent 6 reminders — Aster follows up again in 7 days',
      draft: { to: 'Quarry Ltd.', count: '1 of 6', subject: 'Friendly reminder: invoice #4471',
        body: "Hi Daniel — a quick nudge on invoice #4471 ($2,400), now 34 days past due. The PDF is attached; just reply if anything's holding it up." },
    },
    monday: {
      prompt: 'Prep my Monday: agenda, notes and anything I missed on Friday.',
      steps: [
        ['Read ', '23 unread threads', ' from Friday'],
        ['Moved ', '2 clashing meetings', ' and blocked focus time'],
        ['Wrote ', 'your Monday brief', ' with 4 priorities'],
      ],
      saved: '55 min saved', ready: 'brief ready',
      done: 'Brief saved and calendar updated',
      draft: { to: 'You', count: 'Monday brief', subject: 'Your Monday, sorted',
        body: '4 priorities, 2 meetings moved to Tuesday and a 2-hour focus block from 9:00. Three threads from Friday need a reply from you.' },
    },
  };
  const customTask = (text) => ({
    prompt: text,
    steps: [
      ['Planned ', '3 steps', ' from your request'],
      ['Pulled context from ', 'email, docs and CRM', ''],
      ['Prepared ', 'a draft for every action', ''],
    ],
    saved: '≈ 1 h saved', ready: 'ready to review',
    done: 'Approved — Aster is on it',
    draft: { to: 'You', count: 'Plan', subject: text.length > 60 ? `${text.slice(0, 57)}…` : text,
      body: 'Aster split this into 3 steps, gathered what it needed from your connected tools and prepared every action for your review.' },
  });

  const run = $('.run');
  if (run) {
    const promptEl = $('.prompt', run);
    const stepsEl = $('.steps', run);
    const statusEl = $('.run-status', run);
    const idEl = $('.run-id', run);
    const result = $('.result', run);
    const savedEl = $('.saved', run);
    const readyEl = $('.ready', run);
    const approveBtn = $('.approve', run);
    const reviewBtn = $('.review', run);
    const draft = $('#draft');
    const askForm = $('.ask');
    const input = $('#task');
    const chips = $$('.chip');

    const CHECK = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';
    let token = 0;
    let runNo = 2418;
    let current = TASKS.webinar;

    const icon = (state) => {
      const s = document.createElement('span');
      if (state === 'run') s.className = 'step-icon spin';
      else if (state === 'done') { s.className = 'step-icon bg-glow/15 text-glow'; s.innerHTML = CHECK; }
      else { s.className = 'step-icon border border-accent/60'; s.innerHTML = '<span class="h-1.5 w-1.5 rounded-full bg-accent"></span>'; }
      return s;
    };
    const stepText = ([a, b, c]) => {
      const span = document.createElement('span');
      span.append(a);
      if (b) { const strong = document.createElement('b'); strong.className = 'font-medium text-ink'; strong.textContent = b; span.append(strong); }
      if (c) span.append(c);
      return span;
    };
    const addStep = (parts, state) => {
      const li = document.createElement('li');
      li.className = 'step step-new flex items-start gap-3';
      const txt = stepText(parts);
      if (state === 'run') txt.classList.add('shimmer');
      li.append(icon(state), txt);
      stepsEl.append(li);
      return li;
    };
    const finishStep = (li) => {
      li.firstElementChild.replaceWith(icon('done'));
      li.lastElementChild.classList.remove('shimmer');
    };
    const showResult = (show) => {
      result.style.transition = 'opacity .5s ease, transform .6s cubic-bezier(.2,.8,.2,1)';
      result.style.opacity = show ? '1' : '0';
      result.style.transform = show ? 'none' : 'translateY(8px)';
      result.style.visibility = show ? 'visible' : 'hidden';
    };
    const setDraft = (d) => {
      $('.d-to', draft).textContent = d.to;
      $('.d-count', draft).textContent = d.count;
      $('.d-subject', draft).textContent = d.subject;
      $('.d-body', draft).textContent = d.body;
    };
    const toggleDraft = (open) => {
      draft.classList.toggle('hidden', !open);
      reviewBtn.setAttribute('aria-expanded', String(open));
      reviewBtn.textContent = open ? 'Hide draft' : 'Review';
    };

    async function play(task) {
      const my = ++token;
      const alive = () => my === token;
      current = task;
      idEl.textContent = `#${++runNo}`;
      statusEl.textContent = 'Thinking…';
      statusEl.classList.add('shimmer');
      stepsEl.textContent = '';
      showResult(false);
      toggleDraft(false);
      setDraft(task.draft);
      approveBtn.disabled = false;
      approveBtn.textContent = 'Approve all';

      // Type the prompt
      promptEl.textContent = '';
      if (reduce) {
        promptEl.textContent = task.prompt;
      } else {
        const txt = document.createTextNode('');
        const caret = document.createElement('span');
        caret.className = 'caret';
        caret.setAttribute('aria-hidden', 'true');
        promptEl.append(txt, caret);
        const speed = task.prompt.length > 80 ? 11 : 19;
        for (let i = 1; i <= task.prompt.length; i++) {
          if (!alive()) return;
          txt.data = task.prompt.slice(0, i);
          await wait(speed);
        }
        await wait(380);
        caret.remove();
      }
      if (!alive()) return;

      // Stream the steps
      statusEl.textContent = 'Working';
      for (const parts of task.steps) {
        if (reduce) { addStep(parts, 'done'); continue; }
        const li = addStep(parts, 'run');
        await wait(820 + Math.random() * 380);
        if (!alive()) return;
        finishStep(li);
        await wait(160);
      }
      addStep(['Waiting for your approval'], 'wait');
      statusEl.textContent = 'Needs your approval';
      statusEl.classList.remove('shimmer');
      savedEl.textContent = task.saved;
      readyEl.textContent = `— ${task.ready}`;
      showResult(true);
    }

    chips.forEach((chip) =>
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        input.value = '';
        play(TASKS[chip.dataset.task]);
      })
    );
    askForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
      input.blur(); // closes the phone keyboard so the run is visible
      play(customTask(text));
    });
    $('.replay', run).addEventListener('click', () => play(current));
    reviewBtn.addEventListener('click', () => toggleDraft(draft.classList.contains('hidden')));
    approveBtn.addEventListener('click', () => {
      const last = stepsEl.lastElementChild;
      if (!last) return;
      finishStep(last);
      last.lastElementChild.textContent = current.done;
      statusEl.textContent = 'Done';
      readyEl.textContent = '— nothing else needs you';
      approveBtn.disabled = true;
      approveBtn.textContent = 'Approved';
      toggleDraft(false);
    });

    // Autoplay once, the first time the card is on screen
    if (!reduce) {
      const ready = wait(animate ? 650 : 0);
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        ready.then(() => { if (token === 0) play(TASKS.webinar); });
      }, { threshold: 0.3 });
      io.observe(run);
    }
  }

  /* ---------------------------------------------------------------
     5. Pricing toggle, email form
     --------------------------------------------------------------- */
  const billing = $('.billing');
  billing?.addEventListener('click', () => {
    const yearly = billing.getAttribute('aria-checked') !== 'true';
    billing.setAttribute('aria-checked', String(yearly));
    $('.billing-note').textContent = yearly ? 'Billed yearly — you save 20%.' : 'Billed monthly.';
    $$('.price').forEach((p) => {
      const to = Number(yearly ? p.dataset.yearly : p.dataset.monthly);
      if (!animate) { p.textContent = to; return; }
      const o = { v: Number(p.textContent) || 0 };
      gsap.to(o, { v: to, duration: 0.6, ease: 'power2.out', onUpdate: () => (p.textContent = Math.round(o.v)) });
    });
  });

  // Demo only — connect this form to your email tool (Mailchimp, ConvertKit, Formspree…).
  const signup = $('.signup');
  const formStatus = $('.form-status');
  signup?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#email');
    const value = email.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    email.setAttribute('aria-invalid', String(!ok));
    formStatus.style.color = ok ? 'rgb(var(--glow))' : '#FCA5A5';
    formStatus.textContent = ok
      ? `You're in. We sent a sign-in link to ${value}.`
      : value
        ? 'That email looks incomplete. Try something like you@company.com.'
        : 'Enter your work email to start free.';
    if (ok) signup.reset();
    else email.focus();
  });

  /* ---------------------------------------------------------------
     6. Pointer effects: card spotlight + magnetic buttons
     --------------------------------------------------------------- */
  if (finePointer) {
    $$('.spot').forEach((card) =>
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      })
    );
  }
  if (animate && finePointer) {
    $$('.magnetic').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------------------------------------------------------------
     7. Scroll motion (GSAP)
     --------------------------------------------------------------- */
  if (!animate) return;

  // Split a heading into word spans for the blur-in. Styled inner spans
  // (like the serif accent) move as one unit so their gradient stays intact.
  const splitWords = (el) => {
    Array.from(el.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = part;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') {
        n.classList.add('w');
      }
    });
    return $$('.w', el);
  };
  const blurIn = { opacity: 0, y: 16, filter: 'blur(12px)', ease: 'expo.out', clearProps: 'opacity,transform,filter' };

  // Hero intro — the one orchestrated moment
  const heroTitle = $('.hero-title');
  const [badge, sub] = $$('.hero .h-in');
  if (heroTitle) {
    gsap.timeline()
      .from('.aurora', { opacity: 0, duration: 2.4, ease: 'power2.out' }, 0)
      .from(badge, { y: 14, opacity: 0, duration: 1, ease: 'expo.out' }, 0.05)
      .from(splitWords(heroTitle), { ...blurIn, duration: 1.3, stagger: 0.07 }, 0.15)
      .from(sub, { y: 16, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.55)
      .from('.hero-media', { y: 48, opacity: 0, duration: 1.5, ease: 'expo.out' }, 0.7);
  }

  // Aurora dims as you leave the hero
  gsap.to('.aurora', {
    opacity: 0.25, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  // Section headings: word-by-word blur-in
  $$('.blur-in').forEach((h) => {
    if (h === heroTitle) return;
    gsap.from(splitWords(h), {
      ...blurIn, duration: 1.15, stagger: 0.05,
      scrollTrigger: { trigger: h, start: 'top 86%', once: true },
    });
  });

  // Cards and copy: quiet rise
  gsap.set('.reveal', { opacity: 0, y: 28 });
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'expo.out', overwrite: true, clearProps: 'transform' }),
  });

  // How it works: the line draws as you scroll
  gsap.fromTo('.rail', { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.steps-list', start: 'top 70%', end: 'bottom 55%', scrub: true },
  });

  // Stats count up once
  $$('.count').forEach((el) => {
    const to = Number(el.dataset.to);
    const o = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v)) }),
    });
  });

  // Footer wordmark fills with the aurora gradient
  gsap.fromTo('.wordmark', { '--fill': '0%' }, {
    '--fill': '100%', ease: 'none',
    scrollTrigger: { trigger: '.wordmark-wrap', start: 'top bottom', end: 'bottom bottom+=40', scrub: true },
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
