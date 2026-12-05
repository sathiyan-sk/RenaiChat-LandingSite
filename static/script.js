/* RenAI ChatBot - site scripts (moved out of final.html) */

/* Chat widget settings. Keep this first: widget.js reads it when it loads. */
// SECURITY: widgetKey is the only credential needed for authentication
// Backend resolves the application from the widget key - appId is for reference only


/* Page behaviour. Runs once the page markup is ready. */
document.addEventListener('DOMContentLoaded', function () {

  (function () {
    /* Mobile nav: toggle hamburger and aria-expanded for the overlay menu. */
    function initMobileNav() {
      const menuBtn = document.querySelector('.menu-toggle');
      const menu = document.getElementById('mobile-menu');
      if (!menuBtn || !menu) return;
      menuBtn.addEventListener('click', () => {
        const open = menu.hasAttribute('hidden');
        menu.toggleAttribute('hidden', !open);
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    /* Moving text bars (top, middle, model list): pause/resume button; hover also pauses (CSS). */
    function initMarqueePause() {
      document.querySelectorAll('.marquee-section, .Blue-bar1, .Blue-bar').forEach((bar) => {
        const pause = bar.querySelector('.marquee-pause');
        if (!pause) return;
        pause.addEventListener('click', () => {
          const on = bar.classList.toggle('paused');
          pause.textContent = on ? '▶' : 'Ⅱ';
          pause.setAttribute('aria-label', on ? 'Resume moving text' : 'Pause moving text');
        });
      });
    }

    /* Reveal: fade-in for [data-reveal] and .reveal as they enter the viewport. */
    function initRevealOnScroll() {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const nodes = document.querySelectorAll('[data-reveal], .reveal');
      const io = (!reduce && 'IntersectionObserver' in window)
        ? new IntersectionObserver((entries) => {
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add('in');
                io.unobserve(e.target);
              }
            });
          }, { threshold: 0.12 })
        : null;
      nodes.forEach((el, i) => {
        el.style.transitionDelay = (i % 5) * 0.07 + 's';
        io ? io.observe(el) : el.classList.add('in');
      });
    }

    /* Billing: monthly vs annual (20% off) for Starter/Growth prices. */
    function initBillingToggle() {
      document.querySelectorAll('[data-billing]').forEach((button) => {
        button.addEventListener('click', () => {
          const billing = button.dataset.billing;
          document.querySelectorAll('[data-billing]').forEach((btn) => btn.setAttribute('aria-pressed', String(btn === button)));
          document.querySelectorAll('[data-price]').forEach((price) => {
            const base = Number(price.dataset.price);
            const annual = billing === 'annual';
            price.textContent = annual ? (base * 0.8).toFixed(0) : String(base);
            const note = price.closest('.price-card').querySelector('.billing-note');
            if (note && note.dataset.monthlyNote) {
              note.textContent = annual
                ? '' + (base * 0.8 * 12).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' billed annually'
                : note.dataset.monthlyNote;
            }
          });
        });
      });
    }

    /* Pipeline tabs: swap Connect / Understand / Answer copy in Knowledge Studio. */
    function initPipelineTabs() {
      const steps = [
        { label: '1 GIVE YOUR KNOWLEDGE A HOME', title: 'Everything you know.\nFinally, connected.', description: 'Bring together your documents, help articles, and website content. RenAI preserves their structure to build a knowledge base that makes sense.', note: 'Headings, relationships, and context stay intact.', nodes: ['Your documents', 'Smart chunking', 'Knowledge base'] },
        { label: '2 FIND THE MEANING, NOT JUST THE MATCH', title: 'The right context.\nNot just similar words.', description: 'Keyword search finds precise terms. Semantic search understands intent.', note: 'Keyword precision and semantic meaning work together.', nodes: ['Your question', 'Hybrid retrieval', 'Reranked context'] },
        { label: '3 AN ANSWER YOU CAN TRACE', title: 'One clear answer.\nAnd the source to back it.', description: 'Relevant context guides the model. Sources let customers explore the original.', note: 'Every answer links back to the source it came from.', nodes: ['Relevant context', 'Your AI model', 'Cited answer'] }
      ];
      const tabs = document.querySelectorAll('.pipeline-tab');
      const AUTO_MS = 3000;           /* 1 Connect -> 2 Understand -> 3 Answer -> back to 1, every 3 seconds */
      let current = 0;
      let timer = null;

      function goTo(index) {
        current = index;
        tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === index)));
        const step = steps[index];
        const label = document.getElementById('pipeline-step-label');
        const title = document.getElementById('pipeline-heading');
        const desc = document.getElementById('pipeline-description');
        if (label) label.textContent = step.label;
        if (title) {
          title.replaceChildren();
          step.title.split('\n').forEach((line, i) => { if (i) title.append(document.createElement('br')); title.append(document.createTextNode(line)); });
        }
        if (desc) desc.textContent = step.description;
        const note = document.getElementById('pipeline-note');
        if (note && step.note) note.textContent = step.note;
        document.querySelectorAll('.diagram-label').forEach((el, i) => { el.textContent = step.nodes[i]; });
      }

      function restartTimer() {
        clearInterval(timer);
        timer = setInterval(() => goTo((current + 1) % steps.length), window.matchMedia('(max-width: 650px)').matches ? 4000 : AUTO_MS);
      }

      /* A manual click still works; it shows that step and restarts the countdown. */
      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => { goTo(index); restartTimer(); });
      });

      // Mobile swipe navigation; native vertical scrolling stays available.
      const swipePanel = document.getElementById('pipeline-content');
      let swipeStart = null;
      if (swipePanel) {
        swipePanel.addEventListener('touchstart', (event) => {
          if (!window.matchMedia('(max-width: 650px)').matches || event.touches.length !== 1) return;
          swipeStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }, { passive: true });
        swipePanel.addEventListener('touchend', (event) => {
          if (!swipeStart) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - swipeStart.x;
          const dy = touch.clientY - swipeStart.y;
          swipeStart = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            goTo((current + (dx < 0 ? 1 : steps.length - 1)) % steps.length);
            restartTimer();
          }
        }, { passive: true });
        swipePanel.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });
      }

      /* Keep the panel the same size on every step: measure the tallest of the 3 steps once
         (and again on resize / font load) and reserve that height, so nothing jumps when the step changes. */
      function lockSize() {
        const content = document.getElementById('pipeline-content');
        if (!content) return;
        const keep = current;
        content.style.minHeight = '';
        let tallest = 0;
        steps.forEach((_, i) => { goTo(i); tallest = Math.max(tallest, content.offsetHeight); });
        goTo(keep);
        content.style.minHeight = tallest + 'px';
      }
      lockSize();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(lockSize);
      let lockTimer;
      window.addEventListener('resize', () => { clearTimeout(lockTimer); lockTimer = setTimeout(() => { lockSize(); restartTimer(); }, 150); });

      restartTimer();
    }

    /* Studio chat: local scripted answers for returns / plans / onboarding. */
    function initStudioChat() {
      const knowledge = {
        returns: 'You can return unused products within 30 days of delivery, in original packaging.',
        plans: 'You can request an upgrade whenever you’re ready. Your knowledge base stays in place.',
        onboarding: 'Start with a workspace, add a knowledge source, then test a few common questions.',
        purchase: 'Select the plan and press the Explore button, fill in the details and send the request. Our team will contact you soon.'
      };
      const log = document.getElementById('chat-log');
      const form = document.getElementById('chat-form');
      const input = document.getElementById('chat-input');
      const reset = document.getElementById('chat-reset');
      if (!log || !form || !input) return;
      function add(text, user) {
        const el = document.createElement('div');
        el.className = 'chat-message' + (user ? ' user' : '');
        el.textContent = text;
        log.append(el);
        log.scrollTop = log.scrollHeight;
      }
      function welcome() { log.replaceChildren(); add('Hi there! I’m RenAI Chatbot . Start Your Business Conversation !'); }
      function ask(q) {
        if (!q.trim()) return;
        add(q, true);
        const key = /purchase|buy/i.test(q) ? 'purchase' : /return|refund/i.test(q) ? 'returns' : /plan|bill|upgrad/i.test(q) ? 'plans' : /start|setup|onboard/i.test(q) ? 'onboarding' : null;
        setTimeout(() => add(key ? knowledge[key] : 'I don’t have that in this sample knowledge base. Try returns, plans, getting started, or how to purchase.'), 400);
      }
      welcome();
      form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });
      document.querySelectorAll('.sample-prompt').forEach((b) => b.addEventListener('click', () => ask(b.dataset.question)));
      if (reset) reset.addEventListener('click', welcome);
    }

    /* Copy snippet: clipboard for the illustrative SDK example. */
    function initCopySnippet() {
      const copyBtn = document.querySelector('.copy-code');
      const code = document.getElementById('integration-code');
      if (!copyBtn || !code) return;
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          const span = copyBtn.querySelector('span');
          if (span) { span.textContent = 'Copied'; setTimeout(() => { span.textContent = 'Copy'; }, 1400); }
        } catch (err) {}
      });
    }

    /* Integration tabs: switch web vs mobile preview labels. */
    function initIntegrationTabs() {
      document.querySelectorAll('.integration-tabs button').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.integration-tabs button').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });
    }

    initMobileNav();
    initMarqueePause();
    initRevealOnScroll();
    initBillingToggle();
    initPipelineTabs();
    initStudioChat();
    initCopySnippet();
    initIntegrationTabs();
  })();

  /* Purchase ChatBot CTA sheet: opens only from [data-purchase] buttons, sends name, contact number and
     description to Web3Forms (emailed to you), then closes and leaves the visitor exactly where they clicked. */
  (function () {
    const sheet = document.getElementById('leadSheet');
    const form = document.getElementById('leadCtaForm');
    const status = document.getElementById('leadCtaStatus');
    if (!sheet || !form || !status) return;
    const planField = document.getElementById('leadPlanField');
    const planInput = document.getElementById('leadPlan');
    const subjectInput = document.getElementById('leadSubject');
    const sourceInput = document.getElementById('leadSource');
    let trigger = null;
    let closeTimer = null;

    function open(from) {
      trigger = from || null;
      clearTimeout(closeTimer);
      /* Plan buttons (Starter / Pro / Enterprise) show and send the chosen plan; other buttons do not. */
      const plan = from && from.dataset ? (from.dataset.plan || '') : '';
      if (planField && planInput) {
        planInput.value = plan;
        planInput.disabled = !plan;
        planField.hidden = !plan;
      }
      /* Tell the email which CTA was clicked (shows in the subject line and body). */
      const ctaLabel = from ? (from.textContent || '').replace(/\s+/g, ' ').trim() : '';
      if (sourceInput) sourceInput.value = ctaLabel;
      if (subjectInput) subjectInput.value = plan
        ? 'New enquiry - ' + plan + ' plan (RenAI website)'
        : 'New enquiry - ' + (ctaLabel || 'Contact') + ' (RenAI website)';
      status.hidden = true;
      status.textContent = '';
      const gap = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = gap > 0 ? gap + 'px' : '';
      document.body.style.overflow = 'hidden';
      sheet.hidden = false;
      const first = form.querySelector('input:not([type="hidden"]):not([type="checkbox"])');
      if (first) first.focus({ preventScroll: true });
    }

    function close() {
      clearTimeout(closeTimer);
      sheet.hidden = true;
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
      trigger = null;
    }

    document.querySelectorAll('[data-purchase]').forEach((b) => b.addEventListener('click', () => open(b)));
    sheet.querySelectorAll('[data-lead-close]').forEach((b) => b.addEventListener('click', close));
    sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) close(); });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      status.hidden = false;
      status.textContent = 'Sending your details...';
      status.style.color = 'inherit';
      if (button) button.disabled = true;
      let sent = false;
      try {
        const payload = Object.fromEntries(new FormData(form));
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        let result;
        try { result = await response.json(); }
        catch (_) { throw new Error('Unexpected reply from the mail service. Please try again.'); }
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to send your details. Please try again.');
        }
        sent = true;
        status.textContent = 'Thank you! Your details were submitted successfully. Our team will contact you soon.';
        status.style.color = '#16803c';
        form.reset();
      } catch (error) {
        /* TypeError = the browser could not reach Web3Forms (offline / blocked). */
        const unreachable = error instanceof TypeError;
        status.textContent = unreachable
          ? 'Could not reach the mail service. Please check your internet connection and try again.'
          : (error.message || 'Unable to send your details. Please try again.');
        status.style.color = '#b42318';
      } finally {
        if (button) button.disabled = false;
      }
      if (sent) closeTimer = setTimeout(close, 1400);
    });
  })();

  /* Knowledge Studio sheet: "Explore the experience" and "Or, try the walkthrough" ([data-studio]) open a short
     sheet, then close it and scroll to the Knowledge Studio (#playground). Close / Esc / backdrop just closes it. */
  (function () {
    const sheet = document.getElementById('studioSheet');
    if (!sheet) return;
    const SHEET_MS = 1800;        /* how long the sheet stays before it redirects (ms) */
    let trigger = null;
    let timer = null;

    function hide() {
      clearTimeout(timer);
      sheet.hidden = true;
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      sheet.classList.remove('running');
    }

    function open(from) {
      trigger = from || null;
      clearTimeout(timer);
      const gap = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = gap > 0 ? gap + 'px' : '';
      document.body.style.overflow = 'hidden';
      sheet.hidden = false;
      sheet.classList.remove('running');
      void sheet.offsetWidth;
      sheet.classList.add('running');
      const go = sheet.querySelector('[data-studio-go]');
      if (go) go.focus({ preventScroll: true });
      timer = setTimeout(redirect, SHEET_MS);
    }

    function redirect() {
      hide();
      const target = document.getElementById('playground');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function close() {
      hide();
      if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
      trigger = null;
    }

    document.querySelectorAll('[data-studio]').forEach((b) => b.addEventListener('click', () => open(b)));
    sheet.querySelectorAll('[data-studio-close]').forEach((b) => b.addEventListener('click', close));
    sheet.querySelectorAll('[data-studio-go]').forEach((b) => b.addEventListener('click', redirect));
    sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) close(); });
  })();

  /* ------------------------------------------------------------
     Hero chat box: automatic conversation demo
     Edit the questions / answers / timings below. Everything else
     reuses the chat markup that is already in final.html.
     All pairs are shown one after another (answer typed letter by
     letter), earlier pairs slide upward (and hide behind the top edge
     when the box is full), and after the last pair the animation waits
     a few seconds and starts again. Any page scroll also restarts it.
     ------------------------------------------------------------ */
  (function () {
    const DEMO_CHAT = [
      { question: 'What is RenAI ChatBot?',
        answer:   'RenAI is an AI + RAG Based Chatbot that provides intelligent customer support.' },
      { question: 'Can RenAI handle student admission enquiries?',
        answer:   'Yes! RenAI can answer questions about courses, admission procedures, fees, and eligibility using your institutions information.' },
      { question: 'Can it provide course details and eligibility criteria to students?',
        answer:   'Absolutely! RenAI can provide accurate course information, eligibility requirements, duration, and other academic details.' },
      { question: 'Can I integrate RenAI into my existing college website?',
        answer:   'Of course! We can integrate RenAI ChatBot into your existing website, making it easy for students to access information 24/7 without changing your website design.'},
      { question: 'Sounds great! How can I get started with RenAI ChatBot ?',
        answer:   'Getting started is easy! Simply register your details using our enquiry form or mail to contactus@gmail.com and our team will contact you to understand your requirements and help integrate RenAI into your institutions website.'}
    ];
    const TIMING = {
      questionPause: 600,   // question shown, before the dots appear (ms)
      typingDots:    1100,  // how long the three dots bounce (ms)
      typeSpeed:     35,    // ms per letter while typing an answer
      betweenPairs:  900,   // pause before the next question appears (ms)
      restartDelay:  4000,  // all pairs shown: wait this long, then restart (ms)
      slide:         450,   // how long earlier pairs take to move upward (ms)
      scrollDebounce: 150   // restart this long after scrolling stops (ms)
    };

    const box = document.querySelector('.product-window .chat-conversation');
    if (!box) return;
    const customerTpl = box.querySelector('.customer-message');
    const assistantTpl = box.querySelector('.assistant-message');
    if (!customerTpl || !assistantTpl || !assistantTpl.querySelector('.answer-bubble')) return;
    const avatarTpl = customerTpl.querySelector('.user-avatar');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Build one scrolling track; the original message markup is cloned for every pair. */
    const track = document.createElement('div');
    track.className = 'chat-track';
    box.replaceChildren(track);

    /* Hovering the chat box freezes everything (typing, waits, restart) until the cursor leaves it. */
    let hovering = false;
    let resumeWaiters = [];
    const win0 = box.closest('.product-window') || box;
    win0.addEventListener('mouseenter', () => { hovering = true; });
    win0.addEventListener('mouseleave', () => {
      hovering = false;
      const w = resumeWaiters; resumeWaiters = [];
      w.forEach((f) => f());
    });
    const sleep = (ms) => new Promise((r) => {
      let left = ms;
      let last = Date.now();
      (function tick() {
        const now = Date.now();
        if (!hovering) left -= now - last;
        last = now;
        if (left <= 0) return r();
        setTimeout(tick, Math.min(left, 50));
      })();
    });
    const dotsHTML = '<span class="typing-dots" role="img" aria-label="RenAI is typing"><i></i><i></i><i></i></span>';

    function makePair(item) {
      const customer = customerTpl.cloneNode(true);
      customer.textContent = item.question;
      if (avatarTpl) customer.appendChild(avatarTpl.cloneNode(true));
      const assistant = assistantTpl.cloneNode(true);
      const bubble = assistant.querySelector('.answer-bubble');
      bubble.replaceChildren();
      const p = document.createElement('p');
      p.textContent = item.answer;
      bubble.appendChild(p);
      return { customer, assistant, bubble, p };
    }

    /* The chat box is sized to fit inside the hero stage, so the blue moving-text bar below stays visible.
       Content is anchored to the bottom: each new message pushes earlier ones upward, and when there is
       no space left the oldest pair slides up and hides behind the top edge (with a soft fade). */
    const stage = box.closest('.hero-stage');
    const win = box.closest('.product-window');
    let viewHeight = 0;     // visible height for messages inside the box
    function measure() {
      box.style.height = '';
      box.style.overflow = '';
      track.style.cssText = '';
      track.replaceChildren();
      DEMO_CHAT.forEach((item) => {
        const pair = makePair(item);
        track.append(pair.customer, pair.assistant);
      });
      const cs = getComputedStyle(box);
      const padV = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      let boxHeight = box.offsetHeight;                    // natural height: all pairs shown
      if (stage && win) {
        const chrome = win.offsetHeight - box.offsetHeight; // header, window bar, input, footer
        const tilt = Math.ceil(win.offsetWidth * 0.03);     // allowance for the window's slight rotation
        const room = stage.clientHeight - win.offsetTop - chrome - tilt - 10;
        const minBox = padV + 300;                           // always keep at least one full pair readable
        boxHeight = Math.min(boxHeight, Math.max(room, minBox));
      }
      if (window.matchMedia('(max-width: 650px)').matches) {
        // Fit the animated conversation to the space left below the hero copy.
        const hero = stage.closest('.hero');
        const chrome = win.offsetHeight - box.offsetHeight;
        const rowGap = parseFloat(getComputedStyle(stage).rowGap) || 0;
        const sourceHeight = Math.max(...Array.from(stage.querySelectorAll('.floating-source'), el => el.offsetHeight));
        const heroStyle = getComputedStyle(hero);
        const bottomPadding = parseFloat(heroStyle.paddingBottom) || 0;
        const stageTop = stage.getBoundingClientRect().top + window.scrollY;
        const viewport = Math.min(window.innerHeight, document.documentElement.clientHeight);
        const room = viewport - stageTop - sourceHeight - rowGap - chrome - bottomPadding - 4;
        boxHeight = Math.max(82, Math.min(225, room));
      }
      box.style.height = boxHeight + 'px';
      box.style.overflow = 'hidden';
      box.style.position = 'relative';
      viewHeight = boxHeight - padV;
      track.replaceChildren();
      track.style.position = 'absolute';
      track.style.left = cs.paddingLeft;
      track.style.right = cs.paddingRight;
      track.style.top = cs.paddingTop;
    }
    function updateOffset(instant) {
      const shift = viewHeight - track.offsetHeight;       // negative once content is taller than the box
      track.style.transition = instant || reduceMotion ? 'none' : 'transform ' + TIMING.slide + 'ms ease';
      track.style.transform = 'translateY(' + shift + 'px)';
    }

    /* Keep the track anchored while the answer grows line by line. */
    const grow = typeof ResizeObserver === 'function' ? new ResizeObserver(() => updateOffset(false)) : null;
    if (grow) grow.observe(track);

    let runId = 0;
    async function play() {
      const id = ++runId;
      const alive = () => id === runId;
      track.replaceChildren();
      updateOffset(true);
      for (const item of DEMO_CHAT) {
        const pair = makePair(item);
        pair.customer.classList.add('demo-hidden');
        pair.assistant.classList.add('demo-hidden');
        pair.bubble.innerHTML = dotsHTML;
        track.append(pair.customer);                       // 1. visitor question
        updateOffset(false);
        void pair.customer.offsetWidth;
        pair.customer.classList.remove('demo-hidden');
        await sleep(TIMING.questionPause);
        if (!alive()) return;
        track.append(pair.assistant);                      // 2. typing dots
        updateOffset(false);
        void pair.assistant.offsetWidth;
        pair.assistant.classList.remove('demo-hidden');
        await sleep(TIMING.typingDots);
        if (!alive()) return;
        pair.bubble.replaceChildren(pair.p);               // 3. answer, letter by letter
        pair.p.textContent = '';
        if (reduceMotion) {
          pair.p.textContent = item.answer;
        } else {
          for (let n = 1; n <= item.answer.length; n++) {
            pair.p.textContent = item.answer.slice(0, n);
            await sleep(TIMING.typeSpeed);
            if (!alive()) return;
          }
        }
        await sleep(TIMING.betweenPairs);
        if (!alive()) return;
      }
      await sleep(TIMING.restartDelay);                    // 4. all pairs visible, then loop
      if (!alive()) return;
      play();
    }

    function start() {
      runId++;
      measure();
      play();
    }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);

    /* Scrolling restarts the chat only after the visitor has moved 2 pages down (2 screen heights),
       and only once per trip down: it re-arms when they come back above that point. The chat also
       restarts by itself a few seconds after the last answer (TIMING.restartDelay). */
    const RESET_PAGES = 2;
    let armed = true;
    window.addEventListener('scroll', () => {
      const passed = window.pageYOffset >= window.innerHeight * RESET_PAGES;
      if (passed && armed) { armed = false; runId++; play(); }
      else if (!passed && window.pageYOffset < window.innerHeight * RESET_PAGES - 20) armed = true;
    }, { passive: true });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(start, 250);
    });
  })();

  (function () {
    /* Mobile nav backup: only acts if the toggle above did not already change the menu.
       Also closes the menu after tapping a link and when the window is widened past the tablet size. */
    var t = document.querySelector('.menu-toggle');
    var m = document.getElementById('mobile-menu');
    if (!t || !m) return;
    function set(open) {
      t.setAttribute('aria-expanded', open);
      t.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      m.hidden = !open;
    }
    /* Capture phase: reads the state before any other click handler on the button has run. */
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.menu-toggle')) return;
      var before = t.getAttribute('aria-expanded') === 'true';
      setTimeout(function () { if ((t.getAttribute('aria-expanded') === 'true') === before) set(!before); }, 0);
    }, true);
    m.addEventListener('click', function (e) {
      if (e.target.closest('a')) setTimeout(function () { if (!m.hidden) set(false); }, 0);
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100 && !m.hidden) set(false); });
  })();

  
