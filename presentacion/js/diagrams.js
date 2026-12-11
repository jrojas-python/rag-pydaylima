/* Diagramas SVG limpios + Lienzo de Arquitectura Progresivo con flechas luminosas y pulso de energía */
(function (global) {
  'use strict';

  function defsArrowheads(prefix) {
    return `
      <defs>
        <marker id="${prefix}-arr-online" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-online)"/>
        </marker>
        <marker id="${prefix}-arr-resilience" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-resilience)"/>
        </marker>
        <marker id="${prefix}-arr-pain" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-pain)"/>
        </marker>
        <marker id="${prefix}-arr-ai" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-ai)"/>
        </marker>
        <marker id="${prefix}-arr-muted" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
        </marker>
      </defs>
    `;
  }

  function toneColor(tone) {
    if (tone === 'resilience') return 'var(--accent-resilience)';
    if (tone === 'pain') return 'var(--accent-pain)';
    if (tone === 'ai') return 'var(--accent-ai)';
    if (tone === 'muted') return 'var(--text-secondary)';
    return 'var(--accent-online)';
  }

  function svgIcon(x, y, size, iconId, tone) {
    if (!iconId) return '';
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" style="color:${toneColor(tone)};" aria-hidden="true"><use href="#${iconId}"/></svg>`;
  }

  /* Flecha global: línea sólida fija con brillo tenue + punto brillante de energía constante */
  function flowEdge(d, tone, markerId, opts) {
    const o = opts || {};
    const t = tone || 'online';
    const cls = ['edge-wrap', t, o.dimmed ? 'dimmed' : '', o.cls || ''].filter(Boolean).join(' ');
    const delayStyle = typeof o.delay === 'number' ? ` style="--pulse-delay:${o.delay}s;"` : '';
    const extraAttrs = o.attrs ? ` ${o.attrs}` : '';
    const markerAttr = markerId ? ` marker-end="url(#${markerId})"` : '';
    return `
      <g class="${cls}"${delayStyle}${extraAttrs}>
        <path d="${d}" class="svg-edge-glow"/>
        <path d="${d}" class="svg-edge-base"${markerAttr}/>
        <path d="${d}" pathLength="100" class="svg-edge-pulse"/>
        <path d="${d}" pathLength="100" class="svg-edge-spark"/>
      </g>
    `;
  }

  function iconNode(x, y, w, h, iconId, label, meta, tone, opts) {
    const o = opts || {};
    const t = tone || 'online';
    const cls = ['arch-node', o.dimmed ? 'is-dimmed' : '', o.focused ? 'is-focused' : ''].filter(Boolean).join(' ');
    const boxCls = ['svg-box', t, o.glow ? 'svg-box-focus' : (o.focused && o.glow !== false ? 'svg-box-focus' : '')].filter(Boolean).join(' ');
    const iconSize = o.iconSize || (h >= 120 ? 38 : 28);
    const titleSize = o.titleSize || 20;
    const metaSize = o.metaSize || 15;

    if (o.layout === 'row') {
      const ix = x + 18;
      const iy = y + (h - iconSize) / 2;
      const tx = ix + iconSize + 16;
      const ty = meta ? y + h / 2 - 2 : y + h / 2 + 7;
      return `
        <g class="${cls}">
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" class="${boxCls}"/>
          ${svgIcon(ix, iy, iconSize, iconId, t)}
          <text x="${tx}" y="${ty}" text-anchor="start" font-size="${titleSize}" class="svg-title">${label}</text>
          ${meta ? `<text x="${tx}" y="${y + h / 2 + 21}" text-anchor="start" font-size="${metaSize}" class="svg-mono ${t}">${meta}</text>` : ''}
        </g>
      `;
    }

    const cx = x + w / 2;
    const hasMeta = Boolean(meta);
    const iy = y + (hasMeta ? Math.max(12, h * 0.14) : Math.max(14, h * 0.2));
    const titleY = iy + iconSize + (hasMeta ? 28 : 30);
    const metaY = titleY + 24;

    return `
      <g class="${cls}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" class="${boxCls}"/>
        ${svgIcon(cx - iconSize / 2, iy, iconSize, iconId, t)}
        <text x="${cx}" y="${titleY}" text-anchor="middle" font-size="${titleSize}" class="svg-title">${label}</text>
        ${hasMeta ? `<text x="${cx}" y="${metaY}" text-anchor="middle" font-size="${metaSize}" class="svg-mono ${t}">${meta}</text>` : ''}
      </g>
    `;
  }

  /* =========================================================================
     SLIDES 01 - 04
     ========================================================================= */

  /* Slide 01: Emblema vectorial con nodos circulares orbitando alrededor de Python RAG */
  function renderHeroGraphSvg() {
    const cx = 330, cy = 300, r = 208, nodeR = 56;
    const sat = [
      { ang: -90, icon: 'ico-bolt', label: 'Async', tone: 'online' },
      { ang: -30, icon: 'ico-db', label: 'Redis', tone: 'resilience' },
      { ang: 30, icon: 'ico-search', label: 'Hybrid', tone: 'ai' },
      { ang: 90, icon: 'ico-shield', label: 'Fallback', tone: 'pain' },
      { ang: 150, icon: 'ico-inbox', label: 'Queues', tone: 'resilience' },
      { ang: 210, icon: 'ico-plug', label: 'MCP', tone: 'online' }
    ];
    const nodes = sat.map((s) => {
      const rad = (s.ang * Math.PI) / 180;
      const nx = +(cx + Math.cos(rad) * r).toFixed(2);
      const ny = +(cy + Math.sin(rad) * r).toFixed(2);
      return `
        <g class="orbit-counter" style="transform-origin: ${nx}px ${ny}px;">
          <circle cx="${nx}" cy="${ny}" r="${nodeR}" class="svg-box ${s.tone} svg-box-focus"/>
          ${svgIcon(nx - 16, ny - 28, 32, s.icon, s.tone)}
          <text x="${nx}" y="${ny + 24}" text-anchor="middle" font-size="17" class="svg-title">${s.label}</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="diagram-svg" viewBox="0 0 660 600" role="img" aria-label="Grafo visual de arquitectura RAG en Python">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-subtle)" stroke-width="1.8" stroke-dasharray="6 10"/>
        <circle cx="${cx}" cy="${cy}" r="142" fill="none" stroke="var(--border-muted)" stroke-width="1.2" stroke-dasharray="3 8" opacity="0.65"/>
        <g class="orbit-ring" style="transform-origin: ${cx}px ${cy}px;">
          ${nodes}
        </g>
        ${iconNode(cx - 90, cy - 72, 180, 144, 'ico-cpu', 'Python RAG', 'PROD', 'online', { focused: true, iconSize: 44, titleSize: 22, metaSize: 14 })}
      </svg>
    `;
  }

  /* Slide 02 Paso 1-2/4: Acrónimo RAG -> aparición lenta una a una de Retrieval, Augmented, Generation */
  function renderRagAcronymStage() {
    return `
      <div class="rag-intro-stage" role="group" aria-label="RAG: Retrieval, Augmented, Generation">
        <div class="rag-acronym" aria-hidden="true">
          <span class="rag-letter tone-resilience" style="--rag-idx: 0;">R</span>
          <span class="rag-letter tone-online" style="--rag-idx: 1;">A</span>
          <span class="rag-letter tone-ai" style="--rag-idx: 2;">G</span>
        </div>
        <div class="rag-words">
          <div class="rag-word-card tone-resilience" style="--rag-idx: 0;">
            <span class="rag-word-initial">R</span><span class="rag-word-rest">etrieval</span>
          </div>
          <div class="rag-word-card tone-online" style="--rag-idx: 1;">
            <span class="rag-word-initial">A</span><span class="rag-word-rest">ugmented</span>
          </div>
          <div class="rag-word-card tone-ai" style="--rag-idx: 2;">
            <span class="rag-word-initial">G</span><span class="rag-word-rest">eneration</span>
          </div>
        </div>
      </div>
    `;
  }

  /* Slide 02 Paso 3-4/4: RAG Ingesta e Inferencia con tarjetas luminosas y aparición progresiva */
  function renderTwoWorldsSvg() {
    function twCard(idx, iconId, title, meta, tone) {
      return `
        <div class="tw-card tone-${tone}" style="--tw-idx: ${idx};">
          <div class="tw-card-icon">
            <svg width="36" height="36" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    function twArrow(idx, tone, width, delay) {
      const endX = width - 8;
      return `
        <div class="tw-arrow" style="--tw-idx: ${idx}; width: ${width}px;" aria-hidden="true">
          <svg viewBox="0 0 ${width} 32" width="${width}" height="32">
            ${flowEdge(`M 4 16 L ${endX} 16`, tone, `tw-arr-${tone}`, { delay })}
          </svg>
        </div>
      `;
    }

    return `
      <div class="two-worlds-stage" role="group" aria-label="Ingesta Offline frente a Inferencia Online">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('tw')}
        </svg>

        <section class="tw-lane lane-offline" aria-label="1. Ingesta Offline">
          <div class="tw-lane-label resilience">1. INGESTA · OFFLINE</div>
          <div class="tw-row">
            ${twCard(0, 'ico-doc', 'Documentos', 'PDFs · Manuales', 'resilience')}
            ${twArrow(1, 'resilience', 68, -1.6)}
            ${twCard(1, 'ico-scissors', 'Chunking', 'Fragmentación', 'resilience')}
            ${twArrow(2, 'ai', 68, -1.1)}
            ${twCard(2, 'ico-dna', 'Embeddings', 'Vectores', 'ai')}
            ${twArrow(3, 'resilience', 68, -0.6)}
            ${twCard(3, 'ico-db', 'Base Vectorial', 'Índice semántico', 'resilience')}
          </div>
        </section>

        <div class="tw-bridge-wrap focus-bridge" aria-hidden="true">
          <svg class="tw-bridge-svg" viewBox="0 0 1600 54" preserveAspectRatio="none">
            ${flowEdge('M 1406 2 L 1406 26 L 800 26 L 800 47', 'resilience', 'tw-arr-resilience', { delay: -0.3 })}
          </svg>
        </div>

        <section class="tw-lane lane-online" aria-label="2. Inferencia Online (Hot Path)">
          <div class="tw-lane-label online">2. INFERENCIA · ONLINE (HOT PATH)</div>
          <div class="tw-row tw-row-5">
            ${twCard(0, 'ico-user', 'Pregunta', 'Usuario en vivo', 'online')}
            ${twArrow(1, 'online', 46, -1.8)}
            ${twCard(1, 'ico-dna', 'Vector', 'Embedding', 'ai')}
            ${twArrow(2, 'resilience', 46, -1.35)}
            ${twCard(2, 'ico-search', 'Retrieval', 'Top-K chunks', 'resilience')}
            ${twArrow(3, 'online', 46, -0.9)}
            ${twCard(3, 'ico-message', 'Prompt', '+ Contexto', 'online')}
            ${twArrow(4, 'ai', 46, -0.45)}
            ${twCard(4, 'ico-sparkles', 'LLM ➔ Salida', 'Generación', 'ai')}
          </div>
        </section>
      </div>
    `;
  }

  /* Slide 03: Naive RAG (conectado con Ingesta/Inferencia) -> 4 Necesidades de Producción */
  function renderNaiveGrowthSvg() {
    const topNodes = [
      { idx: 0, icon: 'ico-users', title: 'Pregunta', meta: '1 a 20 usuarios', tone: 'online', arrowTone: 'online', delay: -1.6 },
      { idx: 1, icon: 'ico-db', title: 'Base Vectorial', meta: 'Ingesta + Retrieval Top-K', tone: 'resilience', arrowTone: 'resilience', delay: -1.1 },
      { idx: 2, icon: 'ico-sparkles', title: 'Prompt + LLM', meta: 'Contexto + Generación', tone: 'ai', arrowTone: 'ai', delay: -0.6 },
      { idx: 3, icon: 'ico-message', title: 'Salida Directa', meta: '1 script Python · PoC', tone: 'online', arrowTone: null, delay: 0 }
    ];

    const topRowHtml = topNodes.map((n) => `
      <div class="tw-card ng-top-card tone-${n.tone}" style="--ng-idx: ${n.idx};">
        <div class="tw-card-icon">
          <svg width="30" height="30" aria-hidden="true"><use href="#${n.icon}"/></svg>
        </div>
        <div class="tw-card-title">${n.title}</div>
        <div class="tw-card-meta">${n.meta}</div>
      </div>
      ${n.arrowTone ? `
        <div class="ng-top-arrow" style="--ng-idx: ${n.idx + 1};" aria-hidden="true">
          <svg viewBox="0 0 56 32" width="56" height="32">
            ${flowEdge('M 4 16 L 48 16', n.arrowTone, `ng-arr-${n.arrowTone}`, { delay: n.delay })}
          </svg>
        </div>
      ` : ''}
    `).join('');

    const cards = [
      { idx: 1, cx: 190, img: 'assets/img/card-concurrency.jpg?v=3', title: 'Concurrencia', sub: 'Gestión de tráfico alto', tone: 'online' },
      { idx: 2, cx: 597, img: 'assets/img/card-memory.jpg?v=3', title: 'Memoria Externa', sub: 'Sesiones fuera de RAM', tone: 'resilience' },
      { idx: 3, cx: 1004, img: 'assets/img/card-resilience.jpg?v=3', title: 'Failover y Contingencia', sub: 'Tolerancia a caídas externas', tone: 'pain' },
      { idx: 4, cx: 1410, img: 'assets/img/card-audit.jpg?v=3', title: 'Auditoría y Trazas', sub: 'Trazabilidad de cada respuesta', tone: 'ai' }
    ];

    const edgesHtml = cards.map((c) => flowEdge(
      `M 800 0 L 800 24 L ${c.cx} 24 L ${c.cx} 47`,
      c.tone,
      `ng-arr-${c.tone}`,
      { cls: 'growth-edge is-hidden', attrs: `data-growth-edge="${c.idx}"`, delay: -(c.idx * 0.4) }
    )).join('');

    const cardsHtml = cards.map((c) => `
      <div class="ng-growth-card growth-card is-hidden tone-${c.tone}" data-growth-card="${c.idx}" style="--ng-card-idx: ${c.idx};">
        <div class="ng-card-img-wrap">
          <img src="${c.img}" alt="${c.title}" class="ng-card-img">
        </div>
        <div class="ng-card-body">
          <div class="ng-card-title">${c.title}</div>
          <div class="ng-card-sub">${c.sub}</div>
        </div>
      </div>
    `).join('');

    return `
      <div class="ng-stage" role="group" aria-label="Evolución desde Naive RAG hacia producción">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('ng')}
        </svg>

        <section class="ng-top-lane naive-top-lane" aria-label="Naive RAG">
          <div class="ng-top-label">NAIVE RAG</div>
          <div class="ng-top-row">
            ${topRowHtml}
          </div>
        </section>

        <div class="ng-edges-wrap" aria-hidden="true">
          <svg class="ng-edges-svg" viewBox="0 0 1600 54" preserveAspectRatio="none">
            ${edgesHtml}
          </svg>
        </div>

        <div class="ng-cards-grid">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  /* Slide 04: Punto de Partida — Arquitectura Básica (T invertida luminosa, aparición secuencial) */
  function renderBaseArchitectureStage() {
    function s4Card(order, area, iconId, title, meta, tone) {
      return `
        <div class="tw-card s4-card s4-area-${area} tone-${tone}" style="--s4-order: ${order};">
          <div class="tw-card-icon">
            <svg width="38" height="38" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    return `
      <div class="s4-stage" role="group" aria-label="Arquitectura básica RAG: Cliente, RAG Orchestrator, Vector Database y LLM">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s4')}
        </svg>

        <div class="s4-grid">
          ${s4Card(4, 'vdb', 'ico-db', 'Vector Database', 'Recuperación semántica', 'resilience')}

          <div class="s4-arrow s4-arrow-vert s4-dir-up s4-area-a2" style="--s4-order: 3;" aria-hidden="true">
            <svg viewBox="0 0 40 124" width="40" height="124">
              ${flowEdge('M 20 116 L 20 10', 'resilience', 's4-arr-resilience', { delay: -1.1 })}
            </svg>
          </div>

          ${s4Card(0, 'client', 'ico-users', 'Cliente', 'Consulta · Usuario', 'online')}

          <div class="s4-pair s4-area-pair-left" aria-hidden="true">
            <div class="s4-arrow s4-arrow-horiz s4-dir-right" style="--s4-order: 1;">
              <svg viewBox="0 0 192 32" width="192" height="32">
                ${flowEdge('M 6 16 L 182 16', 'online', 's4-arr-online', { delay: -1.6 })}
              </svg>
            </div>
            <div class="s4-arrow s4-arrow-horiz s4-dir-left" style="--s4-order: 8;">
              <svg viewBox="0 0 192 32" width="192" height="32">
                ${flowEdge('M 186 16 L 10 16', 'online', 's4-arr-online', { delay: -0.3 })}
              </svg>
            </div>
          </div>

          ${s4Card(2, 'orch', 'ico-cpu', 'RAG Orchestrator', 'App Python · GUI', 'pain')}

          <div class="s4-pair s4-area-pair-right" aria-hidden="true">
            <div class="s4-arrow s4-arrow-horiz s4-dir-right" style="--s4-order: 5;">
              <svg viewBox="0 0 192 32" width="192" height="32">
                ${flowEdge('M 6 16 L 182 16', 'ai', 's4-arr-ai', { delay: -0.9 })}
              </svg>
            </div>
            <div class="s4-arrow s4-arrow-horiz s4-dir-left" style="--s4-order: 7;">
              <svg viewBox="0 0 192 32" width="192" height="32">
                ${flowEdge('M 186 16 L 10 16', 'ai', 's4-arr-ai', { delay: -0.5 })}
              </svg>
            </div>
          </div>

          ${s4Card(6, 'llm', 'ico-sparkles', 'LLM', 'Generación de respuesta', 'ai')}
        </div>
      </div>
    `;
  }

  /* Slide 05 Paso 1/2: Cuello de botella síncrono + 3 Decisiones de Arquitectura */
  function renderS5BottleneckStage() {
    return `
      <div class="s5-math-stage" role="group" aria-label="Cuello de botella en el servicio síncrono y 3 decisiones de arquitectura">
        <section class="s5-panel s5-panel-pain">
          <div class="s5-wait-box">
            <div class="s5-wait-top">
              <span class="s5-big-metric">~90%</span>
              <div class="s5-wait-copy">
                <strong>esperando red externa</strong>
                <span>Embedding + Vector DB + 3 a 8 s generando la respuesta en el LLM</span>
              </div>
            </div>
            <div class="s5-bar-track" aria-hidden="true">
              <div class="s5-bar-cpu">10%</div>
              <div class="s5-bar-io">~90% I/O RED EXTERNA</div>
            </div>
          </div>

          <div class="s5-workers-box">
            <div class="s5-workers-title">4 WORKERS SÍNCRONOS × ~5 s SECUESTRADOS</div>
            <div class="s5-workers-row">
              <div class="s5-worker-pill"><span>W1</span><small>~5 s</small></div>
              <div class="s5-worker-pill"><span>W2</span><small>~5 s</small></div>
              <div class="s5-worker-pill"><span>W3</span><small>~5 s</small></div>
              <div class="s5-worker-pill"><span>W4</span><small>~5 s</small></div>
            </div>
          </div>

          <div class="s5-impact-grid">
            <div class="s5-impact-item">
              <strong>&lt; 1 req/s</strong>
              <span>Capacidad real</span>
            </div>
            <div class="s5-impact-item">
              <strong>Usuario #5</strong>
              <span>Hace cola</span>
            </div>
            <div class="s5-impact-item is-danger">
              <strong>Usuario #50</strong>
              <span>Timeout</span>
            </div>
          </div>
        </section>

        <section class="s5-decisions-col" aria-label="3 decisiones de arquitectura">
          <div class="s5-decision-card tone-online" data-s5-dec="1" style="--s5-idx: 0;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-bolt"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">1. Frontend separado + API Asíncrona</div>
              <div class="s5-dec-desc">FastAPI + clientes Async: un proceso deja de bloquearse y atiende cientos de peticiones en vuelo.</div>
            </div>
          </div>

          <div class="s5-decision-card tone-resilience" data-s5-dec="2" style="--s5-idx: 1;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-layers"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">2. Escalar Horizontalmente (×N Réplicas)</div>
              <div class="s5-dec-desc">Balanceador + varias instancias cuando CPU o conexiones abiertas llegan a su límite.</div>
            </div>
          </div>

          <div class="s5-decision-card tone-ai" data-s5-dec="3" style="--s5-idx: 2;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-sparkles"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">3. Entregar por SSE (Streaming)</div>
              <div class="s5-dec-desc">Latencia percibida (no concurrencia): evita pantalla congelada y recargas que duplican el tráfico.</div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* Slide 05 Paso 2/2: Evolución del Lienzo — RAG Orchestrator se divide en Frontend + RAG Orchestrator (API) */
  function renderS5EvolvedArchStage() {
    function s5Card(area, iconId, title, meta, tone, badge) {
      return `
        <div class="tw-card s5-arch-card s5-area-${area} tone-${tone}">
          ${badge ? `<span class="s5-card-badge">${badge}</span>` : ''}
          <div class="tw-card-icon">
            <svg width="36" height="36" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    function s5Pair(area, tone) {
      return `
        <div class="s5-pair s5-area-${area}" aria-hidden="true">
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 112 32" width="112" height="32">
              ${flowEdge('M 4 16 L 102 16', tone, `s5-arr-${tone}`, { delay: -1.4 })}
            </svg>
          </div>
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 112 32" width="112" height="32">
              ${flowEdge('M 108 16 L 10 16', tone, `s5-arr-${tone}`, { delay: -0.4 })}
            </svg>
          </div>
        </div>
      `;
    }

    return `
      <div class="s5-arch-stage" role="group" aria-label="Evolución del lienzo: Cliente, Frontend, RAG Orchestrator API, Vector Database y LLM">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s5')}
        </svg>

        <div class="s5-arch-grid">
          ${s5Card('vdb', 'ico-db', 'Vector Database', 'Recuperación semántica', 'resilience')}

          <div class="s4-arrow s4-arrow-vert s5-area-a2" aria-hidden="true">
            <svg viewBox="0 0 40 124" width="40" height="124">
              ${flowEdge('M 20 116 L 20 10', 'resilience', 's5-arr-resilience', { delay: -1.0 })}
            </svg>
          </div>

          ${s5Card('client', 'ico-users', 'Cliente', '500 concurrentes', 'online')}
          ${s5Pair('p1', 'online')}
          ${s5Card('fe', 'ico-globe', 'Frontend', 'UI Desacoplada', 'online', 'SEPARADO')}
          ${s5Pair('p2', 'online')}
          ${s5Card('orch', 'ico-cpu', 'RAG Orchestrator', 'API', 'pain', 'ASYNC · SSE · Escalado Horizontal')}
          ${s5Pair('p3', 'ai')}
          ${s5Card('llm', 'ico-sparkles', 'LLM', 'Generación de respuesta', 'ai')}
        </div>
      </div>
    `;
  }

  /* Slide 06 Paso 1/2: Embudo de 3 Filtros Rápidos antes del LLM */
  function renderS6CacheFilterStage() {
    function s6Card(idx, iconId, badge, title, meta, desc, tone) {
      return `
        <div class="tw-card s6-filter-card tone-${tone}" style="--s6-idx: ${idx};">
          <span class="s5-card-badge">${badge}</span>
          <div class="tw-card-icon">
            <svg width="36" height="36" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
          <div class="s6-filter-desc">${desc}</div>
        </div>
      `;
    }

    function s6Arrow(tone, delay) {
      return `
        <div class="s6-arrow" aria-hidden="true">
          <svg viewBox="0 0 64 32" width="64" height="32">
            ${flowEdge('M 4 16 L 54 16', tone, `s6-arr-${tone}`, { delay })}
          </svg>
        </div>
      `;
    }

    return `
      <div class="s6-filter-stage" role="group" aria-label="Filtro de 3 niveles antes del LLM: Reglas Rápidas, Caché Exacta L1 y Caché Semántica L2">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s6')}
        </svg>

        <div class="s6-filter-row">
          ${s6Card(0, 'ico-bolt', 'NIVEL 0', 'Reglas Rápidas', '0 tokens · < 1 ms', 'Saludos, cierres y validaciones deterministas en Python.', 'online')}
          ${s6Arrow('online', -1.6)}
          ${s6Card(1, 'ico-layers', 'CACHÉ L1', 'Caché Exacta', 'Redis Hash · < 5 ms', 'Pregunta normalizada idéntica → respuesta inmediata.', 'resilience')}
          ${s6Arrow('resilience', -1.1)}
          ${s6Card(2, 'ico-search', 'CACHÉ L2', 'Caché Semántica', 'Similitud ≥ 0.94', 'Misma intención con otras palabras · invalidación en ingesta.', 'resilience')}
          ${s6Arrow('ai', -0.6)}
          ${s6Card(3, 'ico-sparkles', 'SOLO MISS', 'Vector DB + LLM', 'Tokens + 3 a 8 s', 'Solo las consultas realmente nuevas llegan al modelo.', 'ai')}
        </div>

        <div class="s6-shortcircuit-bar">
          <div class="s6-sc-pill">
            <svg width="24" height="24" aria-hidden="true"><use href="#ico-bolt"/></svg>
            <span><strong>SHORT-CIRCUIT (HIT):</strong> si cualquiera de los 3 filtros responde, devolvemos al cliente en &lt; 20 ms con <strong>0 tokens LLM</strong></span>
          </div>
        </div>
      </div>
    `;
  }

  /* Slide 06 Paso 2/2: Evolución del Lienzo — se integra Redis Caché (L1 + L2) al RAG Orchestrator */
  function renderS6EvolvedArchStage() {
    function s6Node(area, iconId, title, meta, tone, badge) {
      return `
        <div class="tw-card s5-arch-card ${area ? `s6-area-${area}` : ''} tone-${tone}">
          ${badge ? `<span class="s5-card-badge">${badge}</span>` : ''}
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    function s6Pair(area, tone) {
      return `
        <div class="s5-pair s6-area-${area}" aria-hidden="true">
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 112 32" width="112" height="32">
              ${flowEdge('M 4 16 L 102 16', tone, `s6a-arr-${tone}`, { delay: -1.4 })}
            </svg>
          </div>
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 112 32" width="112" height="32">
              ${flowEdge('M 108 16 L 10 16', tone, `s6a-arr-${tone}`, { delay: -0.4 })}
            </svg>
          </div>
        </div>
      `;
    }

    return `
      <div class="s5-arch-stage" role="group" aria-label="Evolución del lienzo con Redis Caché L1 y L2 integrado al RAG Orchestrator">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s6a')}
        </svg>

        <div class="s5-arch-banner s6-arch-banner">EVOLUCIÓN DEL LIENZO · + REDIS CACHÉ (L1 EXACTA · L2 SEMÁNTICA)</div>

        <div class="s6-arch-grid">
          <div class="s6-top-pair">
            ${s6Node('', 'ico-layers', 'Redis Caché', 'Exacta L1 · Semántica L2', 'resilience', 'NUEVO')}
            ${s6Node('', 'ico-db', 'Vector Database', 'Recuperación semántica', 'online')}
          </div>

          <div class="s6-top-arrows" aria-hidden="true">
            <svg viewBox="0 0 660 100" width="660" height="100">
              ${flowEdge('M 286 94 L 286 52 L 154 52 L 154 10', 'resilience', 's6a-arr-resilience', { delay: -1.2 })}
              ${flowEdge('M 374 94 L 374 52 L 506 52 L 506 10', 'online', 's6a-arr-online', { delay: -0.7 })}
            </svg>
          </div>

          ${s6Node('client', 'ico-users', 'Cliente', '500 concurrentes', 'online')}
          ${s6Pair('p1', 'online')}
          ${s6Node('fe', 'ico-globe', 'Frontend', 'UI Desacoplada', 'online')}
          ${s6Pair('p2', 'online')}
          ${s6Node('orch', 'ico-cpu', 'RAG Orchestrator', 'API', 'pain', 'ASYNC · SSE · ×N')}
          ${s6Pair('p3', 'ai')}
          ${s6Node('llm', 'ico-sparkles', 'LLM', 'Solo consultas nuevas', 'ai')}
        </div>
      </div>
    `;
  }

  /* Slide 07 Paso 1-4/5: Problema RAM Local (auto-animado) + 3 Tarjetas Memoria Externa (1 a 1 con →) */
  function renderS7MemoryConceptStage() {
    return `
      <div class="s5-math-stage s7-memory-stage" role="group" aria-label="Historial en Memoria RAM Local frente a Memoria Externa con Redis y NoSQL">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s7m')}
        </svg>

        <section class="s5-panel s5-panel-pain s7-panel-pain">
          <div class="s7-panel-title">❌ Historial en Memoria RAM Local</div>

          <div class="s7-flow-row">
            <div class="s7-mini-card tone-online s7-seq" style="--s7-delay: 0.42s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-message"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>Mensaje 1</strong>
                <span>Inicia sesión</span>
              </div>
            </div>

            <div class="s7-flow-arrow s7-dir-right" style="--s7-delay: 0.82s;" aria-hidden="true">
              <svg viewBox="0 0 78 32" width="78" height="32">
                ${flowEdge('M 4 16 L 68 16', 'online', 's7m-arr-online', { delay: -1.4 })}
              </svg>
            </div>

            <div class="s7-mini-card tone-online s7-seq" style="--s7-delay: 1.18s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-box"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>Réplica #1</strong>
                <span>Guarda en su RAM</span>
              </div>
            </div>
          </div>

          <div class="s7-flow-row">
            <div class="s7-mini-card tone-pain s7-seq" style="--s7-delay: 1.58s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-message"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>Mensaje 2</strong>
                <span>segundos después</span>
              </div>
            </div>

            <div class="s7-flow-arrow s7-dir-right" style="--s7-delay: 1.98s;" aria-hidden="true">
              <svg viewBox="0 0 78 32" width="78" height="32">
                ${flowEdge('M 4 16 L 68 16', 'pain', 's7m-arr-pain', { delay: -0.7 })}
              </svg>
            </div>

            <div class="s7-mini-card tone-pain s7-seq" style="--s7-delay: 2.34s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-alert"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>Réplica #3</strong>
                <span>RAM vacía / cruzada</span>
              </div>
            </div>
          </div>

          <div class="s7-warning-card s7-seq" style="--s7-delay: 2.75s;">
            <div class="s7-warn-icon">
              <svg width="30" height="30" aria-hidden="true"><use href="#ico-shuffle"/></svg>
            </div>
            <strong>El usuario pierde el hilo o mezcla contexto</strong>
          </div>
        </section>

        <section class="s5-decisions-col" aria-label="Soluciones de memoria externa">
          <div class="s5-decision-card s7-decision-card tone-resilience" data-s7-dec="1" style="--s5-idx: 0;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-bolt"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">Redis Compartido (TTL 20m)</div>
              <div class="s5-dec-desc">Cualquier réplica lee la sesión en &lt; 3 ms desde memoria compartida.</div>
            </div>
          </div>

          <div class="s5-decision-card s7-decision-card tone-online" data-s7-dec="2" style="--s5-idx: 1;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-db"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">Rehidratación desde Base NoSQL</div>
              <div class="s5-dec-desc">Si la sesión expira en Redis, se recupera automáticamente sin error 404.</div>
            </div>
          </div>

          <div class="s5-decision-card s7-decision-card tone-ai" data-s7-dec="3" style="--s5-idx: 2;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-scissors"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">Ventana Deslizante (Últimos 10 Turnos)</div>
              <div class="s5-dec-desc">Mantiene el contexto limpio y acotado en cada turno de conversación.</div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* Slide 08: Memoria Externa — Evolución simétrica del Lienzo (Vector DB · Redis Sesiones · Base NoSQL) */
  function renderS7EvolvedArchStage() {
    function s8Node(cls, iconId, title, meta, tone, badge) {
      return `
        <div class="tw-card s5-arch-card ${cls || ''} tone-${tone}">
          ${badge ? `<span class="s5-card-badge">${badge}</span>` : ''}
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    function s8Pair(cls, tone) {
      return `
        <div class="s5-pair ${cls}" aria-hidden="true">
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 112 32" width="112" height="32">
              ${flowEdge('M 4 16 L 102 16', tone, `s8-arr-${tone}`, { delay: -1.4 })}
            </svg>
          </div>
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 112 32" width="112" height="32">
              ${flowEdge('M 108 16 L 10 16', tone, `s8-arr-${tone}`, { delay: -0.4 })}
            </svg>
          </div>
        </div>
      `;
    }

    return `
      <div class="s5-arch-stage" role="group" aria-label="Evolución del lienzo con Redis Sesiones y Base NoSQL integrados">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s8')}
        </svg>

        <div class="s8-arch-grid">
          <div class="s8-top-row">
            ${s8Node('s8-top-vdb', 'ico-db', 'Vector Database', 'Recuperación semántica', 'resilience')}
            ${s8Node('s8-top-redis', 'ico-bolt', 'Redis Sesiones', 'TTL 20m · < 3 ms', 'resilience', 'NUEVO')}
            <div class="s8-top-link" aria-hidden="true">
              <svg viewBox="0 0 88 32" width="88" height="32">
                ${flowEdge('M 4 16 L 78 16', 'online', 's8-arr-online', { delay: -0.5 })}
              </svg>
            </div>
            ${s8Node('s8-top-nosql', 'ico-layers', 'Base NoSQL', 'Rehidratación · Historial', 'online', 'NUEVO')}
          </div>

          <div class="s8-top-arrows" aria-hidden="true">
            <svg viewBox="0 0 1456 124" width="1456" height="124">
              ${flowEdge('M 852 116 L 852 62 L 540 62 L 540 10', 'resilience', 's8-arr-resilience', { delay: -1.2 })}
              ${flowEdge('M 918 116 L 918 10', 'resilience', 's8-arr-resilience', { delay: -0.7 })}
            </svg>
          </div>

          ${s8Node('s8-area-client', 'ico-users', 'Cliente', '500 concurrentes', 'online')}
          ${s8Pair('s8-area-p1', 'online')}
          ${s8Node('s8-area-fe', 'ico-globe', 'Frontend', 'UI Desacoplada', 'online')}
          ${s8Pair('s8-area-p2', 'online')}
          ${s8Node('s8-area-orch', 'ico-cpu', 'RAG Orchestrator', 'API · Stateless', 'pain', 'ASYNC · SSE · Escalado Horizontal')}
          ${s8Pair('s8-area-p3', 'ai')}
          ${s8Node('s8-area-llm', 'ico-sparkles', 'LLM', 'Generación de respuesta', 'ai')}
        </div>
      </div>
    `;
  }

  /* Slide 08 Paso 1-4/4: Punto único de fallo (auto-animado) + 3 Capas de Failover y Contingencia (1 a 1 con →) */
  function renderS8FailoverConceptStage() {
    return `
      <div class="s5-math-stage s8-failover-stage" role="group" aria-label="Punto único de fallo frente a 3 capas de Failover y Contingencia">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s8f')}
        </svg>

        <section class="s5-panel s5-panel-pain s8-panel-pain">
          <div class="s7-panel-title">❌ Punto Único de Fallo en Producción</div>

          <div class="s7-flow-row">
            <div class="s7-mini-card tone-online s7-seq" style="--s7-delay: 0.42s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-cpu"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>RAG Orchestrator</strong>
                <span>Llamada directa</span>
              </div>
            </div>

            <div class="s7-flow-arrow s7-dir-right" style="--s7-delay: 0.82s;" aria-hidden="true">
              <svg viewBox="0 0 78 32" width="78" height="32">
                ${flowEdge('M 4 16 L 68 16', 'pain', 's8f-arr-pain', { delay: -1.4 })}
              </svg>
            </div>

            <div class="s7-mini-card tone-pain s7-seq" style="--s7-delay: 1.18s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-alert"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>LLM Externo</strong>
                <span>HTTP 429 / Timeout</span>
              </div>
            </div>
          </div>

          <div class="s7-flow-row">
            <div class="s7-mini-card tone-online s7-seq" style="--s7-delay: 1.58s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-db"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>Vector Database</strong>
                <span>Consulta vacía / error</span>
              </div>
            </div>

            <div class="s7-flow-arrow s7-dir-right" style="--s7-delay: 1.98s;" aria-hidden="true">
              <svg viewBox="0 0 78 32" width="78" height="32">
                ${flowEdge('M 4 16 L 68 16', 'pain', 's8f-arr-pain', { delay: -0.7 })}
              </svg>
            </div>

            <div class="s7-mini-card tone-pain s7-seq" style="--s7-delay: 2.34s;">
              <div class="s7-mini-icon">
                <svg width="28" height="28" aria-hidden="true"><use href="#ico-sparkles"/></svg>
              </div>
              <div class="s7-mini-body">
                <strong>LLM sin contexto</strong>
                <span>Inventa / alucina</span>
              </div>
            </div>
          </div>

          <div class="s7-warning-card s7-seq" style="--s7-delay: 2.75s;">
            <div class="s7-warn-icon">
              <svg width="30" height="30" aria-hidden="true"><use href="#ico-alert"/></svg>
            </div>
            <strong>Pantalla de error, espera colgada o respuesta inventada</strong>
          </div>
        </section>

        <section class="s5-decisions-col" aria-label="3 capas de failover y contingencia">
          <div class="s5-decision-card s8-decision-card tone-pain" data-s8-dec="1" style="--s5-idx: 0;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-refresh"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">1. Failover Técnico (LLM Secundario)</div>
              <div class="s5-dec-desc">Timeout estricto, backoff y desvío automático a un modelo de respaldo ante 429 o caídas.</div>
            </div>
          </div>

          <div class="s5-decision-card s8-decision-card tone-online" data-s8-dec="2" style="--s5-idx: 1;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-shield"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">2. Degradación Controlada (Fail-Soft)</div>
              <div class="s5-dec-desc">Si un paso auxiliar falla se degrada a lógica determinista; sin contexto RAG se corta antes del LLM.</div>
            </div>
          </div>

          <div class="s5-decision-card s8-decision-card tone-resilience" data-s8-dec="3" style="--s5-idx: 2;">
            <div class="s5-dec-icon">
              <svg width="32" height="32" aria-hidden="true"><use href="#ico-users"/></svg>
            </div>
            <div class="s5-dec-body">
              <div class="s5-dec-title">3. Contingencia Funcional (Derivación)</div>
              <div class="s5-dec-desc">Con el contador de fallos en Redis, tras N intentos fallidos deriva automáticamente a un asesor humano.</div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* Slide 09: Failover y Contingencia — Grilla simétrica 4x3 con tarjetas del mismo tamaño y flechas ordenadas */
  function renderS9FailoverArchStage() {
    function s9Node(cls, iconId, title, meta, tone, badge) {
      const badgesHtml = Array.isArray(badge)
        ? `<div class="s9-badge-stack">${badge.map((b) => `<span class="s5-card-badge">${b}</span>`).join('')}</div>`
        : (badge ? `<span class="s5-card-badge">${badge}</span>` : '');
      return `
        <div class="tw-card s5-arch-card s9-uni-card ${cls || ''} tone-${tone}">
          ${badgesHtml}
          <div class="tw-card-icon">
            <svg width="28" height="28" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    function s9Pair(cls, tone) {
      return `
        <div class="s5-pair s9-pair ${cls}" aria-hidden="true">
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 88 28" width="88" height="28">
              ${flowEdge('M 4 14 L 78 14', tone, `s9-arr-${tone}`, { delay: -1.4 })}
            </svg>
          </div>
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 88 28" width="88" height="28">
              ${flowEdge('M 84 14 L 10 14', tone, `s9-arr-${tone}`, { delay: -0.4 })}
            </svg>
          </div>
        </div>
      `;
    }

    return `
      <div class="s5-arch-stage s9-arch-stage" role="group" aria-label="Evolución del lienzo con Failover LLM Primario y Secundario y Contingencia Fail-Soft">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s9')}
        </svg>

        <div class="s9-grid">
          <!-- Fila 1: Base NoSQL <- Redis Sesiones | Vector Database -->
          ${s9Node('s9-r1-c2', 'ico-layers', 'Base NoSQL', 'Rehidratación · Historial', 'online')}
          <div class="s9-r1-g2 s4-arrow s4-arrow-horiz" aria-hidden="true">
            <svg viewBox="0 0 88 28" width="88" height="28">
              ${flowEdge('M 84 14 L 10 14', 'online', 's9-arr-online', { delay: -0.6 })}
            </svg>
          </div>
          ${s9Node('s9-r1-c3', 'ico-bolt', 'Redis Sesiones', 'TTL 20m · Contador fallos', 'resilience')}
          ${s9Node('s9-r1-c4', 'ico-db', 'Vector Database', 'Recuperación semántica', 'resilience')}

          <!-- Conectores Fila 1 <-> Fila 2: Redis desde el medio (x=916), Vector DB desde la derecha superior (x=1012) -->
          <div class="s9-top-arrows" aria-hidden="true">
            <svg viewBox="0 0 1448 58" width="1448" height="58">
              ${flowEdge('M 916 54 L 916 8', 'resilience', 's9-arr-resilience', { delay: -0.9 })}
              ${flowEdge('M 1012 54 L 1012 29 L 1300 29 L 1300 8', 'resilience', 's9-arr-resilience', { delay: -1.4 })}
            </svg>
          </div>

          <!-- Fila 2: Cliente <-> Frontend <-> RAG Orchestrator <-> LLM Primario -->
          ${s9Node('s9-r2-c1', 'ico-users', 'Cliente', '500 concurrentes', 'online')}
          ${s9Pair('s9-r2-g1', 'online')}
          ${s9Node('s9-r2-c2', 'ico-globe', 'Frontend', 'UI · Derivación humana', 'online')}
          ${s9Pair('s9-r2-g2', 'online')}
          ${s9Node('s9-r2-c3 s9-orch-card', 'ico-cpu', 'RAG Orchestrator', 'API · Stateless', 'pain', ['ASYNC · SSE · Escalado Horizontal', 'Failover · Fail-Soft · Derivación'])}
          ${s9Pair('s9-r2-g3', 'ai')}
          ${s9Node('s9-r2-c4', 'ico-sparkles', 'LLM Primario', 'Timeout', 'ai')}

          <!-- Conector Fila 2 -> Fila 3: Failover limpio desde RAG Orchestrator hacia LLM Secundario -->
          <div class="s9-failover-arrow" aria-hidden="true">
            <svg viewBox="0 0 384 212" width="384" height="212">
              ${flowEdge('M 244 4 L 244 127 L 376 127', 'pain', 's9-arr-pain', { delay: -0.5 })}
            </svg>
          </div>

          <!-- Fila 3: LLM Secundario alineado bajo LLM Primario -->
          ${s9Node('s9-r3-c4 s9-sec-card', 'ico-refresh', 'LLM Secundario', 'Failover automático', 'pain', 'NUEVO')}
        </div>
      </div>
    `;
  }

  /* Slide 11: Auditoría y Trazabilidad — 2 carriles horizontales neon-glass (Paso 0: arriba / Paso 1: marco abajo / Pasos 2-4: 3 tarjetas manuales) */
  function renderS11AuditConceptStage() {
    function s11Card(idx, iconId, title, meta, tone, asyncNum) {
      const attr = asyncNum ? ` data-s11-card="${asyncNum}"` : '';
      return `
        <div class="tw-card s11-card tone-${tone}"${attr} style="--s11-idx: ${idx};">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          ${meta ? `<div class="tw-card-meta">${meta}</div>` : ''}
        </div>
      `;
    }

    function s11Arrow(idx, tone, width, delay) {
      const endX = width - 8;
      return `
        <div class="s11-arrow" style="--s11-idx: ${idx}; width: ${width}px;" aria-hidden="true">
          <svg viewBox="0 0 ${width} 32" width="${width}" height="32">
            ${flowEdge(`M 4 16 L ${endX} 16`, tone, `s11-arr-${tone}`, { delay })}
          </svg>
        </div>
      `;
    }

    return `
      <div class="s11-stage" role="group" aria-label="Separación entre camino crítico de respuesta y camino asíncrono de auditoría">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s11')}
        </svg>

        <section class="s11-lane s11-lane-live" aria-label="1. Camino crítico: respuesta en vivo">
          <div class="tw-lane-label online">1. CAMINO CRÍTICO · RESPUESTA EN VIVO AL CLIENTE</div>
          <div class="tw-row">
            ${s11Card(0, 'ico-users', 'Cliente', 'Pregunta', 'online')}
            ${s11Arrow(1, 'online', 76, -1.4)}
            ${s11Card(1, 'ico-cpu', 'RAG', '', 'pain')}
            ${s11Arrow(2, 'resilience', 76, -0.7)}
            ${s11Card(2, 'ico-bolt', 'Respuesta', 'Cero espera extra', 'resilience')}
          </div>
        </section>

        <section class="s11-lane s11-lane-async" aria-label="2. Camino asíncrono: auditoría y trazas">
          <div class="tw-lane-label resilience">2. CAMINO ASÍNCRONO · AUDITORÍA SIN FRENAR EL CHAT</div>
          <div class="s11-async-grid">
            ${s11Card(0, 'ico-doc', '1. Snapshot del Turno', 'Pregunta · Respuesta · Metadata', 'online', 1)}
            ${s11Card(1, 'ico-inbox', '2. Desacoplamiento Async', 'Thread temporal · Workers', 'resilience', 2)}
            ${s11Card(2, 'ico-chart', '3. Auditoría y Trazas', 'Persistencia fail-soft · Sin frenar el chat', 'ai', 3)}
          </div>
        </section>
      </div>
    `;
  }

  /* Slide 12: Auditoría y Trazabilidad — Evolución de arquitectura en grilla simétrica 4x3 */
  function renderS12AuditArchStage() {
    function s12Node(cls, iconId, title, meta, tone, badge) {
      const badgesHtml = Array.isArray(badge)
        ? `<div class="s9-badge-stack">${badge.map((b) => `<span class="s5-card-badge">${b}</span>`).join('')}</div>`
        : (badge ? `<span class="s5-card-badge">${badge}</span>` : '');
      return `
        <div class="tw-card s5-arch-card s9-uni-card ${cls || ''} tone-${tone}">
          ${badgesHtml}
          <div class="tw-card-icon">
            <svg width="28" height="28" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    function s12Pair(cls, tone) {
      return `
        <div class="s5-pair s9-pair ${cls}" aria-hidden="true">
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 88 28" width="88" height="28">
              ${flowEdge('M 4 14 L 78 14', tone, `s12-arr-${tone}`, { delay: -1.4 })}
            </svg>
          </div>
          <div class="s4-arrow s4-arrow-horiz">
            <svg viewBox="0 0 88 28" width="88" height="28">
              ${flowEdge('M 84 14 L 10 14', tone, `s12-arr-${tone}`, { delay: -0.4 })}
            </svg>
          </div>
        </div>
      `;
    }

    return `
      <div class="s5-arch-stage s9-arch-stage" role="group" aria-label="Evolución del lienzo con Cola/Workers y Auditoría y Trazas asíncronas">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s12')}
        </svg>

        <div class="s9-grid s12-grid">
          <!-- Fila 1: Base NoSQL <- Redis Sesiones | Vector Database -->
          ${s12Node('s9-r1-c2', 'ico-layers', 'Base NoSQL', 'Rehidratación · Historial', 'online')}
          <div class="s9-r1-g2 s4-arrow s4-arrow-horiz" aria-hidden="true">
            <svg viewBox="0 0 88 28" width="88" height="28">
              ${flowEdge('M 84 14 L 10 14', 'online', 's12-arr-online', { delay: -0.6 })}
            </svg>
          </div>
          ${s12Node('s9-r1-c3', 'ico-bolt', 'Redis Sesiones', 'TTL 20m · Contador fallos', 'resilience')}
          ${s12Node('s9-r1-c4', 'ico-db', 'Vector Database', 'Recuperación semántica', 'resilience')}

          <!-- Conectores Fila 1 <-> Fila 2: Redis desde el medio (x=916), Vector DB desde la derecha superior (x=1012) -->
          <div class="s9-top-arrows" aria-hidden="true">
            <svg viewBox="0 0 1448 58" width="1448" height="58">
              ${flowEdge('M 916 54 L 916 8', 'resilience', 's12-arr-resilience', { delay: -0.9 })}
              ${flowEdge('M 1012 54 L 1012 29 L 1300 29 L 1300 8', 'resilience', 's12-arr-resilience', { delay: -1.4 })}
            </svg>
          </div>

          <!-- Fila 2: Cliente <-> Frontend <-> RAG Orchestrator <-> LLM Primario -->
          ${s12Node('s9-r2-c1', 'ico-users', 'Cliente', '500 concurrentes', 'online')}
          ${s12Pair('s9-r2-g1', 'online')}
          ${s12Node('s9-r2-c2', 'ico-globe', 'Frontend', 'UI · Derivación humana', 'online')}
          ${s12Pair('s9-r2-g2', 'online')}
          ${s12Node('s9-r2-c3 s9-orch-card s12-orch-card', 'ico-cpu', 'RAG Orchestrator', 'API · Stateless · Multithread Trazability', 'pain', ['ASYNC · SSE · Escalado Horizontal', 'Failover · Fail-Soft · Derivación'])}
          ${s12Pair('s9-r2-g3', 'ai')}
          ${s12Node('s9-r2-c4', 'ico-sparkles', 'LLM Primario', 'Timeout', 'ai')}

          <!-- Conectores Fila 2 -> Fila 3 (simetría espejo con Fila 1): Auditoría desde el medio (x=916), LLM Secundario desde la derecha inferior (x=1012) -->
          <div class="s12-bot-arrows" aria-hidden="true">
            <svg viewBox="0 0 1448 58" width="1448" height="58">
              ${flowEdge('M 916 4 L 916 50', 'ai', 's12-arr-ai', { delay: -0.8 })}
              ${flowEdge('M 1012 4 L 1012 29 L 1300 29 L 1300 50', 'pain', 's12-arr-pain', { delay: -0.5 })}
            </svg>
          </div>

          <!-- Fila 3: Auditoría (bajo RAG Orchestrator) | LLM Secundario -->
          ${s12Node('s12-r3-c3 s12-new-card', 'ico-chart', 'Auditoría', 'Metadata', 'ai', 'NUEVO')}
          ${s12Node('s9-r3-c4', 'ico-refresh', 'LLM Secundario', 'Failover automático', 'pain')}
        </div>
      </div>
    `;
  }

  /* Slide 13: Integraciones Multicanal — neon-glass + animación secuencial (Gateway -> Canales izq -> Red Privada/RAG -> Flechas izq -> Flecha der) */
  function renderS13MultichannelConceptStage() {
    function s13ChannelCard(cls, iconId, title, meta, tone, delay) {
      return `
        <div class="tw-card s13-card s13-chan-card ${cls} tone-${tone}" style="--s13-delay: ${delay};">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="s13-chan-body">
            <div class="tw-card-title">${title}</div>
            <div class="tw-card-meta">${meta}</div>
          </div>
        </div>
      `;
    }

    return `
      <div class="s13-stage" role="group" aria-label="Integración multicanal mediante API Gateway y Red Privada hacia RAG">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s13')}
        </svg>

        <div class="s13-grid">
          <!-- Columna 1: Canales izquierda (aparecen 1 a 1 de arriba hacia abajo) -->
          <div class="s13-channels">
            ${s13ChannelCard('s13-ch-1', 'ico-globe', 'Aplicación Web', 'Streaming SSE', 'online', '0.65s')}
            ${s13ChannelCard('s13-ch-2', 'ico-phone', 'WhatsApp / Móvil', 'Adaptador Webhook', 'resilience', '1.05s')}
            ${s13ChannelCard('s13-ch-3', 'ico-plug', 'Slack / Apps Internas', 'Conector REST', 'ai', '1.45s')}
          </div>

          <!-- Conectores izquierda -> API Gateway (aparecen 1 a 1 de izquierda a derecha) -->
          <div class="s13-left-arrows" aria-hidden="true">
            <div class="s13-arrow-layer" style="--s13-delay: 2.45s;">
              <svg viewBox="0 0 156 492" width="156" height="492">
                ${flowEdge('M 4 70 L 148 196', 'online', 's13-arr-online', { delay: -1.7 })}
              </svg>
            </div>
            <div class="s13-arrow-layer" style="--s13-delay: 2.80s;">
              <svg viewBox="0 0 156 492" width="156" height="492">
                ${flowEdge('M 4 246 L 148 246', 'resilience', 's13-arr-resilience', { delay: -1.3 })}
              </svg>
            </div>
            <div class="s13-arrow-layer" style="--s13-delay: 3.15s;">
              <svg viewBox="0 0 156 492" width="156" height="492">
                ${flowEdge('M 4 422 L 148 296', 'ai', 's13-arr-ai', { delay: -0.9 })}
              </svg>
            </div>
          </div>

          <!-- Columna 2: API Gateway (aparece PRIMERO) -->
          <div class="tw-card s13-card s13-gw-card tone-online" style="--s13-delay: 0.15s;">
            <div class="tw-card-icon">
              <svg width="52" height="52" aria-hidden="true"><use href="#ico-shield"/></svg>
            </div>
            <div class="tw-card-title">API Gateway</div>
            <div class="tw-card-meta">AUTH JWT · RATE LIMIT · CUOTAS</div>
          </div>

          <!-- Conector API Gateway -> Red Privada (aparece al final de izquierda a derecha) -->
          <div class="s13-right-arrow" style="--s13-delay: 3.55s;" aria-hidden="true">
            <svg viewBox="0 0 116 32" width="116" height="32">
              ${flowEdge('M 4 16 L 108 16', 'online', 's13-arr-online', { delay: -0.5 })}
            </svg>
          </div>

          <!-- Columna 3: Red Privada con tarjeta naranja RAG (aparece TERCERO) -->
          <section class="s13-private-zone" style="--s13-delay: 1.95s;" aria-label="Red Privada RAG">
            <div class="s13-zone-head">
              <svg width="20" height="20" aria-hidden="true"><use href="#ico-lock"/></svg>
              <span>RED PRIVADA</span>
            </div>
            <div class="tw-card s13-card s13-rag-card tone-pain">
              <div class="tw-card-icon">
                <svg width="44" height="44" aria-hidden="true"><use href="#ico-cpu"/></svg>
              </div>
              <div class="tw-card-title">RAG</div>
              <div class="tw-card-meta">Orchestrator · LLM · Vector DB</div>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /* Slide 14: Arquitectura Final para producción — Entrada Multicanal + Red Privada Aislada (mismos componentes de Slide 12 sin Cliente/Frontend) */
  function renderS14FinalArchStage() {
    function s14Node(cls, iconId, title, meta, tone, badge) {
      const badgesHtml = Array.isArray(badge)
        ? `<div class="s9-badge-stack s14-badge-stack">${badge.map((b) => `<span class="s5-card-badge">${b}</span>`).join('')}</div>`
        : (badge ? `<span class="s5-card-badge">${badge}</span>` : '');
      return `
        <div class="tw-card s5-arch-card s14-uni-card ${cls || ''} tone-${tone}">
          ${badgesHtml}
          <div class="tw-card-icon">
            <svg width="26" height="26" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="tw-card-title">${title}</div>
          <div class="tw-card-meta">${meta}</div>
        </div>
      `;
    }

    function s14Chan(cls, iconId, title, meta, tone) {
      return `
        <div class="tw-card s5-arch-card s14-chan-card ${cls || ''} tone-${tone}">
          <div class="tw-card-icon">
            <svg width="26" height="26" aria-hidden="true"><use href="#${iconId}"/></svg>
          </div>
          <div class="s14-chan-body">
            <div class="tw-card-title">${title}</div>
            <div class="tw-card-meta">${meta}</div>
          </div>
        </div>
      `;
    }

    function s14Pair(cls, tone, width, outDelay, inDelay) {
      const w = width || 68;
      const rightEnd = w - 8;
      const leftStart = w - 4;
      const outStyle = outDelay ? ` style="--s14-delay:${outDelay};"` : '';
      const inStyle = inDelay ? ` style="--s14-delay:${inDelay};"` : '';
      return `
        <div class="s5-pair s14-pair ${cls || ''}" style="width:${w}px;" aria-hidden="true">
          <div class="s4-arrow s4-arrow-horiz s14-anim-right"${outStyle}>
            <svg viewBox="0 0 ${w} 24" width="${w}" height="24">
              ${flowEdge(`M 4 12 L ${rightEnd} 12`, tone, `s14-arr-${tone}`, { delay: -1.4 })}
            </svg>
          </div>
          <div class="s4-arrow s4-arrow-horiz s14-anim-left"${inStyle}>
            <svg viewBox="0 0 ${w} 24" width="${w}" height="24">
              ${flowEdge(`M ${leftStart} 12 L 10 12`, tone, `s14-arr-${tone}`, { delay: -0.4 })}
            </svg>
          </div>
        </div>
      `;
    }

    return `
      <div class="s14-stage" role="group" aria-label="Arquitectura final para producción: entrada multicanal con API Gateway conectada a Red Privada Aislada">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('s14')}
        </svg>

        <div class="s14-layout">
          <!-- Entrada Multicanal (aparece al final, de arriba hacia abajo) -->
          <div class="s14-channels">
            ${s14Chan('s14-ch-1 s14-anim-card', 'ico-globe', 'Frontend', 'SSE / REST', 'online')}
            ${s14Chan('s14-ch-2 s14-anim-card', 'ico-phone', 'WhatsApp', 'Webhook', 'resilience')}
            ${s14Chan('s14-ch-3 s14-anim-card', 'ico-plug', 'Apps Internas', 'REST', 'ai')}
          </div>

          <div class="s14-ch-arrows s14-anim-right" style="--s14-delay:8.05s;" aria-hidden="true">
            <svg viewBox="0 0 54 418" width="54" height="418">
              ${flowEdge('M 4 59 L 46 164', 'online', 's14-arr-online', { delay: -1.7 })}
              ${flowEdge('M 4 209 L 46 209', 'resilience', 's14-arr-resilience', { delay: -1.3 })}
              ${flowEdge('M 4 359 L 46 254', 'ai', 's14-arr-ai', { delay: -0.9 })}
            </svg>
          </div>

          <div class="tw-card s5-arch-card s14-gw-card s14-anim-card tone-online" style="--s14-delay:7.60s;">
            <div class="tw-card-icon">
              <svg width="38" height="38" aria-hidden="true"><use href="#ico-shield"/></svg>
            </div>
            <div class="tw-card-title">API Gateway</div>
            <div class="tw-card-meta">Auth · Cuotas</div>
          </div>

          <!-- Puente continuo API Gateway <-> RAG Orchestrator (último en aparecer: ida y vuelta) -->
          <div class="s14-gw-bridge" aria-hidden="true">
            ${s14Pair('s14-gw-pair', 'online', 416, '8.50s', '8.85s')}
          </div>

          <!-- Red Privada Aislada (aparece PRIMERO) -->
          <section class="s14-private-zone s14-anim-card" style="--s14-delay:0.20s;" aria-label="Red Privada Aislada">
            <div class="s14-zone-head">
              <svg width="18" height="18" aria-hidden="true"><use href="#ico-lock"/></svg>
              <span>RED PRIVADA AISLADA</span>
            </div>

            <div class="s14-inner-grid">
              <!-- Fila 1: Base NoSQL <- Redis Sesiones | Vector Database -->
              ${s14Node('s14-r1-c1 s14-anim-card', 'ico-layers', 'Base NoSQL', 'Rehidratación · Historial', 'online')}
              <div class="s14-r1-g1 s4-arrow s4-arrow-horiz s14-anim-left" style="--s14-delay:3.95s;" aria-hidden="true">
                <svg viewBox="0 0 68 24" width="68" height="24">
                  ${flowEdge('M 64 12 L 10 12', 'online', 's14-arr-online', { delay: -0.6 })}
                </svg>
              </div>
              ${s14Node('s14-r1-c2 s14-anim-card', 'ico-bolt', 'Redis Sesiones', 'TTL 20m · Contador fallos', 'resilience')}
              ${s14Node('s14-r1-c3 s14-anim-card', 'ico-db', 'Vector Database', 'Recuperación semántica', 'resilience')}

              <!-- Conectores Fila 1 <-> Fila 2: capas separadas para animar Vector DB primero y Redis después -->
              <div class="s14-top-arrows" aria-hidden="true">
                <div class="s14-arrow-layer s14-anim-up" style="--s14-delay:1.10s;">
                  <svg viewBox="0 0 964 46" width="964" height="46">
                    ${flowEdge('M 568 42 L 568 23 L 826 23 L 826 6', 'resilience', 's14-arr-resilience', { delay: -1.4 })}
                  </svg>
                </div>
                <div class="s14-arrow-layer s14-anim-up" style="--s14-delay:3.25s;">
                  <svg viewBox="0 0 964 46" width="964" height="46">
                    ${flowEdge('M 482 42 L 482 6', 'resilience', 's14-arr-resilience', { delay: -0.9 })}
                  </svg>
                </div>
              </div>

              <!-- Fila 2: RAG Orchestrator <-> LLM Primario -->
              ${s14Node('s14-r2-c2 s14-orch-card s14-anim-card', 'ico-cpu', 'RAG Orchestrator', 'API · Stateless · Multithread Trazability', 'pain', ['ASYNC · SSE · Escalado Horizontal', 'Failover · Fail-Soft · Derivación'])}
              ${s14Pair('s14-r2-g2', 'ai', 68, '1.95s', '2.80s')}
              ${s14Node('s14-r2-c3 s14-anim-card', 'ico-sparkles', 'LLM Primario', 'Timeout', 'ai')}

              <!-- Conectores Fila 2 -> Fila 3: capas separadas para animar LLM Secundario primero y Auditoría después -->
              <div class="s14-bot-arrows" aria-hidden="true">
                <div class="s14-arrow-layer s14-anim-down" style="--s14-delay:5.10s;">
                  <svg viewBox="0 0 964 46" width="964" height="46">
                    ${flowEdge('M 568 4 L 568 23 L 826 23 L 826 40', 'pain', 's14-arr-pain', { delay: -0.5 })}
                  </svg>
                </div>
                <div class="s14-arrow-layer s14-anim-down" style="--s14-delay:5.95s;">
                  <svg viewBox="0 0 964 46" width="964" height="46">
                    ${flowEdge('M 482 4 L 482 40', 'ai', 's14-arr-ai', { delay: -0.8 })}
                  </svg>
                </div>
              </div>

              <!-- Fila 3: Auditoría | LLM Secundario -->
              ${s14Node('s14-r3-c2 s14-anim-card', 'ico-chart', 'Auditoría', 'Metadata', 'ai')}
              ${s14Node('s14-r3-c3 s14-anim-card', 'ico-refresh', 'LLM Secundario', 'Failover automático', 'pain')}
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /* Slide 15: Advanced RAG & Agentic RAG — 3 tarjetas neon-glass sin flechas por columna, aparición automática de arriba a abajo */
  function renderS15AdvancedCards() {
    return `
      <div class="s15-card-stack" role="list" aria-label="Capacidades de Advanced RAG">
        <div class="tw-card s15-card s15-adv-card tone-online" role="listitem" style="--s15-idx: 0; --s15-delay: 0.25s;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-refresh"/></svg>
          </div>
          <div class="s15-card-body">
            <div class="tw-card-title">1. Query Rewriting</div>
            <div class="tw-card-meta">Reescribe la duda usando el historial en Redis</div>
          </div>
        </div>

        <div class="tw-card s15-card s15-adv-card tone-ai" role="listitem" style="--s15-idx: 1; --s15-delay: 0.85s;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-search"/></svg>
          </div>
          <div class="s15-card-body">
            <div class="tw-card-title">2. Búsqueda Híbrida</div>
            <div class="tw-card-meta">Vectores semánticos + BM25 léxico (códigos y siglas)</div>
          </div>
        </div>

        <div class="tw-card s15-card s15-adv-card tone-resilience" role="listitem" style="--s15-idx: 2; --s15-delay: 1.45s;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-target"/></svg>
          </div>
          <div class="s15-card-body">
            <div class="tw-card-title">3. Reranking</div>
            <div class="tw-card-meta">Filtra Top-20 candidatos → Top-5 más relevantes</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderS15AgenticCards() {
    return `
      <div class="s15-card-stack" role="list" aria-label="Capacidades de Agentic RAG y MCP">
        <div class="tw-card s15-card s15-agent-card tone-ai" role="listitem" style="--s15-idx: 0; --s15-delay: 0.25s;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-compass"/></svg>
          </div>
          <div class="s15-card-body">
            <div class="tw-card-title">1. Orquestador Agéntico</div>
            <div class="tw-card-meta">Evalúa, decide y valida evidencia antes de responder</div>
          </div>
        </div>

        <div class="tw-card s15-card s15-agent-card tone-resilience" role="listitem" style="--s15-idx: 1; --s15-delay: 0.85s;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-search"/></svg>
          </div>
          <div class="s15-card-body">
            <div class="tw-card-title">2. Base Documental</div>
            <div class="tw-card-meta">Reformula búsquedas automáticamente si falta contexto</div>
          </div>
        </div>

        <div class="tw-card s15-card s15-agent-card tone-online" role="listitem" style="--s15-idx: 2; --s15-delay: 1.45s;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-plug"/></svg>
          </div>
          <div class="s15-card-body">
            <div class="tw-card-title">3. Servidores MCP</div>
            <div class="tw-card-meta">Consulta APIs y datos transaccionales en tiempo real</div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     LIENZO PROGRESIVO DE ARQUITECTURA (SLIDES 05, 06, 07, 09, 11, 13, 14, 15)
     ========================================================================= */
  function renderProgressiveArchSvg(stage) {
    if (stage === 'base' || stage === 'base-limits') {
      const showLimits = stage === 'base-limits';
      const baseTone = showLimits ? 'pain' : 'online';
      return `
        <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Arquitectura RAG básica de partida">
          ${defsArrowheads('pb')}
          ${iconNode(100, 240, 300, 160, 'ico-users', 'Cliente', '1 a 20 usuarios', 'online', { focused: !showLimits, iconSize: 42, titleSize: 24 })}
          ${flowEdge('M 400 320 L 560 320', baseTone, `pb-arr-${baseTone}`, { delay: -1.5 })}

          ${iconNode(568, 224, 410, 192, 'ico-cpu', 'Script Python', showLimits ? '1 PROCESO · RAM LOCAL' : 'Orquestador Síncrono', baseTone, { focused: true, iconSize: 46, titleSize: 26 })}

          ${flowEdge('M 978 282 L 1146 204', 'resilience', 'pb-arr-resilience', { delay: -0.9 })}
          ${flowEdge('M 978 358 L 1146 436', showLimits ? 'pain' : 'ai', `pb-arr-${showLimits ? 'pain' : 'ai'}`, { delay: -0.5 })}

          ${iconNode(1154, 124, 410, 156, 'ico-db', 'Vector DB', 'Alimentada por Ingesta', 'resilience', { focused: !showLimits, iconSize: 40, titleSize: 24 })}
          ${iconNode(1154, 360, 410, 156, 'ico-sparkles', 'Proveedor LLM', showLimits ? 'SIN TIMEOUT NI RESPALDO' : 'Llamada directa', showLimits ? 'pain' : 'ai', { focused: true, iconSize: 40, titleSize: 24 })}

          ${showLimits ? `
            ${iconNode(100, 48, 430, 108, 'ico-lock', '1. Bloqueo Síncrono', 'Congela peticiones concurrentes', 'pain', { layout: 'row', focused: true, iconSize: 34, titleSize: 20 })}
            ${iconNode(578, 48, 430, 108, 'ico-shuffle', '2. Sesiones en RAM', 'Imposible escalar réplicas', 'pain', { layout: 'row', focused: true, iconSize: 34, titleSize: 20 })}
            ${iconNode(100, 524, 430, 108, 'ico-coins', '3. Sin Caché', 'Se paga N veces la misma duda', 'pain', { layout: 'row', focused: true, iconSize: 34, titleSize: 20 })}
            ${iconNode(578, 524, 430, 108, 'ico-alert', '4. Cero Trazas y Canal Único', 'Sin auditoría ni multicanal', 'pain', { layout: 'row', focused: true, iconSize: 34, titleSize: 20 })}
          ` : ''}
        </svg>
      `;
    }

    const order = ['concurrency', 'cache', 'memory', 'resilience', 'audit', 'multichannel', 'complete'];
    const idx = order.indexOf(stage);
    const isAll = stage === 'complete';

    const hasCache = idx >= 1;
    const hasMemory = idx >= 2;
    const hasResilience = idx >= 3;
    const hasAudit = idx >= 4;
    const hasMultichannel = idx >= 5;

    const focusConcurrency = isAll || stage === 'concurrency';
    const focusCache = isAll || stage === 'cache';
    const focusMemory = isAll || stage === 'memory';
    const focusResilience = isAll || stage === 'resilience';
    const focusAudit = isAll || stage === 'audit';
    const focusMultichannel = isAll || stage === 'multichannel';

    const banners = {
      concurrency: { text: 'ADICIÓN 1A · ORQUESTADOR FASTAPI ASYNC + SSE + RÉPLICAS', tone: 'online' },
      cache: { text: 'ADICIÓN 1B · CACHÉ DISTRIBUIDA EN REDIS (EXACTA + SEMÁNTICA)', tone: 'resilience' },
      memory: { text: 'ADICIÓN 2 · RÉPLICAS STATELESS + REDIS SESIONES + RESPALDO NOSQL', tone: 'resilience' },
      resilience: { text: 'ADICIÓN 3 · INFERENCIA RESILIENTE (BREAKER + JITTER + FALLBACK)', tone: 'pain' },
      audit: { text: 'ADICIÓN 4 · COLA ASÍNCRONA PARA AUDITORÍA Y TRAZAS SIN BLOQUEO', tone: 'ai' },
      multichannel: { text: 'ADICIÓN 5 · ENTRADA MULTICANAL CON API GATEWAY Y RED PRIVADA', tone: 'online' },
      complete: { text: 'ARQUITECTURA PRODUCTIVA COMPLETA · CONSTRUIDA PASO A PASO', tone: 'resilience' }
    };
    const banner = banners[stage] || banners.complete;

    return `
      <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Lienzo progresivo de arquitectura RAG en producción">
        ${defsArrowheads('pa')}

        <rect x="40" y="14" width="1600" height="44" rx="12" fill="var(--surface-badge)" stroke="var(--border-subtle)" stroke-width="1.2"/>
        <text x="840" y="42" text-anchor="middle" font-size="16" class="svg-mono ${banner.tone}">${banner.text}</text>

        ${hasMultichannel ? `
          <rect x="488" y="70" width="1156" height="592" rx="20" class="svg-zone"/>
          ${svgIcon(512, 82, 20, 'ico-lock', 'online')}
          <text x="540" y="99" font-size="14" class="svg-mono">RED PRIVADA AISLADA</text>
        ` : ''}

        <!-- COLUMNA 1: Entrada -->
        ${hasMultichannel ? `
          <g class="arch-node ${focusMultichannel ? 'is-focused' : 'is-dimmed'}">
            ${iconNode(36, 134, 184, 96, 'ico-globe', 'Web', 'SSE / REST', 'online', { layout: 'row', glow: focusMultichannel, iconSize: 28, titleSize: 18, metaSize: 13 })}
            ${iconNode(36, 266, 184, 96, 'ico-phone', 'WhatsApp', 'WEBHOOK', 'resilience', { layout: 'row', glow: focusMultichannel, iconSize: 28, titleSize: 18, metaSize: 13 })}
            ${iconNode(36, 398, 184, 96, 'ico-plug', 'Apps', 'INTERNAS', 'ai', { layout: 'row', glow: focusMultichannel, iconSize: 28, titleSize: 18, metaSize: 13 })}
            ${flowEdge('M 220 182 L 262 276', 'online', null, { dimmed: !focusMultichannel, delay: -1.7 })}
            ${flowEdge('M 220 314 L 262 314', 'resilience', null, { dimmed: !focusMultichannel, delay: -1.3 })}
            ${flowEdge('M 220 446 L 262 352', 'ai', null, { dimmed: !focusMultichannel, delay: -0.9 })}
            ${iconNode(266, 204, 192, 220, 'ico-shield', 'API Gateway', 'AUTH · CUOTAS', 'online', { glow: focusMultichannel, iconSize: 40, titleSize: 20, metaSize: 14 })}
          </g>
          ${flowEdge('M 458 314 L 508 314', 'online', 'pa-arr-online', { dimmed: !focusMultichannel && !isAll, delay: -0.5 })}
        ` : `
          ${iconNode(96, 244, 290, 140, 'ico-users', 'Clientes', 'Tráfico concurrente', 'online', { dimmed: !focusConcurrency, glow: false, iconSize: 36, titleSize: 21 })}
          ${flowEdge('M 386 314 L 508 314', 'online', 'pa-arr-online', { dimmed: !focusConcurrency, delay: -1.4 })}
        `}

        <!-- COLUMNA 2: Orquestador FastAPI -->
        ${iconNode(
          514, 214, 336, 200,
          'ico-bolt',
          'Orquestador FastAPI',
          hasMemory ? 'STATELESS · ASYNC · SSE' : 'ASYNC · SSE · N RÉPLICAS',
          'online',
          {
            dimmed: !focusConcurrency && !focusMemory && !isAll,
            glow: focusConcurrency || isAll,
            iconSize: 44,
            titleSize: 22,
            metaSize: 14
          }
        )}

        <!-- COLUMNA 3 SUPERIOR: Redis + Base NoSQL -->
        ${hasCache ? `
          ${flowEdge('M 850 258 L 932 146', 'resilience', 'pa-arr-resilience', { dimmed: !focusCache && !focusMemory && !isAll, delay: -1.2 })}
          ${iconNode(
            938, 84, 326, 128,
            hasMemory ? 'ico-bolt' : 'ico-layers',
            hasMemory ? 'Redis Compartido' : 'Redis Caché',
            hasMemory ? 'SESIONES TTL + CACHÉ L1/L2' : 'EXACTA L1 · SEMÁNTICA L2',
            'resilience',
            {
              dimmed: !focusCache && !focusMemory && !isAll,
              glow: focusCache || focusMemory || isAll,
              iconSize: 36,
              titleSize: 20,
              metaSize: 13
            }
          )}
        ` : ''}

        ${hasMemory ? `
          ${flowEdge('M 1264 148 L 1318 148', 'online', 'pa-arr-online', { dimmed: !focusMemory && !isAll, delay: -0.6 })}
          ${iconNode(
            1324, 84, 296, 128,
            'ico-db',
            'Base NoSQL',
            'REHIDRATACIÓN FAIL-SOFT',
            'online',
            {
              dimmed: !focusMemory && !isAll,
              glow: focusMemory || isAll,
              iconSize: 34,
              titleSize: 20,
              metaSize: 13
            }
          )}
        ` : ''}

        <!-- COLUMNA 3 MEDIA: Vector DB -->
        ${flowEdge('M 850 314 L 932 314', 'online', 'pa-arr-online', { dimmed: !isAll && !focusConcurrency, delay: -0.9 })}
        ${iconNode(
          938, 250, 326, 128,
          'ico-search',
          'Vector DB',
          'TOP-K + INGESTA OFFLINE',
          'online',
          {
            dimmed: !isAll && !focusConcurrency,
            glow: isAll,
            iconSize: 34,
            titleSize: 20,
            metaSize: 13
          }
        )}

        <!-- COLUMNA 4: Inferencia LLM -->
        ${flowEdge(
          'M 850 368 L 896 424 L 1308 424',
          hasResilience ? 'pain' : 'ai',
          `pa-arr-${hasResilience ? 'pain' : 'ai'}`,
          { dimmed: !focusResilience && !focusConcurrency && !isAll, delay: -0.7 }
        )}
        ${hasResilience ? `
          <g class="arch-node ${focusResilience || isAll ? 'is-focused' : 'is-dimmed'}">
            <rect x="1314" y="232" width="310" height="278" rx="18" class="svg-zone pain"/>
            <text x="1469" y="260" text-anchor="middle" font-size="14" class="svg-mono pain">INFERENCIA RESILIENTE</text>
            ${iconNode(1332, 272, 274, 68, 'ico-shield', 'Breaker + Jitter', 'TIMEOUT 4.0s', 'online', { layout: 'row', glow: focusResilience, iconSize: 26, titleSize: 17, metaSize: 12 })}
            ${iconNode(1332, 350, 274, 68, 'ico-cpu', 'LLM Primario', 'STREAMING SSE', 'ai', { layout: 'row', glow: focusResilience, iconSize: 26, titleSize: 17, metaSize: 12 })}
            ${iconNode(1332, 428, 274, 68, 'ico-refresh', 'LLM Fallback', 'MODELO RESPALDO', 'resilience', { layout: 'row', glow: focusResilience, iconSize: 26, titleSize: 17, metaSize: 12 })}
          </g>
        ` : `
          ${iconNode(1318, 356, 302, 136, 'ico-sparkles', 'Proveedor LLM', 'Generación SSE', 'ai', { dimmed: !focusConcurrency, glow: false, iconSize: 36, titleSize: 20 })}
        `}

        <!-- FILA INFERIOR: Cola Asíncrona de Auditoría y Trazas -->
        ${hasAudit ? `
          ${flowEdge('M 682 414 L 682 586 L 932 586', 'resilience', 'pa-arr-resilience', { dimmed: !focusAudit && !isAll, delay: -1.5 })}
          <g class="arch-node ${focusAudit || isAll ? 'is-focused' : 'is-dimmed'}">
            ${iconNode(938, 530, 214, 112, 'ico-inbox', 'Broker', 'COLA ASYNC', 'resilience', { layout: 'row', glow: focusAudit, iconSize: 28, titleSize: 18, metaSize: 13 })}
            ${flowEdge('M 1152 586 L 1188 586', 'resilience', 'pa-arr-resilience', { dimmed: !focusAudit && !isAll, delay: -1.0 })}
            ${iconNode(1194, 530, 200, 112, 'ico-gear', 'Workers', '2DO PLANO', 'resilience', { layout: 'row', glow: focusAudit, iconSize: 28, titleSize: 18, metaSize: 13 })}
            ${flowEdge('M 1394 586 L 1430 586', 'ai', 'pa-arr-ai', { dimmed: !focusAudit && !isAll, delay: -0.5 })}
            ${iconNode(1436, 530, 188, 112, 'ico-chart', 'Trazas', 'AUDITORÍA', 'ai', { layout: 'row', glow: focusAudit, iconSize: 26, titleSize: 18, metaSize: 13 })}
          </g>
        ` : ''}
      </svg>
    `;
  }

  /* =========================================================================
     DIAGRAMAS DE CONCEPTO PUNTUALES (PASO 1/2 DE CADA ADICIÓN)
     ========================================================================= */

  function renderAsyncConceptSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Event Loop bloqueado frente a asincronía real con SSE">
        <rect x="44" y="42" width="760" height="594" rx="20" class="svg-box pain"/>
        <text x="84" y="98" font-size="26" class="svg-title">❌ async def + Cliente Síncrono</text>
        ${iconNode(84, 146, 680, 130, 'ico-lock', 'Event Loop Congelado', '1 LLAMADA DETIENE TODO EL PROCESO', 'pain', { layout: 'row', glow: false, iconSize: 40 })}
        ${iconNode(84, 304, 680, 130, 'ico-users', 'Peticiones en Fila', 'USUARIOS ESPERANDO TURNO', 'pain', { layout: 'row', glow: false, iconSize: 40 })}
        ${iconNode(84, 462, 680, 130, 'ico-clock', 'Timeouts en Cascada', 'ALTA LATENCIA BAJO CARGA', 'pain', { layout: 'row', glow: false, iconSize: 40 })}

        <rect x="876" y="42" width="760" height="594" rx="20" class="svg-box online svg-box-focus"/>
        <text x="916" y="98" font-size="26" class="svg-title">✓ await AsyncClient + Streaming SSE</text>
        ${iconNode(916, 146, 680, 130, 'ico-bolt', 'I/O No Bloqueante', '90%+ DEL TIEMPO RAG ES ESPERA DE RED', 'online', { layout: 'row', focused: true, iconSize: 40 })}
        ${iconNode(916, 304, 680, 130, 'ico-sparkles', 'Streaming por Tokens (SSE)', 'PRIMER TOKEN EN < 400 MS', 'resilience', { layout: 'row', focused: true, iconSize: 40 })}
        ${iconNode(916, 462, 680, 130, 'ico-box', 'Escala Horizontal', 'MÚLTIPLES RÉPLICAS EN PARALELO', 'online', { layout: 'row', focused: true, iconSize: 40 })}
      </svg>
    `;
  }

  function renderCacheConceptSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Filtro de reglas y caché exacta y semántica en Redis">
        ${defsArrowheads('cc')}
        ${iconNode(46, 226, 250, 188, 'ico-users', 'Consultas', 'Tráfico repetido', 'online', { focused: true, iconSize: 42, titleSize: 22 })}
        ${flowEdge('M 296 320 L 358 320', 'online', 'cc-arr-online', { delay: -1.8 })}

        ${iconNode(364, 210, 272, 220, 'ico-shield', '1. Reglas Rápidas', 'Saludos · Filtros (0 tokens)', 'online', { focused: true, iconSize: 42, titleSize: 21 })}
        ${flowEdge('M 636 320 L 698 320', 'resilience', 'cc-arr-resilience', { delay: -1.35 })}

        ${iconNode(704, 210, 272, 220, 'ico-bolt', '2. Caché Exacta L1', 'Hash Redis (< 5 ms)', 'resilience', { focused: true, iconSize: 42, titleSize: 21 })}
        ${flowEdge('M 976 320 L 1038 320', 'resilience', 'cc-arr-resilience', { delay: -0.9 })}

        ${iconNode(1044, 210, 286, 220, 'ico-compass', '3. Caché Semántica L2', 'Similitud >= 0.94', 'resilience', { focused: true, iconSize: 42, titleSize: 21 })}
        ${flowEdge('M 1330 320 L 1392 320', 'ai', 'cc-arr-ai', { delay: -0.45 })}

        ${iconNode(1398, 210, 236, 220, 'ico-cpu', 'Vector + LLM', 'Solo dudas nuevas', 'ai', { focused: true, iconSize: 42, titleSize: 21 })}

        ${flowEdge('M 500 210 L 500 140', 'resilience', 'cc-arr-resilience', { delay: -1.4 })}
        ${flowEdge('M 840 210 L 840 140', 'resilience', 'cc-arr-resilience', { delay: -0.9 })}
        ${flowEdge('M 1187 210 L 1187 140', 'resilience', 'cc-arr-resilience', { delay: -0.4 })}
        ${iconNode(470, 38, 740, 98, 'ico-coins', 'Respuesta Inmediata · Ahorro de 40% a 60% en LLM', '', 'resilience', { layout: 'row', focused: true, iconSize: 34, titleSize: 21 })}

        ${iconNode(470, 514, 740, 104, 'ico-refresh', 'Invalidación Automática al Actualizar Documentos', 'EVITA RESPUESTAS DESACTUALIZADAS', 'online', { layout: 'row', glow: false, iconSize: 34, titleSize: 20 })}
      </svg>
    `;
  }

  function renderMemoryConceptSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Problema de sesiones en RAM frente a servicios stateless con Redis y NoSQL">
        ${defsArrowheads('mc2')}
        <rect x="44" y="46" width="740" height="588" rx="20" class="svg-box pain"/>
        <text x="84" y="100" font-size="25" class="svg-title">❌ Historial en Memoria RAM Local</text>
        ${iconNode(84, 146, 280, 126, 'ico-message', 'Mensaje 1', 'Inicia sesión', 'online', { layout: 'row', glow: false, iconSize: 34 })}
        ${flowEdge('M 364 209 L 434 209', 'online', 'mc2-arr-online', { delay: -1.4 })}
        ${iconNode(440, 146, 304, 126, 'ico-box', 'Réplica #1', 'Guarda en su RAM', 'online', { layout: 'row', glow: false, iconSize: 34 })}

        ${iconNode(84, 320, 280, 126, 'ico-message', 'Mensaje 2', '2 seg después', 'pain', { layout: 'row', glow: false, iconSize: 34 })}
        ${flowEdge('M 364 383 L 434 383', 'pain', 'mc2-arr-pain', { delay: -0.7 })}
        ${iconNode(440, 320, 304, 126, 'ico-alert', 'Réplica #3', 'RAM vacía / cruzada', 'pain', { layout: 'row', glow: false, iconSize: 34 })}

        ${iconNode(84, 488, 660, 106, 'ico-shuffle', 'El usuario pierde el hilo o mezcla contexto', '', 'pain', { layout: 'row', glow: false, iconSize: 34, titleSize: 20 })}

        <rect x="856" y="46" width="780" height="588" rx="20" class="svg-box resilience svg-box-focus"/>
        <text x="896" y="100" font-size="25" class="svg-title">✓ FastAPI 100% Stateless + Memoria Externa</text>
        ${iconNode(896, 146, 700, 126, 'ico-bolt', 'Redis Compartido (TTL 20m)', 'CUALQUIER RÉPLICA LEE LA SESIÓN EN < 3 MS', 'resilience', { layout: 'row', focused: true, iconSize: 38 })}
        ${iconNode(896, 308, 700, 126, 'ico-db', 'Rehidratación desde Base NoSQL', 'SI EXPIRA EN REDIS, RECUPERA SIN ERROR 404', 'online', { layout: 'row', focused: true, iconSize: 38 })}
        ${iconNode(896, 470, 700, 126, 'ico-scissors', 'Ventana Deslizante (Últimos 10 Turnos)', 'CUIDA EL PRESUPUESTO DE TOKENS EN EL PROMPT', 'ai', { layout: 'row', focused: true, iconSize: 38 })}
      </svg>
    `;
  }

  function renderResilienceConceptSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Timeouts, backoff con jitter, circuit breaker y fallback para LLMs">
        ${defsArrowheads('rc')}
        ${iconNode(60, 240, 300, 190, 'ico-bolt', 'Orquestador', 'Consulta nueva', 'online', { focused: true, iconSize: 44, titleSize: 23 })}
        ${flowEdge('M 360 335 L 470 335', 'online', 'rc-arr-online', { delay: -1.6 })}

        ${iconNode(476, 210, 360, 250, 'ico-shield', 'Circuit Breaker', '¿Proveedor sano o abierto?', 'online', { focused: true, iconSize: 48, titleSize: 24 })}

        ${flowEdge('M 836 280 L 1030 190', 'ai', 'rc-arr-ai', { delay: -1.0 })}
        ${iconNode(1038, 92, 560, 200, 'ico-cpu', 'LLM Primario', 'TIMEOUT 4.0s · BACKOFF + JITTER', 'ai', { focused: true, iconSize: 46, titleSize: 24 })}

        ${flowEdge('M 1318 292 L 1318 392', 'pain', 'rc-arr-pain', { delay: -0.5 })}
        <text x="1450" y="350" font-size="16" class="svg-mono pain">HTTP 429 / TIMEOUT</text>

        ${flowEdge('M 836 395 L 1030 485', 'resilience', 'rc-arr-resilience', { delay: -0.8 })}
        ${iconNode(1038, 398, 560, 200, 'ico-refresh', 'LLM Secundario (Fallback)', 'RESPUESTA CONTINUA SIN ERROR AL USUARIO', 'resilience', { focused: true, iconSize: 46, titleSize: 24 })}
      </svg>
    `;
  }

  function renderAuditConceptSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Desacoplamiento entre respuesta en vivo y cola asíncrona de auditoría">
        ${defsArrowheads('ac')}
        <rect x="44" y="44" width="1592" height="248" rx="18" class="svg-zone"/>
        <text x="80" y="86" font-size="19" class="svg-mono">1. CAMINO EN VIVO · SOLO LO MÍNIMO PARA RESPONDER RÁPIDO</text>
        ${iconNode(80, 114, 320, 144, 'ico-users', 'Usuario', 'Pregunta', 'online', { focused: true, iconSize: 36 })}
        ${flowEdge('M 400 186 L 494 186', 'online', 'ac-arr-online', { delay: -1.6 })}
        ${iconNode(500, 114, 360, 144, 'ico-bolt', 'Orquestador FastAPI', 'Caché + Retrieval + SSE', 'online', { focused: true, iconSize: 36 })}
        ${flowEdge('M 860 186 L 954 186', 'ai', 'ac-arr-ai', { delay: -1.05 })}
        ${iconNode(960, 114, 310, 144, 'ico-cpu', 'LLM Resiliente', 'Stream tokens', 'ai', { focused: true, iconSize: 36 })}
        ${flowEdge('M 1270 186 L 1354 186', 'resilience', 'ac-arr-resilience', { delay: -0.5 })}
        ${iconNode(1360, 114, 240, 144, 'ico-sparkles', 'Respuesta', 'Sin esperas', 'resilience', { focused: true, iconSize: 36 })}

        ${flowEdge('M 680 258 L 680 432', 'resilience', 'ac-arr-resilience', { delay: -1.3 })}
        <text x="820" y="346" font-size="16" class="svg-mono resilience">EVENTO LIGERO (NO BLOQUEA)</text>

        <rect x="44" y="368" width="1592" height="270" rx="18" class="svg-zone resilience"/>
        <text x="80" y="410" font-size="19" class="svg-mono resilience">2. CAMINO ASÍNCRONO · TRAZABILIDAD COMPLETA EN SEGUNDO PLANO</text>
        ${iconNode(360, 444, 340, 160, 'ico-inbox', 'Message Broker', 'Absorbe picos', 'resilience', { focused: true, iconSize: 40 })}
        ${flowEdge('M 700 524 L 792 524', 'resilience', 'ac-arr-resilience', { delay: -0.85 })}
        ${iconNode(798, 444, 340, 160, 'ico-gear', 'Workers Async', 'Procesan fuera de línea', 'resilience', { focused: true, iconSize: 40 })}
        ${flowEdge('M 1138 524 L 1230 524', 'ai', 'ac-arr-ai', { delay: -0.4 })}
        ${iconNode(1236, 444, 364, 160, 'ico-chart', 'Auditoría y Trazas', 'Chunks · Prompt · Latencia · Tokens', 'ai', { focused: true, iconSize: 40 })}
      </svg>
    `;
  }

  function renderMultichannelConceptSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 1680 680" role="img" aria-label="Integración multicanal mediante API Gateway y contratos estándar">
        ${defsArrowheads('mg')}
        ${iconNode(64, 88, 320, 136, 'ico-globe', 'Aplicación Web', 'Streaming SSE', 'online', { layout: 'row', focused: true, iconSize: 38 })}
        ${iconNode(64, 272, 320, 136, 'ico-phone', 'WhatsApp / Móvil', 'Adaptador Webhook', 'resilience', { layout: 'row', focused: true, iconSize: 38 })}
        ${iconNode(64, 456, 320, 136, 'ico-plug', 'Slack / Apps Internas', 'Conector REST', 'ai', { layout: 'row', focused: true, iconSize: 38 })}

        ${flowEdge('M 384 156 L 548 290', 'online', 'mg-arr-online', { delay: -1.7 })}
        ${flowEdge('M 384 340 L 548 340', 'resilience', 'mg-arr-resilience', { delay: -1.3 })}
        ${flowEdge('M 384 524 L 548 390', 'ai', 'mg-arr-ai', { delay: -0.9 })}

        ${iconNode(556, 170, 390, 340, 'ico-shield', 'API Gateway', 'AUTH JWT · RATE LIMIT · CUOTAS', 'online', { focused: true, iconSize: 54, titleSize: 28, metaSize: 15 })}
        ${flowEdge('M 946 340 L 1054 340', 'online', 'mg-arr-online', { delay: -0.5 })}

        <rect x="1062" y="88" width="554" height="504" rx="20" class="svg-zone"/>
        ${svgIcon(1092, 108, 22, 'ico-lock', 'online')}
        <text x="1124" y="128" font-size="17" class="svg-mono">RED PRIVADA · UN SOLO CEREBRO RAG</text>
        ${iconNode(1100, 168, 478, 168, 'ico-layers', 'Contratos Estándar', 'ESQUEMAS PYDANTIC UNIFICADOS', 'resilience', { layout: 'row', focused: true, iconSize: 40, titleSize: 23 })}
        ${flowEdge('M 1339 336 L 1339 384', 'online', 'mg-arr-online', { delay: -0.2 })}
        ${iconNode(1100, 390, 478, 168, 'ico-bolt', 'Backend RAG Resiliente', 'SE REUTILIZA INTACTO EN TODO CANAL', 'online', { layout: 'row', focused: true, iconSize: 40, titleSize: 23 })}
      </svg>
    `;
  }

  /* =========================================================================
     MINI-DIAGRAMAS PARA LAS 3 LÁMINAS DE CÓDIGO (SLIDES 08, 10, 12)
     ========================================================================= */

  function renderCodeFocusStreamSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 600 640" role="img" aria-label="Foco en endpoint asíncrono con búsqueda vectorial y streaming SSE">
        ${defsArrowheads('cfs')}
        ${iconNode(86, 48, 428, 144, 'ico-bolt', '1. FastAPI Async', 'POST /chat/stream · No bloqueante', 'online', { focused: true, iconSize: 40, titleSize: 22 })}
        ${flowEdge('M 300 192 L 300 250', 'resilience', 'cfs-arr-resilience', { delay: -1.3 })}
        ${iconNode(86, 256, 428, 148, 'ico-db', '2. Vector DB Async', 'await search_async(top_k=5)', 'resilience', { focused: true, iconSize: 40, titleSize: 22 })}
        ${flowEdge('M 300 404 L 300 462', 'ai', 'cfs-arr-ai', { delay: -0.6 })}
        ${iconNode(86, 468, 428, 144, 'ico-sparkles', '3. LLM Stream SSE', 'async for token -> yield', 'ai', { focused: true, iconSize: 40, titleSize: 22 })}
      </svg>
    `;
  }

  function renderCodeFocusMemorySvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 600 640" role="img" aria-label="Foco en sesiones compartidas en Redis y rehidratación NoSQL">
        ${defsArrowheads('cfm')}
        ${iconNode(86, 48, 428, 148, 'ico-box', 'Réplicas Stateless', 'Cualquier contenedor FastAPI', 'online', { focused: true, iconSize: 40, titleSize: 22 })}
        ${flowEdge('M 300 196 L 300 252', 'resilience', 'cfm-arr-resilience', { delay: -1.3 })}
        ${iconNode(86, 258, 428, 156, 'ico-bolt', 'Redis (TTL 20 min)', 'Lectura < 3ms · 3 reintentos', 'resilience', { focused: true, iconSize: 42, titleSize: 22 })}
        ${flowEdge('M 300 414 L 300 468', 'ai', 'cfm-arr-ai', { delay: -0.6 })}
        ${iconNode(86, 474, 428, 140, 'ico-db', 'Base NoSQL', 'Rehidrata últimos 10 turnos', 'ai', { focused: true, iconSize: 38, titleSize: 22 })}
      </svg>
    `;
  }

  function renderCodeFocusResilienceSvg() {
    return `
      <div class="s10-flow-stage" role="group" aria-label="Flujo de resiliencia: Corte Fail-Soft, LLM Primario y LLM Secundario">
        <svg class="tw-defs-svg" width="0" height="0" aria-hidden="true">
          ${defsArrowheads('cfr')}
        </svg>

        <div class="tw-card s10-card tone-online" style="--s10-delay: 0.15s; --s10-idx: 0;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-shield"/></svg>
          </div>
          <div class="tw-card-title">1. Corte Fail-Soft</div>
          <div class="tw-card-meta">Sin contexto ➔ fallback seguro</div>
        </div>

        <div class="s10-arrow s10-dir-down" style="--s10-delay: 0.58s;" aria-hidden="true">
          <svg viewBox="0 0 36 56" width="36" height="56">
            ${flowEdge('M 18 4 L 18 48', 'ai', 'cfr-arr-ai', { delay: -1.3 })}
          </svg>
        </div>

        <div class="tw-card s10-card tone-ai" style="--s10-delay: 0.95s; --s10-idx: 1;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-cpu"/></svg>
          </div>
          <div class="tw-card-title">2. LLM Primario</div>
          <div class="tw-card-meta">asyncio.timeout(4.0) + backoff</div>
        </div>

        <div class="s10-arrow s10-dir-down" style="--s10-delay: 1.38s;" aria-hidden="true">
          <svg viewBox="0 0 36 56" width="36" height="56">
            ${flowEdge('M 18 4 L 18 48', 'pain', 'cfr-arr-pain', { delay: -0.6 })}
          </svg>
        </div>

        <div class="tw-card s10-card tone-pain" style="--s10-delay: 1.75s; --s10-idx: 2;">
          <div class="tw-card-icon">
            <svg width="34" height="34" aria-hidden="true"><use href="#ico-refresh"/></svg>
          </div>
          <div class="tw-card-title">3. LLM Secundario</div>
          <div class="tw-card-meta">Failover automático ante 429 / caída</div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     SLIDE 16: SIGUIENTE NIVEL (ADVANCED RAG + AGENTIC RAG CON MCP)
     ========================================================================= */

  function renderEvolutionAdvancedSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 760 520" role="img" aria-label="Mejoras de precisión con Advanced RAG">
        ${defsArrowheads('eva')}
        ${iconNode(60, 26, 640, 126, 'ico-refresh', '1. Query Rewriting', 'Reescribe la duda usando el historial en Redis', 'online', { layout: 'row', focused: true, iconSize: 38, titleSize: 22 })}
        ${flowEdge('M 380 152 L 380 192', 'ai', 'eva-arr-ai', { delay: -1.4 })}
        ${iconNode(60, 198, 640, 126, 'ico-search', '2. Búsqueda Híbrida', 'Vectores semánticos + BM25 léxico (códigos/siglas)', 'ai', { layout: 'row', focused: true, iconSize: 38, titleSize: 22 })}
        ${flowEdge('M 380 324 L 380 364', 'resilience', 'eva-arr-resilience', { delay: -0.7 })}
        ${iconNode(60, 370, 640, 126, 'ico-target', '3. Reranking', 'Filtra Top-20 candidatos -> Top-5 más relevantes', 'resilience', { layout: 'row', focused: true, iconSize: 38, titleSize: 22 })}
      </svg>
    `;
  }

  function renderEvolutionAgenticSvg() {
    return `
      <svg class="diagram-svg" viewBox="0 0 760 520" role="img" aria-label="Evolución hacia Agentic RAG conectado con servidores MCP">
        ${defsArrowheads('evg')}
        ${iconNode(130, 26, 500, 134, 'ico-compass', 'Orquestador Agéntico', 'Evalúa, decide y valida evidencia', 'ai', { layout: 'row', focused: true, iconSize: 40, titleSize: 22 })}
        ${flowEdge('M 280 160 L 195 224', 'resilience', 'evg-arr-resilience', { delay: -1.3 })}
        ${flowEdge('M 480 160 L 565 224', 'online', 'evg-arr-online', { delay: -0.7 })}

        ${iconNode(36, 232, 320, 136, 'ico-search', 'Base Documental', 'Reformula si falta contexto', 'resilience', { focused: true, iconSize: 34, titleSize: 20 })}
        ${iconNode(404, 232, 320, 136, 'ico-plug', 'Servidores MCP', 'APIs y datos en tiempo real', 'online', { focused: true, iconSize: 34, titleSize: 20 })}

        ${iconNode(60, 404, 640, 96, 'ico-shield', 'Multiplica llamadas -> exige Caché, Breaker y Redis', '', 'pain', { layout: 'row', focused: true, iconSize: 32, titleSize: 19 })}
      </svg>
    `;
  }

  global.PyDayDiagrams = {
    renderHeroGraphSvg,
    renderRagAcronymStage,
    renderTwoWorldsSvg,
    renderNaiveGrowthSvg,
    renderBaseArchitectureStage,
    renderS5BottleneckStage,
    renderS5EvolvedArchStage,
    renderS6CacheFilterStage,
    renderS6EvolvedArchStage,
    renderS7MemoryConceptStage,
    renderS7EvolvedArchStage,
    renderS8FailoverConceptStage,
    renderS9FailoverArchStage,
    renderS11AuditConceptStage,
    renderS12AuditArchStage,
    renderS13MultichannelConceptStage,
    renderS14FinalArchStage,
    renderS15AdvancedCards,
    renderS15AgenticCards,
    renderProgressiveArchSvg,
    renderAsyncConceptSvg,
    renderCacheConceptSvg,
    renderMemoryConceptSvg,
    renderResilienceConceptSvg,
    renderAuditConceptSvg,
    renderMultichannelConceptSvg,
    renderCodeFocusStreamSvg,
    renderCodeFocusMemorySvg,
    renderCodeFocusResilienceSvg,
    renderEvolutionAdvancedSvg,
    renderEvolutionAgenticSvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
