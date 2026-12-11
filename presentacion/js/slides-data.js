/* Datos completos de las 16 láminas progresivas, code-stepping, tiempos y notas de orador */
(function (global) {
  'use strict';

  global.DECK_CONFIG = {
    talkTitle: 'Arquitectura Backend resiliente en Python para sistemas RAG en producción',
    speakerName: 'Jesus Rojas',
    speakerRole: 'Senior Python Backend Developer & AI Engineer',
    speakerPhoto: 'assets/img/jesus-rojas.jpg',
    linkedinHandle: '/in/jesus-rojas-python/',
    linkedinUrl: 'https://www.linkedin.com/in/jesus-rojas-python/',
    eventLabel: 'PYDAY LIMA 2026 · AULA MAGNA UTEC',
    talkMinutes: 33,
    repoUrl: 'https://jrojas-python.github.io/rag-pydaylima/',
    shortRepoUrl: 'jrojas-python.github.io/rag-pydaylima',
    githubRepoUrl: 'https://github.com/jrojas-python/rag-pydaylima',
    shortGithubRepoUrl: 'github.com/jrojas-python/rag-pydaylima'
  };

  function iconHtml(id, size, toneClass) {
    return `<svg width="${size}" height="${size}" class="${toneClass || ''}" aria-hidden="true"><use href="#${id}"/></svg>`;
  }

  function escHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightPyLine(rawLine) {
    const tokens = [];
    let i = 0;
    while (i < rawLine.length) {
      const ch = rawLine[i];
      if (ch === '#') {
        tokens.push(`<span class="tk-com">${escHtml(rawLine.slice(i))}</span>`);
        break;
      }
      if (ch === '"' || ch === "'") {
        const quote = ch;
        let j = i + 1;
        while (j < rawLine.length && rawLine[j] !== quote) {
          if (rawLine[j] === '\\') j++;
          j++;
        }
        j = Math.min(rawLine.length, j + 1);
        tokens.push(`<span class="tk-str">${escHtml(rawLine.slice(i, j))}</span>`);
        i = j;
        continue;
      }
      if (ch === '@') {
        let j = i + 1;
        while (j < rawLine.length && /[\w.]/.test(rawLine[j])) j++;
        tokens.push(`<span class="tk-num">${escHtml(rawLine.slice(i, j))}</span>`);
        i = j;
        continue;
      }
      if (/\d/.test(ch) && (i === 0 || !/\w/.test(rawLine[i - 1]))) {
        let j = i;
        while (j < rawLine.length && /[\d.]/.test(rawLine[j])) j++;
        tokens.push(`<span class="tk-num">${escHtml(rawLine.slice(i, j))}</span>`);
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < rawLine.length && /\w/.test(rawLine[j])) j++;
        const word = rawLine.slice(i, j);
        const kws = new Set(['async', 'def', 'await', 'return', 'if', 'not', 'for', 'in', 'try', 'except', 'with', 'as', 'yield']);
        if (kws.has(word)) {
          tokens.push(`<span class="tk-kw">${word}</span>`);
        } else if (rawLine[j] === '(' || /^[A-Z]/.test(word)) {
          tokens.push(`<span class="tk-fn">${word}</span>`);
        } else {
          tokens.push(escHtml(word));
        }
        i = j;
        continue;
      }
      if ('=:+-*/<>!'.includes(ch)) {
        tokens.push(`<span class="tk-op">${escHtml(ch)}</span>`);
      } else {
        tokens.push(escHtml(ch));
      }
      i++;
    }
    return tokens.join('');
  }

  function renderCodeWindow(filename, lines, activeRange, tone) {
    const hasFocus = Array.isArray(activeRange) && activeRange.length === 2;
    const rows = lines.map((line, idx) => {
      const ln = idx + 1;
      const inFocus = hasFocus && ln >= activeRange[0] && ln <= activeRange[1];
      const cls = ['code-line', hasFocus ? (inFocus ? `is-active ${tone || ''}` : 'is-dimmed') : ''].filter(Boolean).join(' ');
      return `<div class="${cls}" data-ln="${ln}"><span class="code-ln">${String(ln).padStart(2, '0')}</span><span>${highlightPyLine(line)}</span></div>`;
    }).join('');

    return `
      <div class="code-window">
        <div class="code-header">
          <div class="code-dots">
            <span class="code-dot c1"></span><span class="code-dot c2"></span><span class="code-dot c3"></span>
            <span class="code-filename" style="margin-left:10px;">${filename}</span>
          </div>
        </div>
        <div class="code-body">${rows}</div>
      </div>
    `;
  }

  function applyCodeStep(root, ranges, step, tone) {
    const activeRange = ranges[step] || null;
    const hasFocus = Array.isArray(activeRange) && activeRange.length === 2;
    root.querySelectorAll('.code-line').forEach((el) => {
      const ln = parseInt(el.dataset.ln || '0', 10);
      el.classList.remove('is-active', 'is-dimmed');
      if (tone) el.classList.remove(tone);
      if (hasFocus) {
        if (ln >= activeRange[0] && ln <= activeRange[1]) {
          el.classList.add('is-active');
          if (tone) el.classList.add(tone);
        } else {
          el.classList.add('is-dimmed');
        }
      }
    });
  }

  const SNIPPET_1 = [
    '@router.post("/chat/stream")',
    'async def chat_stream(req: ChatReq, svc: Orchestrator = Depends()):',
    '    async def event_generator():',
    '        chunks = await svc.vector_db.search_async(req.query, top_k=5)',
    '        async for token in svc.llm.stream_async(req.query, chunks):',
    '            yield f"data: {token}\\n\\n"',
    '',
    '    return StreamingResponse(',
    '        event_generator(),',
    '        media_type="text/event-stream",',
    '    )'
  ];

  const SNIPPET_2 = [
    'async def get_or_rehydrate(redis, doc_db, sid: str) -> dict:',
    '    if raw := await redis.get(f"sess:{sid}"):',
    '        return json.loads(raw)',
    '    doc = await doc_db.fetch_recent(sid, max_age_min=20)',
    '    if not doc:',
    '        return {}',
    '    state = {"history": doc["turns"][-10:], "step": doc["step"]}',
    '    for attempt in (1, 2, 3):',
    '        try:',
    '            await redis.setex(f"sess:{sid}", 1200, json.dumps(state))',
    '            return state',
    '        except RedisTimeoutError:',
    '            await asyncio.sleep(0.15 * attempt)',
    '    return state'
  ];

  const SNIPPET_3 = [
    'async def answer_resilient(query: str, chunks: list, session: dict) -> str:',
    '    if not chunks:',
    '        return safe_fallback(session)  # Fail-soft: sin contexto no llama al LLM',
    '',
    '    for attempt in range(2):',
    '        try:',
    '            async with asyncio.timeout(4.0):',
    '                return await primary_llm.generate(query, chunks)',
    '        except (TimeoutError, RateLimitError):',
    '            await asyncio.sleep(0.3 * (attempt + 1))',
    '',
    '    return await secondary_llm.generate(query, chunks)  # Failover automático'
  ];

  global.SLIDES = [
    /* =====================================================================
       BLOQUE 1: APERTURA Y FUNDAMENTOS DEL RAG (SLIDES 01 - 03)
       ===================================================================== */
    {
      id: 1,
      code: '01',
      section: '01 // INTRO',
      timeRange: '00:00 – 01:00',
      targetSec: [0, 60],
      bg: 'hero',
      title: 'Portada: Arquitectura Backend Resiliente en Python para RAG',
      steps: 1,
      stepHints: ['Saludo inicial, pregunta del tutorial y transición'],
      notes: [
        'Saludo cercano UTEC / PyDay Lima 2026 (Jesus Rojas).',
        'Pregunta a mano alzada: ¿quién armó un RAG siguiendo un tutorial o YouTube?',
        'Transición: pasar de esa PoC a un RAG productivo con cientos de miles de solicitudes.'
      ],
      render: () => `
        <div class="layout-hero">
          <div class="hero-main">
            <h1 class="hero-title">Arquitectura Backend <span class="hl-online">resiliente</span> en Python para sistemas RAG en producción</h1>
          </div>
          <div class="hero-visual">
            ${global.PyDayDiagrams.renderHeroGraphSvg()}
          </div>
          <div class="hero-footer">
            <div class="speaker-card-left">
              <div class="speaker-avatar-wrap">
                <img src="${global.DECK_CONFIG.speakerPhoto}" alt="${global.DECK_CONFIG.speakerName}" class="speaker-avatar">
              </div>
              <div>
                <div class="speaker-name">${global.DECK_CONFIG.speakerName}</div>
                <div class="speaker-role">${global.DECK_CONFIG.speakerRole}</div>
              </div>
            </div>
            <a href="${global.DECK_CONFIG.linkedinUrl}" target="_blank" rel="noopener noreferrer" class="speaker-linkedin">
              ${iconHtml('ico-linkedin', 24)}
              <span>${global.DECK_CONFIG.linkedinHandle}</span>
            </a>
          </div>
        </div>
      `
    },
    {
      id: 2,
      code: '02',
      section: '01 // FUNDAMENTOS',
      tone: 'resilience',
      timeRange: '01:00 – 03:15',
      targetSec: [60, 195],
      bg: 'clean',
      title: 'RAG: Definición, Ingesta e Inferencia',
      subtitle: 'Patrón arquitectónico que conecta el LLM con datos externos o privados inyectando contexto antes de responder.',
      steps: 4,
      inPlaceSteps: true,
      stepHints: [
        'RAG grande en el centro -> Pulsa → para revelar Retrieval, Augmented, Generation',
        'Animación lenta 1 a 1: Retrieval · Augmented · Generation -> Pulsa → para Ingesta',
        'Las letras suben y se desvanecen; aparece 1. Ingesta (Offline) -> Pulsa → para Inferencia',
        'Explicar 2. Inferencia Online (Hot Path) con el usuario esperando'
      ],
      notes: [
        'Paso 1 (RAG al centro): introducir el acrónimo sin ruido visual.',
        'Paso 2 (→, Retrieval · Augmented · Generation): definir cada palabra mientras aparecen una a una.',
        'Paso 3 (→, suben las letras y aparece Ingesta): Parte Offline (parse, chunk, embedding, index).',
        'Paso 4 (→, ilumina Inferencia): Parte Online / Hot Path con el usuario esperando.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            <div class="diagram-stack">
              <div class="diagram-layer layer-rag-intro">
                ${global.PyDayDiagrams.renderRagAcronymStage()}
              </div>
              <div class="diagram-layer layer-two-worlds">
                ${global.PyDayDiagrams.renderTwoWorldsSvg()}
              </div>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 3,
      code: '03',
      section: '01 // ESCALA REAL',
      timeRange: '03:15 – 05:30',
      targetSec: [195, 330],
      bg: 'clean',
      title: 'Del Naive RAG a Producción',
      subtitle: 'Buen inicio pero al pasar a producción surgen nuevas necesidades.',
      steps: 5,
      inPlaceSteps: true,
      onStep: (root, step) => {
        const topLane = root.querySelector('.naive-top-lane');
        if (topLane) topLane.classList.toggle('is-dimmed', step >= 1);
        for (let i = 1; i <= 4; i++) {
          const card = root.querySelector(`[data-growth-card="${i}"]`);
          const edge = root.querySelector(`[data-growth-edge="${i}"]`);
          const box = card ? card.querySelector('.svg-box') : null;
          if (!card || !edge) continue;
          const visible = step >= i;
          card.classList.toggle('is-hidden', !visible);
          card.classList.toggle('is-current', visible);
          edge.classList.toggle('is-hidden', !visible);
          edge.classList.toggle('is-current', visible);
          if (box) box.classList.toggle('svg-box-focus', visible);
        }
      },
      stepHints: [
        'Contrastar PoC (1–20 usuarios) frente a la punta del iceberg -> Pulsa → para #1',
        '1/4: Concurrencia (gestión de tráfico alto) -> Pulsa → para necesidad #2',
        '2/4: Memoria Externa fuera de RAM -> Pulsa → para necesidad #3',
        '3/4: Failover y Contingencia ante caídas externas -> Pulsa → para necesidad #4',
        '4/4: Auditoría y Trazas + Multicanal -> Pulsa → para iniciar construcción'
      ],
      notes: [
        'Naive RAG: excelente inicio para validar con 1 a 20 usuarios, pero en producción es solo la punta del iceberg.',
        '4 necesidades en pantalla (1 por 1 con →) + integraciones multicanal.',
        'Transición: construir la arquitectura productiva sumando pieza por pieza.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">${global.PyDayDiagrams.renderNaiveGrowthSvg()}</div>
        </div>
      `
    },

    /* =====================================================================
       BLOQUE 2: CONSTRUCCIÓN PROGRESIVA DE LA ARQUITECTURA (SLIDES 04 - 14)
       ===================================================================== */
    {
      id: 4,
      code: '04',
      section: '02 // PUNTO DE PARTIDA',
      timeRange: '05:30 – 07:00',
      targetSec: [330, 420],
      bg: 'clean',
      title: 'Punto de Partida: Arquitectura Básica',
      subtitle: 'Arquitectura base de un RAG simple: app Python con GUI, consulta vectorial y llamada directa al LLM.',
      steps: 1,
      stepHints: [
        'Recorrer el flujo completo: Cliente -> RAG Orchestrator -> Vector DB -> LLM -> respuesta al Cliente'
      ],
      notes: [
        'Arquitectura base de un RAG simple, sin contemplar todavía los desafíos del Slide 3.',
        'Flujo: Cliente consulta -> RAG Orchestrator (app Python + GUI) -> consulta Vector Database -> arma prompt + contexto para el LLM -> devuelve respuesta al Cliente.',
        'Sobre esta base iremos sumando cada pieza productiva paso a paso.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">${global.PyDayDiagrams.renderBaseArchitectureStage()}</div>
        </div>
      `
    },
    {
      id: 5,
      code: '05',
      section: '02 // + CONCURRENCIA',
      timeRange: '07:00 – 09:30',
      targetSec: [420, 570],
      bg: 'clean',
      title: 'Concurrencia: Gestión de tráfico y desacoplamiento',
      subtitle: 'Pasa de recibir 20 a 500 usuarios concurrentes, dónde explotará el RAG y las 3 decisiones para escalarlo.',
      steps: 5,
      inPlaceSteps: true,
      stepHints: [
        'Cuello de botella síncrono (~90% espera red, 4 workers -> <1 req/s) -> Pulsa → para Decisión 1',
        'Decisión 1/3: Frontend separado + API Asíncrona -> Pulsa → para Decisión 2',
        'Decisión 2/3: Escalar Horizontalmente (×N Réplicas) -> Pulsa → para Decisión 3',
        'Decisión 3/3: Entregar por SSE (Streaming) -> Pulsa → para evolucionar el Lienzo',
        'Evolución del Lienzo: RAG Orchestrator se divide en Frontend + RAG Orchestrator (API)'
      ],
      notes: [
        'Apertura rompiendo Slide 4: de 20 a 500 concurrentes, ¿dónde explota primero?',
        'Cuello de botella: ~90% esperando red externa; 4 workers × ~5s bloqueados (usuario #5 hace cola, #50 timeout).',
        '3 decisiones: (1) Frontend separado + API Async FastAPI, (2) ×N Réplicas + balanceador, (3) SSE = latencia percibida (evita recargas que duplican tráfico).',
        'Paso 5 (→): RAG Orchestrator se divide en Frontend (izq) + RAG Orchestrator API (der).'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            <div class="diagram-stack">
              <div class="diagram-layer layer-s5-math">
                ${global.PyDayDiagrams.renderS5BottleneckStage()}
              </div>
              <div class="diagram-layer layer-s5-arch">
                ${global.PyDayDiagrams.renderS5EvolvedArchStage()}
              </div>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 6,
      code: '06',
      section: '02 // + MEMORIA EXTERNA',
      tone: 'resilience',
      timeRange: '09:30 – 11:30',
      targetSec: [570, 690],
      bg: 'clean',
      title: 'Memoria Externa: Réplicas Stateless (Redis + NoSQL)',
      subtitle: 'Al escalar réplicas, guardar conversaciones en RAM local pierde o mezcla sesiones entre peticiones.',
      steps: 4,
      inPlaceSteps: true,
      stepHints: [
        'Falla de historial en RAM local entre réplicas -> Pulsa → para Redis Compartido',
        'Solución 1/3: Redis Compartido (TTL 20m) -> Pulsa → para Rehidratación NoSQL',
        'Solución 2/3: Rehidratación desde Base NoSQL -> Pulsa → para Ventana Deslizante',
        'Solución 3/3: Ventana Deslizante (Últimos 10 Turnos) -> Pulsa → para ver arquitectura'
      ],
      notes: [
        'Múltiples réplicas + diccionario en RAM = pérdida o cruce de conversaciones.',
        'Regla: contenedores `100% stateless` + Redis compartido + NoSQL + ventana acotada de turnos.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            ${global.PyDayDiagrams.renderS7MemoryConceptStage()}
          </div>
        </div>
      `
    },
    {
      id: 7,
      code: '07',
      section: '02 // + MEMORIA EXTERNA',
      tone: 'resilience',
      timeRange: '11:30 – 12:30',
      targetSec: [690, 750],
      bg: 'clean',
      title: 'Memoria Externa: Réplicas Stateless (Redis + NoSQL)',
      subtitle: 'Al escalar réplicas, guardar conversaciones en RAM local pierde o mezcla sesiones entre peticiones.',
      steps: 1,
      stepHints: [
        'Ver Redis Sesiones y Base NoSQL integrados de forma simétrica sobre RAG Orchestrator'
      ],
      notes: [
        'Se integran `Redis Sesiones` y `Base NoSQL` al Lienzo de Arquitectura.',
        'Contenedores `100% stateless` leyendo sesiones en < 3 ms.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            ${global.PyDayDiagrams.renderS7EvolvedArchStage()}
          </div>
        </div>
      `
    },
    {
      id: 8,
      code: '08',
      section: '02 // + FAILOVER Y CONTINGENCIA',
      tone: 'pain',
      timeRange: '12:30 – 14:30',
      targetSec: [750, 870],
      bg: 'clean',
      title: 'Failover y Contingencia ante Caídas del LLM',
      subtitle: 'Defensa por capas: failover técnico de modelos, degradación controlada sin alucinar y derivación humana.',
      steps: 4,
      inPlaceSteps: true,
      stepHints: [
        'Punto único de fallo (429/timeout o búsqueda vacía) -> Pulsa → para Capa 1',
        'Capa 1/3: Failover Técnico (LLM Primario -> Secundario) -> Pulsa → para Capa 2',
        'Capa 2/3: Degradación Controlada (Fail-Soft anti-alucinación) -> Pulsa → para Capa 3',
        'Capa 3/3: Contingencia Funcional (Derivación humana tras N fallos en Redis)'
      ],
      notes: [
        'Peso narrativo 40% Failover Técnico / 20% Degradación Controlada / 40% Contingencia Funcional.',
        'Conectar el contador de fallos consecutivos con las sesiones en Redis de las Slides 6–7.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            ${global.PyDayDiagrams.renderS8FailoverConceptStage()}
          </div>
        </div>
      `
    },
    {
      id: 9,
      code: '09',
      section: '02 // + FAILOVER Y CONTINGENCIA',
      tone: 'pain',
      timeRange: '14:30 – 15:15',
      targetSec: [870, 915],
      bg: 'clean',
      title: 'Failover y Contingencia ante Caídas del LLM',
      subtitle: 'Defensa por capas: failover técnico de modelos, degradación controlada sin alucinar y derivación humana.',
      steps: 1,
      stepHints: [
        'Ver bifurcación a LLM Primario + LLM Secundario, Fail-Soft en Orquestador y derivación humana en Frontend'
      ],
      notes: [
        'Evolución del lienzo: bifurcación desde RAG Orchestrator hacia LLM Primario y LLM Secundario.',
        'Redis Sesiones lleva además el contador de fallos consecutivos para activar la derivación.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            ${global.PyDayDiagrams.renderS9FailoverArchStage()}
          </div>
        </div>
      `
    },
    {
      id: 10,
      code: '10',
      section: '02 // EN CÓDIGO',
      tone: 'pain',
      timeRange: '15:15 – 17:00',
      targetSec: [915, 1020],
      bg: 'clean',
      title: 'Failover y Contingencia ante Caídas del LLM (En Código)',
      subtitle: 'Corte anti-alucinación si no hay contexto, timeout estricto con backoff y failover automático.',
      steps: 4,
      inPlaceSteps: true,
      onStep: (root, step) => applyCodeStep(root, [null, [2, 3], [5, 10], [12, 12]], step, ''),
      stepHints: [
        'Presentar el patrón completo en 12 líneas de Python -> Pulsa →',
        'Paso 1: corte Fail-Soft si no hay contexto RAG (líneas 2–3) -> Pulsa →',
        'Paso 2: asyncio.timeout(4.0) + backoff ante Timeout/429 (líneas 5–10) -> Pulsa →',
        'Paso 3: failover transparente al LLM secundario (línea 12)'
      ],
      notes: [
        'Paso 1: `if not chunks` evita llamar al LLM sin contexto (corta alucinaciones y suma al contador de sesión).',
        'Paso 2: `asyncio.timeout(4.0)` + backoff corto ante `TimeoutError` o `RateLimitError`.',
        'Paso 3: desvío automático a `secondary_llm.generate`.'
      ],
      render: () => `
        <div class="layout-split">
          <div class="split-left">
            <div class="glass-card split-diagram-box">
              ${global.PyDayDiagrams.renderCodeFocusResilienceSvg()}
            </div>
          </div>
          ${renderCodeWindow('resilient_llm.py', SNIPPET_3, null)}
        </div>
      `
    },
    {
      id: 11,
      code: '11',
      section: '02 // + AUDITORÍA Y TRAZAS',
      tone: 'ai',
      timeRange: '17:00 – 19:00',
      targetSec: [1020, 1140],
      bg: 'clean',
      title: 'Auditoría y Trazabilidad',
      subtitle: 'Separar el camino crítico de respuesta del registro de trazas para evitar latencia.',
      steps: 5,
      inPlaceSteps: true,
      stepHints: [
        'Camino crítico en vivo sin bloqueo -> Pulsa → para abrir el Camino Asíncrono',
        'Marco del Camino Asíncrono visible -> Pulsa → para paso 1 (Snapshot del Turno)',
        'Paso 1/3: Snapshot del Turno -> Pulsa → para paso 2 (Desacoplamiento Async)',
        'Paso 2/3: Desacoplamiento Async -> Pulsa → para paso 3 (Auditoría y Trazas)',
        'Paso 3/3: Auditoría y Trazas completa sin frenar el chat'
      ],
      notes: [
        'Separar el camino crítico de respuesta al cliente del camino de trazas (async / thread temporal o cola + workers).',
        'Snapshot liviano por turno: ruta, grounding, fallbacks y derivaciones sin configuración estática.',
        'Persistencia fail-soft: un fallo de analítica jamás frena ni tumba el chat.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            ${global.PyDayDiagrams.renderS11AuditConceptStage()}
          </div>
        </div>
      `
    },
    {
      id: 12,
      code: '12',
      section: '02 // + AUDITORÍA Y TRAZAS',
      tone: 'ai',
      timeRange: '19:00 – 20:15',
      targetSec: [1140, 1215],
      bg: 'clean',
      title: 'Auditoría y Trazabilidad',
      subtitle: 'Separar el camino crítico de respuesta del registro de trazas para evitar latencia.',
      steps: 1,
      stepHints: [
        'Ver Cola / Workers y Auditoría y Trazas integrados en segundo plano bajo RAG Orchestrator'
      ],
      notes: [
        'Evolución del lienzo: se suman Cola / Workers (Thread o Broker Async) y Auditoría y Trazas debajo del RAG Orchestrator.',
        'Simetría clara: arriba Memoria y Vector DB en el camino en vivo; abajo Failover y Auditoría asíncrona sin sumar latencia.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">
            ${global.PyDayDiagrams.renderS12AuditArchStage()}
          </div>
        </div>
      `
    },
    {
      id: 13,
      code: '13',
      section: '02 // + MULTICANAL',
      timeRange: '24:15 – 26:45',
      targetSec: [1455, 1605],
      bg: 'clean',
      title: 'Integración Multicanal',
      subtitle: 'Conectar Web, WhatsApp o apps internas al mismo cerebro RAG con contratos estándar y cuotas.',
      steps: 1,
      stepHints: [
        'Explicar contratos estándar + API Gateway (Auth, Rate Limit, Red Privada) y avanzar a la Arquitectura Final'
      ],
      notes: [
        'No acoplar el RAG a una sola pantalla: exponer contratos estándar.',
        'API Gateway: autenticación (`JWT`), cuotas/rate limit por canal y red privada.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">${global.PyDayDiagrams.renderS13MultichannelConceptStage()}</div>
        </div>
      `
    },
    {
      id: 14,
      code: '14',
      section: '02 // ARQUITECTURA COMPLETA',
      tone: 'resilience',
      timeRange: '26:45 – 29:30',
      targetSec: [1605, 1770],
      bg: 'clean',
      title: 'Arquitectura Final para producción',
      subtitle: 'Cada elemento nació para resolver un problema concreto escalado, memoria, failovers, trazabilidad o disponibilidad.',
      steps: 1,
      stepHints: ['Recorrer la Arquitectura Final de izquierda a derecha y dar paso al Siguiente Nivel'],
      notes: [
        'Foto completa limpia: cero cajas de relleno, todo nació de un problema concreto.',
        'Repaso ágil de izquierda a derecha conectando los 5 pasos construidos.',
        'Puente hacia qué evoluciones de calidad habilita esta arquitectura.'
      ],
      render: () => `
        <div class="layout-diagram">
          <div class="diagram-frame">${global.PyDayDiagrams.renderS14FinalArchStage()}</div>
        </div>
      `
    },

    /* =====================================================================
       BLOQUE 3 & 4: SIGUIENTE NIVEL (1 SLIDE) + CIERRE Y Q&A
       ===================================================================== */
    {
      id: 15,
      code: '15',
      section: '03 // SIGUIENTE NIVEL',
      tone: 'ai',
      timeRange: '29:30 – 32:00',
      targetSec: [1770, 1920],
      bg: 'clean',
      title: 'Siguiente Nivel: Advanced RAG & Agentic RAG',
      subtitle: 'Con un backend resiliente ya listo, podemos sumar mayor precisión y agentes sin colgar el sistema.',
      steps: 2,
      inPlaceSteps: true,
      stepHints: [
        'Explicar mejoras de Advanced RAG (Rewrite, Híbrida BM25, Rerank) -> Pulsa →',
        'Sumar Agentic RAG + MCP consultando APIs en vivo sobre el cimiento resiliente'
      ],
      notes: [
        'La base resiliente habilita mejoras de calidad que suman pasos y milisegundos.',
        'Izquierda: Advanced RAG (`Query Rewrite` + `Híbrida BM25/Vector` + `Reranking`).',
        'Derecha (→): Agentic RAG + `MCP` para consultar APIs en tiempo real sin colgarse.'
      ],
      render: () => `
        <div class="layout-contrast">
          <div class="glass-card contrast-col evo-adv tone-online">
            <div class="contrast-head">
              <span class="icon-badge">${iconHtml('ico-search', 26)}</span>
              <h2 class="contrast-title">Advanced RAG</h2>
            </div>
            <div class="contrast-diagram-wrap">
              ${global.PyDayDiagrams.renderS15AdvancedCards()}
            </div>
          </div>
          <div class="glass-card contrast-col evo-agent tone-ai">
            <div class="contrast-head">
              <span class="icon-badge">${iconHtml('ico-compass', 26)}</span>
              <h2 class="contrast-title">Agentic RAG + MCP</h2>
            </div>
            <div class="contrast-diagram-wrap">
              ${global.PyDayDiagrams.renderS15AgenticCards()}
            </div>
          </div>
        </div>
      `
    },
    {
      id: 16,
      code: '16',
      section: '04 // CIERRE Y Q&A',
      timeRange: '32:00 – 40:00',
      targetSec: [1920, 2400],
      bg: 'hero',
      title: '¿Preguntas? — Repositorio y Contacto',
      steps: 1,
      stepHints: ['Mensaje final (1 min), invitar a escanear el QR y abrir 7 min de Q&A'],
      notes: [
        'Mensaje final (1 min): rodear al modelo con buena ingeniería de software sostiene el sistema en producción.',
        'Invitar a escanear el QR (diagramas + código Python en GitHub) y conectar por LinkedIn.',
        'Abrir los 7 minutos de Q&A manteniendo el QR fijo en pantalla.'
      ],
      render: () => {
        const qrHtml = `<img src="assets/img/qr-rag-pydaylima.png" alt="QR Repositorio y Contacto Jesus Rojas" style="width:360px;height:360px;display:block;image-rendering:pixelated;">`;
        return `
          <div class="layout-cta" style="grid-template-columns: 1.15fr 0.85fr;">
            <div style="display:flex; flex-direction:column; gap:28px; padding-left:14px;">
              <h1 class="hero-title" style="font-size:96px;">¿Preguntas<span class="hl-online">?</span></h1>
              <div class="glass-card" style="padding:24px 30px; display:flex; flex-direction:column; gap:18px; align-self:flex-start;">
                <div class="speaker-card-left">
                  <div class="speaker-avatar-wrap">
                    <img src="${global.DECK_CONFIG.speakerPhoto}" alt="${global.DECK_CONFIG.speakerName}" class="speaker-avatar">
                  </div>
                  <div>
                    <div class="speaker-name">${global.DECK_CONFIG.speakerName}</div>
                    <div class="speaker-role">${global.DECK_CONFIG.speakerRole}</div>
                  </div>
                </div>
                <a href="${global.DECK_CONFIG.linkedinUrl}" target="_blank" rel="noopener noreferrer" class="speaker-linkedin" style="align-self:flex-start;">
                  ${iconHtml('ico-linkedin', 22)}
                  <span>${global.DECK_CONFIG.linkedinHandle}</span>
                </a>
              </div>
            </div>
            <div class="glass-card tone-online qr-panel">
              <div class="qr-frame large">${qrHtml}</div>
              <div class="qr-url">${global.DECK_CONFIG.shortRepoUrl}</div>
              <div class="qr-url" style="opacity:0.72; font-size:0.78em; margin-top:-6px;">Repo: ${global.DECK_CONFIG.shortGithubRepoUrl}</div>
            </div>
          </div>
        `;
      }
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