document.addEventListener("DOMContentLoaded", () => {

    const text = document.querySelector(
        ".closing-highlight-text1"
    );

    if (!text) return;

    function restartAnimation() {

        text.classList.remove("animate");

        // Reset the animation
        void text.offsetWidth;

        // Start again
        text.classList.add("animate");
    }

    // Initial animation
    restartAnimation();

    let scrollTimeout;

    // Restart when user scrolls up or down
    window.addEventListener("scroll", () => {

        clearTimeout(scrollTimeout);

        scrollTimeout = setTimeout(() => {
            restartAnimation();
        }, 150);

    }, { passive: true });

});


});
/* Mobile carousels: retain the original cards, billing controls and actions. */
document.addEventListener('DOMContentLoaded', () => {
  const mobile = window.matchMedia('(max-width: 650px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 2000;

  ['#features .feature-grid', '#pricing .pricing-grid'].forEach(selector => {
    const row = document.querySelector(selector);
    if (!row) return;
    const cards = Array.from(row.children);
    if (cards.length < 2) return;
    const controls = document.createElement('div');
    controls.className = 'renai-carousel-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', selector.includes('pricing') ? 'Pricing carousel controls' : 'Why RenAI carousel controls');
    row.after(controls);

    let timer, scrollTimer, animationTimer;
    let visible = false, touching = false, mouseDown = false;
    let paused = reduced.matches, moving = false, active = 0;
    const dots = cards.map((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'renai-carousel-dot';
      button.setAttribute('aria-label', `Show card ${index + 1} of ${cards.length}`);
      button.addEventListener('click', () => { go(index); schedule(); });
      controls.append(button);
      return button;
    });
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'renai-carousel-toggle';
    controls.append(toggle);

    function updateToggle() {
      const label = paused ? 'Play automatic sliding' : 'Pause automatic sliding';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      toggle.innerHTML = paused
        ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>'
        : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h3v12H4zm5 0h3v12H9z"/></svg>';
    }
    function position(index) {
      const left = cards[index].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
      return Math.max(0, Math.min(left, row.scrollWidth - row.clientWidth));
    }
    function updateDots(index) {
      active = index;
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    }
    function nearest() {
      return cards.reduce((best, _, i) => Math.abs(position(i) - row.scrollLeft) < Math.abs(position(best) - row.scrollLeft) ? i : best, 0);
    }
    function blocked() {
      const dialogOpen = ['leadSheet', 'studioSheet'].some(id => {
        const sheet = document.getElementById(id);
        return sheet && !sheet.hidden;
      });
      const focused = document.activeElement;
      const keyboardFocus = row.contains(focused) && focused.matches(':focus-visible');
      return !mobile.matches || !visible || document.hidden || paused || touching || mouseDown || dialogOpen || keyboardFocus;
    }
    function schedule() {
      clearTimeout(timer);
      if (blocked()) return;
      timer = setTimeout(() => {
        if (!blocked()) go((nearest() + 1) % cards.length);
        schedule();
      }, interval);
    }
    function stopMotion() {
      if (!moving) return;
      clearTimeout(animationTimer);
      moving = false;
      row.scrollTo({ left: row.scrollLeft, behavior: 'instant' });
    }
    function go(index) {
      if (!mobile.matches) return;
      clearTimeout(animationTimer);
      moving = true;
      row.scrollTo({ left: position(index), behavior: reduced.matches ? 'instant' : 'smooth' });
      updateDots(index);
      animationTimer = setTimeout(() => { moving = false; updateDots(nearest()); }, 750);
    }
    function begin() {
      clearTimeout(timer);
      stopMotion();
    }
    function end() { schedule(); }

    toggle.addEventListener('click', () => {
      paused = !paused;
      if (paused) stopMotion();
      updateToggle();
      schedule();
    });
    row.addEventListener('touchstart', () => { touching = true; begin(); }, { passive: true });
    const finishTouch = e => { if (!touching || e.touches.length) return; touching = false; end(); };
    window.addEventListener('touchend', finishTouch, { passive: true });
    window.addEventListener('touchcancel', finishTouch, { passive: true });
    row.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') { mouseDown = true; begin(); }
    });
    const finishPointer = () => { if (mouseDown) { mouseDown = false; end(); } };
    window.addEventListener('pointerup', finishPointer);
    window.addEventListener('pointercancel', finishPointer);
    row.addEventListener('scroll', () => {
      if (!mobile.matches) return;
      clearTimeout(scrollTimer);
      if (!moving) { clearTimeout(timer); updateDots(nearest()); }
      scrollTimer = setTimeout(() => {
        updateDots(nearest());
        if (!moving) schedule();
      }, 120);
    }, { passive: true });
    row.addEventListener('focusin', schedule);
    row.addEventListener('focusout', () => setTimeout(schedule, 0));
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopMotion(); schedule(); });
    mobile.addEventListener('change', () => {
      stopMotion();
      if (!mobile.matches) row.scrollLeft = 0;
      updateDots(nearest()); schedule();
    });
    reduced.addEventListener('change', () => { paused = reduced.matches; updateToggle(); if (paused) stopMotion(); schedule(); });
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && entries[0].intersectionRatio >= 0.2;
      if (!visible) stopMotion();
      schedule();
    }, { threshold: [0, 0.2] });
    observer.observe(row);
    const dialogObserver = new MutationObserver(() => { if (blocked()) stopMotion(); schedule(); });
    ['leadSheet', 'studioSheet'].forEach(id => {
      const sheet = document.getElementById(id);
      if (sheet) dialogObserver.observe(sheet, { attributes: true, attributeFilter: ['hidden'] });
    });
    updateDots(0);
    updateToggle();
  });
});
