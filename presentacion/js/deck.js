/* Motor de presentación offline (compatible file:// y http://) */
(function (global) {
  'use strict';

  const slides = global.SLIDES || [];
  const state = {
    slideIndex: 0,
    stepIndex: 0,
    theme: 'dark',
    motionPaused: false
  };

  let speakerWin = null;
  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('pyday_2026_sync');
    }
  } catch (_err) {
    bc = null;
  }

  const els = {};

  function safeStorageGet(key) {
    try { return localStorage.getItem(key); } catch (_e) { return null; }
  }

  function safeStorageSet(key, val) {
    try { localStorage.setItem(key, val); } catch (_e) { /* no-op */ }
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove('is-visible'), 1800);
  }

  function updateStageScale() {
    if (!els.stage) return;
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    els.stage.style.setProperty('--stage-scale', String(scale));
  }

  function applyTheme(nextTheme, persist) {
    const theme = nextTheme === 'light' ? 'light' : 'dark';
    state.theme = theme;
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = theme;
    if (els.btnTheme) {
      els.btnTheme.textContent = theme === 'light' ? 'Modo Oscuro [T]' : 'Modo Claro [T]';
    }
    if (persist) {
      safeStorageSet('pyday_theme', theme);
      broadcastState();
    }
  }

  function toggleTheme() {
    const next = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(next, true);
    showToast(next === 'light' ? 'Modo Claro (Auditorio) activado' : 'Modo Oscuro (Principal) activado');
  }

  function toggleMotion() {
    state.motionPaused = !state.motionPaused;
    if (state.motionPaused) {
      document.documentElement.dataset.motion = 'paused';
      if (els.btnMotion) els.btnMotion.textContent = 'Reanudar animación [M]';
      showToast('Animaciones pausadas');
    } else {
      delete document.documentElement.dataset.motion;
      if (els.btnMotion) els.btnMotion.textContent = 'Pausar animación [M]';
      showToast('Animaciones activas');
    }
  }

  function navigateWithTransition(updateDOM, direction) {
    if (!document.startViewTransition || document.documentElement.dataset.motion === 'paused') {
      updateDOM();
      return;
    }
    try {
      document.startViewTransition({
        update: updateDOM,
        types: [direction]
      });
    } catch (_err) {
      updateDOM();
    }
  }

  function updateHudAndSync(slide) {
    if (!slide) return;
    if (els.hudCounter) {
      const stepPart = slide.steps > 1 ? ` · Paso ${state.stepIndex + 1}/${slide.steps}` : '';
      els.hudCounter.textContent = `${slide.code} / ${String(slides.length).padStart(2, '0')}${stepPart}`;
    }

    if (els.progressFill) {
      const pct = ((state.slideIndex + 1) / slides.length) * 100;
      els.progressFill.style.width = `${pct.toFixed(2)}%`;
    }

    try {
      history.replaceState(null, '', `#slide-${slide.code}`);
    } catch (_e) { /* file:// safe */ }

    broadcastState();
  }

  function renderCurrentSlide() {
    const slide = slides[state.slideIndex];
    if (!slide || !els.slideRoot || !els.stageBg) return;

    els.stageBg.className = 'stage-bg ' + (
      slide.bg === 'hero' ? 'mode-hero' : slide.bg === 'dim' ? 'mode-dim' : 'mode-clean'
    );

    const hasHeader = slide.id !== 1 && slide.id !== slides.length;
    const topBarHtml = hasHeader ? `
      <header class="slide-header">
        <h1 class="slide-title">${slide.title}</h1>
        ${slide.subtitle ? `<p class="slide-subtitle">${slide.subtitle}</p>` : ''}
      </header>
    ` : '';

    els.slideRoot.dataset.slideId = String(slide.id);
    els.slideRoot.dataset.step = String(state.stepIndex);
    els.slideRoot.innerHTML = `${topBarHtml}${slide.render(state.stepIndex)}`;
    if (typeof slide.onStep === 'function') {
      slide.onStep(els.slideRoot, state.stepIndex);
    }

    updateHudAndSync(slide);
  }

  function broadcastState() {
    const payload = {
      type: 'PYDAY_STATE',
      slideIndex: state.slideIndex,
      stepIndex: state.stepIndex,
      theme: state.theme,
      ts: Date.now()
    };
    safeStorageSet('pyday_state', JSON.stringify(payload));
    if (bc) {
      try { bc.postMessage(payload); } catch (_e) { /* ignore */ }
    }
    if (speakerWin && !speakerWin.closed) {
      try { speakerWin.postMessage(payload, '*'); } catch (_e) { /* ignore */ }
    }
  }

  function goToSlide(idx, stepIdx, direction) {
    const clampedSlide = Math.max(0, Math.min(slides.length - 1, idx));
    const slide = slides[clampedSlide];
    const maxStep = Math.max(0, (slide ? slide.steps : 1) - 1);
    const clampedStep = Math.max(0, Math.min(maxStep, stepIdx || 0));

    const slideChanged = clampedSlide !== state.slideIndex;
    const dir = direction || (clampedSlide >= state.slideIndex ? 'forward' : 'backward');

    const applyUpdate = () => {
      state.slideIndex = clampedSlide;
      state.stepIndex = clampedStep;
      renderCurrentSlide();
    };

    if (slideChanged) {
      navigateWithTransition(applyUpdate, dir);
    } else if (slide && slide.inPlaceSteps) {
      state.stepIndex = clampedStep;
      if (els.slideRoot) {
        els.slideRoot.dataset.step = String(clampedStep);
        if (typeof slide.onStep === 'function') {
          slide.onStep(els.slideRoot, clampedStep);
        }
      }
      updateHudAndSync(slide);
    } else {
      navigateWithTransition(applyUpdate, 'step');
    }
  }

  function next() {
    const slide = slides[state.slideIndex];
    if (!slide) return;
    if (state.stepIndex < slide.steps - 1) {
      goToSlide(state.slideIndex, state.stepIndex + 1, 'forward');
    } else if (state.slideIndex < slides.length - 1) {
      goToSlide(state.slideIndex + 1, 0, 'forward');
    }
  }

  function prev() {
    if (state.stepIndex > 0) {
      goToSlide(state.slideIndex, state.stepIndex - 1, 'backward');
    } else if (state.slideIndex > 0) {
      const prevSlide = slides[state.slideIndex - 1];
      goToSlide(state.slideIndex - 1, Math.max(0, prevSlide.steps - 1), 'backward');
    }
  }

  function openGrid() {
    if (!els.gridDialog || !els.gridSlides) return;
    els.gridSlides.innerHTML = slides.map((s, idx) => `
      <button type="button" class="grid-item ${idx === state.slideIndex ? 'is-current' : ''}" data-idx="${idx}">
        <span class="grid-item-num">${s.code} · ${s.timeRange}</span>
        <span class="grid-item-title">${s.title}</span>
      </button>
    `).join('');
    els.gridDialog.showModal();
  }

  function openSpeakerView() {
    speakerWin = window.open('speaker.html', 'pyday_speaker_view', 'width=1120,height=760');
    setTimeout(broadcastState, 250);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function handleCommand(cmd) {
    if (!cmd) return;
    if (cmd.action === 'next') next();
    else if (cmd.action === 'prev') prev();
    else if (cmd.action === 'goto') goToSlide(cmd.slideIndex || 0, cmd.stepIndex || 0);
    else if (cmd.action === 'toggleTheme') toggleTheme();
    else if (cmd.action === 'syncRequest') broadcastState();
  }

  function setupIdleHud() {
    let timer = null;
    const wake = () => {
      if (!els.hudControls) return;
      els.hudControls.classList.remove('is-idle');
      clearTimeout(timer);
      timer = setTimeout(() => els.hudControls.classList.add('is-idle'), 2600);
    };
    window.addEventListener('mousemove', wake, { passive: true });
    window.addEventListener('keydown', wake, { passive: true });
    wake();
  }

  function init() {
    els.stage = document.getElementById('stage');
    els.stageBg = document.getElementById('stageBg');
    els.slideRoot = document.getElementById('slideRoot');
    els.hudControls = document.getElementById('hudControls');
    els.hudCounter = document.getElementById('hudCounter');
    els.progressFill = document.getElementById('progressFill');
    els.btnTheme = document.getElementById('btnTheme');
    els.btnMotion = document.getElementById('btnMotion');
    els.gridDialog = document.getElementById('gridDialog');
    els.gridSlides = document.getElementById('gridSlides');
    els.helpDialog = document.getElementById('helpDialog');
    els.toast = document.getElementById('toast');

    updateStageScale();
    window.addEventListener('resize', updateStageScale);

    const initialTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(initialTheme, false);

    // Restaurar slide por hash (#slide-08) o estado guardado
    let startIdx = 0;
    const hashMatch = /^#slide-(\d{2})$/.exec(window.location.hash || '');
    if (hashMatch) {
      const parsed = parseInt(hashMatch[1], 10) - 1;
      if (parsed >= 0 && parsed < slides.length) startIdx = parsed;
    }
    state.slideIndex = startIdx;
    renderCurrentSlide();

    document.getElementById('btnPrev')?.addEventListener('click', prev);
    document.getElementById('btnNext')?.addEventListener('click', next);
    document.getElementById('btnGrid')?.addEventListener('click', openGrid);
    els.btnTheme?.addEventListener('click', toggleTheme);
    els.btnMotion?.addEventListener('click', toggleMotion);
    document.getElementById('btnSpeaker')?.addEventListener('click', openSpeakerView);
    document.getElementById('btnFullscreen')?.addEventListener('click', toggleFullscreen);
    document.getElementById('btnHelp')?.addEventListener('click', () => els.helpDialog?.showModal());
    document.getElementById('closeGrid')?.addEventListener('click', () => els.gridDialog?.close());
    document.getElementById('closeHelp')?.addEventListener('click', () => els.helpDialog?.close());

    els.gridSlides?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.grid-item');
      if (!btn) return;
      const idx = parseInt(btn.dataset.idx, 10);
      els.gridDialog?.close();
      goToSlide(idx, 0);
    });

    // Cerrar modales al hacer clic fuera
    [els.gridDialog, els.helpDialog].forEach((dlg) => {
      dlg?.addEventListener('click', (ev) => {
        if (ev.target === dlg) dlg.close();
      });
    });

    window.addEventListener('keydown', (ev) => {
      if (els.gridDialog?.open || els.helpDialog?.open) {
        if (ev.key === 'Escape') {
          els.gridDialog?.close();
          els.helpDialog?.close();
        }
        return;
      }
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      switch (ev.key) {
        case 'ArrowRight':
        case ' ':
        case 'PageDown':
        case 'Enter':
          ev.preventDefault();
          next();
          break;
        case 'ArrowLeft':
        case 'PageUp':
        case 'Backspace':
          ev.preventDefault();
          prev();
          break;
        case 'Home':
          ev.preventDefault();
          goToSlide(0, 0, 'backward');
          break;
        case 'End':
          ev.preventDefault();
          goToSlide(slides.length - 1, 0, 'forward');
          break;
        case 't':
        case 'T':
          ev.preventDefault();
          toggleTheme();
          break;
        case 'm':
        case 'M':
          ev.preventDefault();
          toggleMotion();
          break;
        case 'g':
        case 'G':
          ev.preventDefault();
          openGrid();
          break;
        case 's':
        case 'S':
          ev.preventDefault();
          openSpeakerView();
          break;
        case 'f':
        case 'F':
          ev.preventDefault();
          toggleFullscreen();
          break;
        case '?':
        case 'h':
        case 'H':
          ev.preventDefault();
          els.helpDialog?.showModal();
          break;
      }
    });

    // Sincronización multi-pestaña (storage + BroadcastChannel + postMessage)
    window.addEventListener('storage', (ev) => {
      if (ev.key === 'pyday_theme' && ev.newValue) {
        applyTheme(ev.newValue, false);
      } else if (ev.key === 'pyday_cmd' && ev.newValue) {
        try { handleCommand(JSON.parse(ev.newValue)); } catch (_e) { /* ignore */ }
      }
    });

    if (bc) {
      bc.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'PYDAY_CMD') handleCommand(ev.data);
      });
    }

    window.addEventListener('message', (ev) => {
      if (ev.data && ev.data.type === 'PYDAY_CMD') handleCommand(ev.data);
    });

    window.addEventListener('hashchange', () => {
      const m = /^#slide-(\d{2})$/.exec(window.location.hash || '');
      if (m) {
        const idx = parseInt(m[1], 10) - 1;
        if (idx >= 0 && idx < slides.length && idx !== state.slideIndex) {
          goToSlide(idx, 0);
        }
      }
    });

    setupIdleHud();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
