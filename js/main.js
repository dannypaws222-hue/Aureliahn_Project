/* Zachary S resume — interactions (vanilla, no deps) */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia('(pointer: coarse)').matches;

    setYear();
    wireEmail();
    wirePrint();
    cursorLight(reduce || coarse);
    reveal(reduce);
    skillFilter(reduce);
    roleModal(reduce);
    gallery();
  }

  /* ---- footer year ---- */
  function setYear() {
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---- anti-scrape email (links + résumé text) ---- */
  function wireEmail() {
    var addr = 'dannypaws222' + '@' + 'gmail.com';
    document.querySelectorAll('[data-email]').forEach(function (el) {
      el.setAttribute('href', 'mailto:' + addr);
      el.setAttribute('aria-label', 'Email Zachary at ' + addr);
    });
    document.querySelectorAll('[data-email-text]').forEach(function (el) {
      el.textContent = addr;
    });
  }

  /* ---- print / download résumé ---- */
  function wirePrint() {
    document.querySelectorAll('[data-print]').forEach(function (btn) {
      btn.addEventListener('click', function () { window.print(); });
    });
  }

  /* ---- cursor-tracked stage light on .glass ---- */
  function cursorLight(disabled) {
    if (disabled) return;
    document.querySelectorAll('.glass').forEach(function (card) {
      var ticking = false, x = 50, y = 0;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        x = ((e.clientX - r.left) / r.width) * 100;
        y = ((e.clientY - r.top) / r.height) * 100;
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(function () {
            card.style.setProperty('--mx', x + '%');
            card.style.setProperty('--my', y + '%');
            ticking = false;
          });
        }
      });
    });
  }

  /* ---- scroll reveal ---- */
  function reveal(reduce) {
    var els = document.querySelectorAll('.reveal');
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---- skill chips filter + sort experience ---- */
  function skillFilter(reduce) {
    var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-skill]'));
    var roles = Array.prototype.slice.call(document.querySelectorAll('.role[data-skills]'));
    var statusEl = document.querySelector('[data-filter-status]');
    var labelEl = document.querySelector('[data-filter-label]');
    var clearBtn = document.querySelector('[data-filter-clear]');
    var expSection = document.getElementById('experience');
    if (!chips.length || !roles.length) return;

    var active = null;

    function matches(role, skill) {
      return (' ' + role.dataset.skills + ' ').indexOf(' ' + skill + ' ') >= 0;
    }

    function apply(scroll) {
      roles.forEach(function (r) {
        var hit = !!(active && matches(r, active));
        r.classList.toggle('is-match', hit);
        r.classList.toggle('is-dim', !!active && !hit);
        r.style.order = hit ? '0' : (active ? '1' : '');
      });
      chips.forEach(function (c) {
        var on = c.dataset.skill === active;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (statusEl) statusEl.hidden = !active;
      if (active && labelEl) {
        var chip = chips.filter(function (c) { return c.dataset.skill === active; })[0];
        labelEl.textContent = chip ? chip.getAttribute('data-label') : '';
      }
      if (scroll && active && expSection) {
        expSection.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    }

    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', 'false');
      c.addEventListener('click', function () {
        active = (active === c.dataset.skill) ? null : c.dataset.skill;
        apply(true);
      });
    });
    if (clearBtn) clearBtn.addEventListener('click', function () { active = null; apply(false); });
  }

  /* ---- "See more" → centered modal (rest of page blurs behind) ---- */
  function roleModal() {
    var modal = document.getElementById('role-modal');
    if (!modal) return;
    var titleEl = modal.querySelector('#modal-title');
    var whenEl = modal.querySelector('[data-modal-when]');
    var bodyEl = modal.querySelector('[data-modal-body]');
    var closeBtn = modal.querySelector('.modal__close');
    var lastFocus = null;

    function open(card) {
      lastFocus = document.activeElement;
      titleEl.innerHTML = card.dataset.title || '';
      var sub = [card.dataset.org, card.dataset.when].filter(Boolean).join(' · ');
      whenEl.textContent = sub;

      bodyEl.innerHTML = '';
      var full = card.querySelector('.role__full');
      if (full) bodyEl.innerHTML = full.innerHTML;

      if (card.dataset.video) {
        var wrap = document.createElement('div');
        wrap.className = 'modal__video';
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + card.dataset.video + '?rel=0';
        f.title = 'Highlight video';
        f.loading = 'lazy';
        f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        f.setAttribute('allowfullscreen', '');
        f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        wrap.appendChild(f);
        bodyEl.appendChild(wrap);
      }

      modal.hidden = false;
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      bodyEl.innerHTML = '';            /* unload any video iframe */
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.querySelectorAll('.role .more').forEach(function (btn) {
      btn.addEventListener('click', function () { open(btn.closest('.role')); });
    });
    modal.querySelectorAll('[data-close]').forEach(function (x) {
      x.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  /* ---- photography gallery + lightbox ---- */
  function gallery() {
    var data = window.GALLERY || [];
    var grid = document.getElementById('gallery-grid');
    var section = document.getElementById('gallery');
    if (!grid || !section) return;
    if (!data.length) { section.hidden = true; return; }   // nothing yet → hide section
    section.hidden = false;

    var frag = document.createDocumentFragment();
    data.forEach(function (it, i) {
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'shot';
      tile.setAttribute('aria-label', it.alt || ('Photo ' + (i + 1)));
      var img = document.createElement('img');
      img.src = it.thumb;
      img.alt = it.alt || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      if (it.w) img.width = it.w;
      if (it.h) img.height = it.h;
      tile.appendChild(img);
      if (it.cap) {
        var c = document.createElement('span');
        c.className = 'shot__cap';
        c.textContent = it.cap;
        tile.appendChild(c);
      }
      tile.addEventListener('click', function () { lbOpen(i); });
      frag.appendChild(tile);
    });
    grid.appendChild(frag);

    lbBind();
  }

  // lightbox state + controls (single instance)
  var lbData = [], lbIndex = 0, lbLast = null, lbBound = false;

  function lbEls() {
    return {
      box: document.getElementById('lightbox'),
      img: document.getElementById('lightbox-img'),
      cap: document.querySelector('[data-lb-cap]'),
      count: document.querySelector('[data-lb-count]')
    };
  }

  function lbRender() {
    var e = lbEls(); var it = lbData[lbIndex];
    if (!it) return;
    e.img.src = it.full || it.thumb;
    e.img.alt = it.alt || '';
    if (e.cap) e.cap.textContent = it.cap || '';
    if (e.count) e.count.textContent = (lbIndex + 1) + ' / ' + lbData.length;
    [lbIndex - 1, lbIndex + 1].forEach(function (j) {       // preload neighbors
      var n = lbData[(j + lbData.length) % lbData.length];
      if (n) { var p = new Image(); p.src = n.full || n.thumb; }
    });
  }

  function lbOpen(i) {
    lbData = window.GALLERY || [];
    if (!lbData.length) return;
    lbLast = document.activeElement;
    lbIndex = i;
    lbRender();
    var e = lbEls();
    e.box.hidden = false;
    document.body.classList.add('modal-open');
    var nx = e.box.querySelector('[data-lb-next]');
    if (nx) nx.focus();
  }

  function lbStep(d) {
    if (!lbData.length) return;
    lbIndex = (lbIndex + d + lbData.length) % lbData.length;
    lbRender();
  }

  function lbClose() {
    var e = lbEls();
    if (!e.box || e.box.hidden) return;
    e.box.hidden = true;
    document.body.classList.remove('modal-open');
    e.img.src = '';
    if (lbLast && lbLast.focus) lbLast.focus();
  }

  function lbBind() {
    if (lbBound) return;
    var box = document.getElementById('lightbox');
    if (!box) return;
    lbBound = true;
    box.querySelectorAll('[data-lb-close]').forEach(function (x) { x.addEventListener('click', lbClose); });
    var prev = box.querySelector('[data-lb-prev]'); if (prev) prev.addEventListener('click', function () { lbStep(-1); });
    var next = box.querySelector('[data-lb-next]'); if (next) next.addEventListener('click', function () { lbStep(1); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowLeft') lbStep(-1);
      else if (e.key === 'ArrowRight') lbStep(1);
    });
  }
})();
