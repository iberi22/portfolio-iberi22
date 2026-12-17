<script lang="ts">
  import { onMount } from 'svelte';

  interface Milestone {
    id: string;
    date: string;
    dateEnd?: string;
    phase: string;
    title: string;
    commits: string[];
    commitCount: number;
    estHours: number;
    agents: string[];
    stack: string[];
    highlight: string;
    pain: string;
  }

  interface Vec3 {
    x: number;
    y: number;
    z: number;
  }

  interface Projected {
    x: number;
    y: number;
    z: number;
    scale: number;
  }

  interface Star {
    x: number;
    y: number;
    z: number;
    s: number;
    tw: number;
    tint: number;
  }

  interface SplinePoint extends Vec3 {
    t: number;
  }

  interface Rig {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    w: number;
    h: number;
    dpr: number;
    cx: number;
    cy: number;
    focal: number;
    cam: { yaw: number; pitch: number; zoom: number };
    zoomTarget: number;
    focus: Vec3;
    wheelAcc: number;
    wheelLast: number;
    tourLast: number;
    lastFrame: number;
    raf: number;
    nodeEls: HTMLButtonElement[];
    reduced: boolean;
  }

  interface DragState {
    id: number;
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
  }

  // Verified snapshot (pin f73c57aa8c36b9d59a7882413c5907ff158290ba, cutoff 2026-12-17)
  const MILESTONES: Milestone[] = [
    {
      id: 'm01-fundacion-tenanting',
      date: '2026-03-14',
      dateEnd: '2026-03-31',
      phase: 'Fundación',
      title: 'Arranque del monorepo privado y runtime multisitio',
      commits: ['2a106abae', '93fbcd0be', '6dbc7f6a1', 'e8cc0d0f2'],
      commitCount: 39,
      estHours: 20.5,
      agents: ['BeRi', 'SWAL Agent', 'Security Bot'],
      stack: ['Astro', 'Svelte 5', 'Tailwind v4', 'Cloudflare Workers (preview)', 'Supabase (legacy)', 'GitCore', 'Jules templates'],
      highlight: 'Primer commit 2a106abae (2026-03-14) ya prioriza saberparatodos.space; tenanting unificado y preview deploy el 2026-03-30.',
      pain: 'Supabase como base heredada, CI sobre GitHub Actions y olas Jules apenas incipientes; sin modelo de negocio canónico.'
    },
    {
      id: 'm02-fabrica-mastery',
      date: '2026-04-01',
      dateEnd: '2026-04-30',
      phase: 'Contenido',
      title: 'Fábrica de bundles MASTERY v5.1/v5.2 y expansión multi-país',
      commits: ['da3a88b61', '938a5c773', '5db01c07e', '9e0f87c02', '3b60ec3ef'],
      commitCount: 98,
      estHours: 40.3,
      agents: ['SWAL Agent', 'Jean Agent', 'iberi22', 'Belalcazar', 'dependabot'],
      stack: ['MASTERY bundles v5.1/v5.2', 'Astro', 'Supabase', 'Cloudflare', 'GitHub Actions'],
      highlight: '57 bundles para India JEE/Brasil ENEM/USA SAT-ACT/México EXANI; currículo ICFES 2026 y Chile PAES.',
      pain: 'Generación masiva por lotes sin gate pedagógico semántico todavía; múltiples PRs por país.'
    },
    {
      id: 'm03-exam-room-brasil',
      date: '2026-05-01',
      dateEnd: '2026-05-31',
      phase: 'Producto',
      title: 'Internacionalización (Brasil PT, Chile) y exam-room con contexto compartido',
      commits: ['636eba493', 'b9d407f33', '638097425', '58f22ef15'],
      commitCount: 116,
      estHours: 40.1,
      agents: ['Jean Agent', 'Belalcazar', 'iberi22'],
      stack: ['Astro', 'Svelte 5', 'Parser portugués', 'Exam-room UI adaptativa', 'Cloudflare'],
      highlight: 'Release v0.14.0; parser PT (Metadados); merge PR #238 de currículo Brasil; UI adaptativa para preguntas con contexto compartido.',
      pain: '37 merges y fixes de hidratación; dos frentes (contenido y runtime) compitiendo por atención.'
    },
    {
      id: 'm04-contexto-cefr',
      date: '2026-06-01',
      dateEnd: '2026-06-30',
      phase: 'Producto',
      title: 'Preguntas context-aware, CEFR inglés A1–C2 y estabilización de fixes',
      commits: ['3b05d4385', '69c96d869', '7c6c82a1e', '4c335c693', '2e6305e52', '6cbd2bee3'],
      commitCount: 229,
      estHours: 63.1,
      agents: ['Belalcazar', 'WorldExams Subagent', 'Jean Agent', 'iberi22'],
      stack: ['Astro', 'Svelte 5', 'CEFR A1-C2', 'Cloudflare CI', 'Playwright/Vitest'],
      highlight: 'Release v0.15.0; contexto compartido en examen y results; suites CEFR; fixes #742 y #718; country-detector con HTTPS/Chile.',
      pain: 'Fricción de CI/CD (Node 22, cache npm, token CF); bugs post-merge que exigieron subagentes.'
    },
    {
      id: 'm05-mesh-ai-core',
      date: '2026-07-01',
      dateEnd: '2026-07-31',
      phase: 'Descentralización',
      title: 'Salones mesh-first, AI Core on-device y curación de contenido',
      commits: ['d3e69f53a', 'e63280163', '41d3ce5dc', '3c9f09f3d'],
      commitCount: 55,
      estHours: 11.0,
      agents: ['Belalcazar', 'iberi22', 'WorldExams Subagent', 'Cursor (co-autor)'],
      stack: ['@swal/edge-mesh', 'Yjs', 'AI Core on-device', 'Cursor', 'Astro/Svelte'],
      highlight: 'Salones mesh-first + AI Core on-device (#877); co-autoría Cursor (11 commits, 28-jul); corrección de secreto Turnstile.',
      pain: 'Mes valle: solo 4 días activos y 55 commits; deuda de contenido y planificación local SRS/Jules.'
    },
    {
      id: 'm06-explosion-agentes-p2p',
      date: '2026-08-01',
      dateEnd: '2026-08-31',
      phase: 'Escala agentes',
      title: 'Explosión multi-agente: Teacher Toolkit, exam-room gobernanza, P2P, PWA offline y bóveda passkey',
      commits: ['0cdd6345b', 'be71b16fd', '360aea4e6', '1567c856b', '02fc1216b', 'cf0397995', '43113d74a', '2f0ff7779'],
      commitCount: 369,
      estHours: 83.0,
      agents: ['WorldExams Subagent', 'iberi22', 'Belalcazar', 'Brahyan Belalcazar', 'Palette/Bolt/Sentinel', 'Jules (ramas)', 'Cursor (co-autor)'],
      stack: ['PWA Service Worker', 'Playwright E2E', 'edge-mesh P2P', 'WebAuthn/Passkey', 'Gemini Nano', 'Supabase community', 'AGPL-3.0'],
      highlight: 'Nodo mesh Xavier con ADR y assertNoPII (0cdd6345b); PWA offline E2E; Teacher Toolkit; P2P Wi-Fi/BT/WebRTC; SWAL Vault passkey; Gemini Nano; 13 tags 0.15.1.',
      pain: '137 merges y ruido de agentes/bots; Supabase sigue como dependencia viva; hallazgos Sentinel (CSRF, IP spoofing, rate limit).'
    },
    {
      id: 'm07-ranked-d1-postmortem',
      date: '2026-09-01',
      dateEnd: '2026-09-30',
      phase: 'Datos y calidad',
      title: 'Ranked server-authoritative sobre D1, batches opencode-go y postmortem de feedback',
      commits: ['d3b5767c9', '2f17019a1', 'f010fc43b', '44caae8a3', '1b1bc092b', 'ae0b01dce', '15588613c'],
      commitCount: 520,
      estHours: 171.5,
      agents: ['Brahyan Belalcazar', 'Belalcazar', 'iberi22', 'Hermes Cron', 'WorldExams Subagent', 'Hermes Agent', 'opencode-go (batches)'],
      stack: ['Cloudflare D1', 'SQLite shim', 'Ranked', 'opencode-go', 'Hermes Cron', 'Claude Fable (auditoría)'],
      highlight: 'Ranked tipado (#1504) y server-authoritative D1 (#1506, 2f17019a1); 10 batches opencode-go (11-12 sep); auditoría Claude Fable; plan de reparación de feedback.',
      pain: 'Sobre-automatización: 177 tags de deploy en el mes; 109 bundles con feedback vacío en producción; sesiones de 36 h por cadenas de cron; doble stack Supabase+D1.'
    },
    {
      id: 'm08-campana-feedback-jules',
      date: '2026-10-01',
      dateEnd: '2026-10-31',
      phase: 'Calidad contenido',
      title: 'Campaña Hermes de feedback pedagógico, email magic links, BR-03 y Jules bot',
      commits: ['d5de41523', 'e3e14e244', 'b66caceee', '039dc42a4', 'c696206ae', 'b00535c9c', '15ea01c00'],
      commitCount: 270,
      estHours: 64.2,
      agents: ['Hermes Cron', 'Brahyan Belalcazar', 'google-labs-jules[bot]', 'WE Cron', 'Hermes Monitor', 'Claude Opus 4.8/5 (co-autor)'],
      stack: ['Validador semántico', 'Hermes Cron', 'Cloudflare Email Sending', 'BR-03 telemetría', 'GitHub Actions preview cleanup'],
      highlight: '148 commits de Hermes Cron reparando feedback opción por opción y jueces de contenido (e3e14e244); Email Sending (#1723); test BR-03 sin telemetría (#1705); UK/AU configs; 19 commits Jules bot.',
      pain: 'Trabajo correctivo masivo por cron; ADR-008 (31-oct) manda worldexams a Anillo 2 mientras el ritmo real seguía alto; atribución IA mezclada.'
    },
    {
      id: 'm09-campus-mcp-wompi-ci-local',
      date: '2026-11-01',
      dateEnd: '2026-11-30',
      phase: 'Pivote B2B',
      title: 'Nace Campus LMS (D1/R2), MCP, Wompi, CI local y ADR open-core',
      commits: ['80e11b55f', 'fba050ab9', '61d738169', '8b87e16b7', '87327367e', 'a9dce7ac2', 'efa185456', '3cd1fbe8b', '3b4c4794a'],
      commitCount: 62,
      estHours: 25.3,
      agents: ['Brahyan Belalcazar'],
      stack: ['React 19', 'Vite', 'Tailwind 4', 'Cloudflare D1', 'Cloudflare R2', 'MCP server', 'Wompi', 'CI local bash', 'Open-core público'],
      highlight: 'Bootstrap campus-lms (80e11b55f, 21-nov); CRUD /v1/campus/* D1/R2; sesión→tenant; Wompi SHA-256; magic links; CI local (3cd1fbe8b) y ADR open-core (3b4c4794a).',
      pain: 'Solo 62 commits pero altísima densidad de riesgo; 10 credenciales filtradas → reescritura de historial (30-nov); presupuesto GitHub Actions agotado; MCP/Wompi aún no productivos.'
    },
    {
      id: 'm10-epica-1772-modelo-negocio',
      date: '2026-12-01',
      dateEnd: '2026-12-07',
      phase: 'Cierre producto',
      title: 'Modelo de negocio canónico, ranked pool, backups, MCP OAuth y retiro de API premium (410)',
      commits: ['d9b340fc5', '711d02a1e', 'fd388ac4a', '5c0f3dbf0', 'a65cf3653', '935fc508c', '36b5feb0c', 'b078f425f', 'e47df5ee1'],
      commitCount: 157,
      estHours: 38.1,
      agents: ['Brahyan Belalcazar'],
      stack: ['Cloudflare D1 (0001-0025)', 'MCP OAuth 2.1/PKCE', 'Wompi checkout widget', 'Backups D1 + restore drill', 'PWA offline', 'Legal drafts CO/CL', 'v0.16.0-rc.1'],
      highlight: 'Modelo canónico (d9b340fc5); pool reservado ranked D1 (#1765); backup/restore; SIMAT persistente y boletín PDF; MCP OAuth 2.1 PKCE; 410 PREMIUM_API_RETIRED (36b5feb0c) y CIERRE_EPICA_1772.',
      pain: 'Incidente de push público de 41 s (07-dic) con SHA colgado; `CAMPUS_RATE_LIMITER` fail-open introducido el 04-dic; E2E real de magic link y legal siguen pendientes; 75.156 preguntas pero brechas por país (AR, BR, PA, GT, etc.).'
    },
    {
      id: 'm11-gestion-integral-wave5',
      date: '2026-12-08',
      dateEnd: '2026-12-11',
      phase: 'Hardening',
      title: 'Gestión integral Campus, .wexp/swal-chain, salones-examen, idempotencia y Wave 5',
      commits: ['b8ec08fdc', '0f36ad484', 'adea05285', '83d569d57', '7034904cb', '2676aaf9b', '9178fdacb', 'fbb82f41f'],
      commitCount: 161,
      estHours: 24.9,
      agents: ['Brahyan Belalcazar', 'Muse Ember (subagentes delegate_task)'],
      stack: ['AES-GCM .wexp', 'Cloudflare R2', 'swal-chain Merkle', 'LAN relay', 'MCP propuestas/rollback', 'packages/salones-examen', '@swal/edge-mesh', 'Vitest/Playwright'],
      highlight: 'Modo offline docente; export .wexp y copias servidor; anclaje Merkle salado; paquete salones-examen extraído (9178fdacb); E2E MCP prod sintético; WAVE5 readiness (5160 packs).',
      pain: 'Flags .wexp/R2/MCP apagados; 0046 pendiente en Wave5 y bucket sin evidencia; BULK_API_KEY ausente; idempotencia/doble-submit requirieron varias rondas; drift de AGENTS frente a producción.'
    },
    {
      id: 'm12-prioridad-1-campus-hub-openCode',
      date: '2026-12-12',
      dateEnd: '2026-12-17',
      phase: 'Prioridad #1',
      title: 'ADR-011 Prioridad #1, F01–F16, Campus Hub Rust, trial 90d, bóveda, superadmin 20 países y OpenCode Go',
      commits: ['cf3dfaf79', '05e747001', '8440bee4a', '4d95d94b9', 'ee9e4e6df', '43d71d1d3', '8eddb3836', '2567f6f25', 'e564c8379', '5681cbbb0', '5924599c3', '887b7e311', 'ab9b43db1', '18cd1a721', 'f73c57aa8'],
      commitCount: 62,
      estHours: 15.2,
      agents: ['Brahyan Belalcazar', 'OpenCode Go (deepseek-v4.1-flash)', 'Conductor único', 'Muse Ember (delegate_task)'],
      stack: ['Rust/Axum/SQLite (Campus Hub 0.4.0)', 'AES-GCM/PBKDF2', 'WebAuthn/Passkey', 'Google Drive sync', 'D1 0053', 'Superadmin 20 países', 'MCP tiers academic_free/commercial_admin', 'Créditos IA', '@swal/edge-mesh ^0.2.0'],
      highlight: 'ADR-011 y AGENTS/README promueven SaberParaTodos/Campus a Prioridad #1 (cf3dfaf79, 12-dic); F01–F16 en oleadas; Campus Hub Rust local-first con delta sync y backup 24/7; trial 90d pan-hispano; bóveda WebAuthn; superadmin 20 países; F16A/F16B tiers MCP; índices D1 + estudio impacto Cloudflare (f73c57aa8).',
      pain: '`G?\\Mi unidad` (302,5 MiB espejo Drive) sigue en el árbol; `tasks.json` 19/19 pending y `.env.production` versionado; limiter Campus aún fail-open; MCP apagado con UI 7/30; F16/AI/índices aún en rama feature (16 commits sobre main); cuenta Cloudflare probablemente Free; E2E real magic link, legal/NIT, Wompi online y bucket R2 sin cerrar.'
    }
  ];

  const MONTHLY = [
    { key: '2026-03', label: 'Mar', commits: 39, estH: 20.5, sessions: 19, milestoneIndex: 0 },
    { key: '2026-04', label: 'Abr', commits: 98, estH: 40.3, sessions: 39, milestoneIndex: 1 },
    { key: '2026-05', label: 'May', commits: 116, estH: 40.1, sessions: 24, milestoneIndex: 2 },
    { key: '2026-06', label: 'Jun', commits: 229, estH: 63.1, sessions: 34, milestoneIndex: 3 },
    { key: '2026-07', label: 'Jul', commits: 55, estH: 11.0, sessions: 7, milestoneIndex: 4 },
    { key: '2026-08', label: 'Ago', commits: 369, estH: 83.0, sessions: 47, milestoneIndex: 5 },
    { key: '2026-09', label: 'Sep', commits: 520, estH: 171.5, sessions: 33, milestoneIndex: 6 },
    { key: '2026-10', label: 'Oct', commits: 270, estH: 64.2, sessions: 27, milestoneIndex: 7 },
    { key: '2026-11', label: 'Nov', commits: 62, estH: 25.3, sessions: 14, milestoneIndex: 8 },
    { key: '2026-12', label: 'Dic', commits: 380, estH: 78.2, sessions: 34, milestoneIndex: 9 }
  ];

  const REVIEW_SCORES = [
    { label: 'Propósito', value: 8.5 },
    { label: 'Velocidad', value: 9.0 },
    { label: 'Arquitectura', value: 7.0 },
    { label: 'Seguridad', value: 6.5 },
    { label: 'Offline', value: 6.5 },
    { label: 'Evidencia', value: 7.5 },
    { label: 'Sostenibilidad', value: 6.5 },
    { label: 'Global', value: 7.3 }
  ];

  const REVIEW_PAINS = [
    {
      sev: 'Alta',
      title: 'Rate limiter Campus fail-open',
      detail: '`CAMPUS_RATE_LIMITER` en la API de Campus deja pasar escrituras si falta el binding o `limit()` lanza; viola la regla «nothing fails open» y está en cola P0 para pasar a fail-closed con test de mutación.'
    },
    {
      sev: 'Alta',
      title: 'Espejo Drive de 302,5 MiB dentro del árbol',
      detail: '`G?\\Mi unidad\\...` (11.283 archivos) vive en la raíz del repo, excluido sólo por `.git/info/exclude`; un clon limpio no hereda la protección y expone documentos personales/copias `.env*`.'
    },
    {
      sev: 'Media',
      title: 'Higiene de secretos y estado',
      detail: '`.env.production` versionado pese a `.gitignore`; `tasks.json` con 19/19 tareas `pending` mezclando Halo y WorldExams; deuda `supabase/` legacy y dependencias muertas.'
    },
    {
      sev: 'Media',
      title: 'Lock-in Cloudflare y cuenta Free',
      detail: 'KV 1.000 escrituras/día, 5 crons, 100 Workers; Workers Free se rompe hacia ~50–90 instituciones activas; D1 de un solo primario; escaneo completo en finanzas hasta el índice 0053 aún sin verificación remota.'
    },
    {
      sev: 'Media',
      title: 'Brecha MCP y flags apagados',
      detail: '30 herramientas en servidor vs 7 en el catálogo UI, `McpSettingsCard` sin montar, `CAMPUS_EXPERIMENTAL_MCP` off (404); `.wexp`/R2 y anclaje Merkle aún no verificados en producción.'
    },
    {
      sev: 'Media',
      title: 'Deriva documental y E2E que se saltan',
      detail: '`AGENTS.md` desfasado frente a producción, `features.json` sobre-declaró (corregido), 0052 ausente y licencia AGPL vs MIT en Hub; pendientes humanos #1766/#1767/#1770/#1769/#1764 y specs que dan verde sin probar el contrato.'
    },
    {
      sev: 'Media',
      title: 'Ruido e identidad de agentes',
      detail: '28 identidades de autor, 394 merges, 177 tags de deploy en sep y sesiones de 36 h por cadenas de cron: infla métricas de esfuerzo y dificulta la atribución.'
    }
  ];

  const REVIEW_RECS = [
    {
      tier: 'P0',
      axis: 'Gobernanza',
      label: 'Antes de invitar colegios reales o abrir autoservicio',
      items: [
        'Fail-closed real en `CAMPUS_RATE_LIMITER`: sin binding o con `limit()` rechazando → 503/429; test de camino de error + mutación (romper fix → test rojo).',
        'Higiene de árbol: sacar `G?\\Mi unidad` y `.env.production` de git, `.gitignore` versionado con espejos y guarda de tamaño/archivos raros en `scripts/ci-local.sh`.',
        'Cerrar evidencia humana: E2E real de magic link con buzón y 5 roles (#1766), decisión legal/NIT (#1767), Wompi online vs manual (#1770), restore `.wexp`/R2 + heartbeat (#1769) y purga del SHA colgado (#1764).',
        'Un solo estado de verdad generado: eliminar `tasks.json`, `verify-status` que compare `AGENTS.md` ↔ `features.json` ↔ `main` ↔ deploy, y ADR explícito de licencia del Hub.'
      ]
    },
    {
      tier: 'P1',
      axis: 'Descentralización + Gobernanza',
      label: '30–90 días: anti-lock-in, escala y PII',
      items: [
        'Campus Hub Rust como data plane local-first de primera clase: sync delta bidireccional con D1/R2, modo «solo Hub» para colegios oficiales pequeños y export/restore portable SQLite + `.wexp`; probar con corte de red y restore limpio.',
        'Encender flags en staging con tenant sintético: `.wexp`/R2 y MCP con paridad UI↔servidor 30/30 generada desde el servidor, catálogo único, `McpSettingsCard` montada y sin mocks de elecciones en live.',
        'Presupuesto y cuotas Cloudflare con alertas: Workers Paid antes de la campaña oficial, migración 0053 aplicada + `EXPLAIN QUERY PLAN` usando índice por `institution_id`, simulación 10→100→1.000 instituciones y corte mensual real de bolsa IA.',
        'Gobernanza PII por institución: inventario de datos por tabla, cifrado envelope por tenant, retención/borrado verificable, cero PII en logs/URLs/localStorage y pentest externo antes de datos reales.',
        'CRDT y atestación como capacidades reales: convergencia multi-peer y op-log firmado con Yjs/`@swal/edge-mesh` publicado (`^0.2.0`), piloto de raíz Merkle salada sin PII verificable públicamente.'
      ]
    },
    {
      tier: 'P2',
      axis: 'Cultura de evidencia',
      label: 'Continuo: ingeniería, narrativa y foco',
      items: [
        'Presupuesto de complejidad documental: `STATUS.json` como fuente generada de `AGENTS.md`, README, `features.json` y timeline; archivar planes duplicados y resolver la ambigüedad AGPL vs MIT.',
        'Higiene de agentes y commits: normalizar identidades del owner, exigir trailers de procedencia (`Agent:`/`Model:`/`Task:`), reducir tags automáticos de deploy y acotar commits de bots directos a `main`.',
        'E2E reales «menos pero verdes»: flujos críticos (magic link, Wompi sandbox, `.wexp`, restore D1, MCP OAuth) en un comando contra staging con `REQUIRE_*=1` y `--list` que falle si corre 0 tests; mantener mutación de fixes de seguridad.',
        'Narrativa honesta: contar 278 días (no «1 año»), 2.138 commits, 151 días activos, 208,5–597,2 h con fórmula explícita y las cicatrices verificadas (109 bundles, 10 credenciales, push de 41 s, reality audit).'
      ]
    }
  ];

  // --- Raw 3D geometry (plain JS objects, never proxied in Svelte $state) ---
  const DEFAULT_YAW = 0.42;
  const DEFAULT_PITCH = -0.24;
  const DEFAULT_ZOOM = 1;
  const CAM_DIST = 20;
  const FOCUS_FACTOR = 0.45;
  const GROUND_Y = -3.9;
  const NEAR_PLANE = 0.6;

  function clamp(v: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, v));
  }

  function formatHours(h: number): string {
    return Number.isInteger(h) ? h.toString() : h.toFixed(1);
  }

  function mulberry32(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildPathNodes(): Vec3[] {
    const start = Date.UTC(2026, 2, 14);
    const end = Date.UTC(2026, 11, 17);
    return MILESTONES.map((m, i) => {
      const tTime = (Date.parse(`${m.date}T00:00:00Z`) - start) / (end - start);
      const tIdx = i / (MILESTONES.length - 1);
      const t = 0.58 * tIdx + 0.42 * clamp(tTime, 0, 1);
      const x = (t - 0.5) * 19;
      const angle = t * Math.PI * 3.3 + 0.55;
      const radius = 2.75 + Math.sin(t * Math.PI * 2.6) * 0.7;
      const y = Math.sin(angle) * radius + Math.sin(t * Math.PI * 5) * 0.6;
      const z = Math.cos(angle) * radius;
      return { x, y, z };
    });
  }

  const PATH_POS: Vec3[] = buildPathNodes();

  function catmullRom(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, u: number): Vec3 {
    const u2 = u * u;
    const u3 = u2 * u;
    const f = (a: number, b: number, c: number, d: number) =>
      0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
    return {
      x: f(p0.x, p1.x, p2.x, p3.x),
      y: f(p0.y, p1.y, p2.y, p3.y),
      z: f(p0.z, p1.z, p2.z, p3.z)
    };
  }

  function buildSpline(points: Vec3[], samplesPerSegment = 26): SplinePoint[] {
    const out: SplinePoint[] = [];
    const n = points.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(n - 1, i + 2)];
      for (let j = 0; j < samplesPerSegment; j++) {
        const u = j / samplesPerSegment;
        const p = catmullRom(p0, p1, p2, p3, u);
        out.push({ x: p.x, y: p.y, z: p.z, t: (i + u) / (n - 1) });
      }
    }
    const last = points[n - 1];
    out.push({ x: last.x, y: last.y, z: last.z, t: 1 });
    return out;
  }

  const SPLINE: SplinePoint[] = buildSpline(PATH_POS);

  const STARS: Star[] = (() => {
    const rnd = mulberry32(20261217);
    const out: Star[] = [];
    for (let i = 0; i < 185; i++) {
      out.push({
        x: (rnd() - 0.5) * 64,
        y: (rnd() - 0.5) * 32,
        z: (rnd() - 0.5) * 44 + 2,
        s: 0.5 + rnd() * 1.6,
        tw: rnd() * Math.PI * 2,
        tint: rnd()
      });
    }
    return out;
  })();

  const GRID_LINES: [Vec3, Vec3][] = (() => {
    const lines: [Vec3, Vec3][] = [];
    for (let z = -10; z <= 14; z += 2) {
      lines.push([{ x: -17, y: GROUND_Y, z }, { x: 17, y: GROUND_Y, z }]);
    }
    for (let x = -17; x <= 17; x += 2.4286) {
      lines.push([{ x, y: GROUND_Y, z: -10 }, { x, y: GROUND_Y, z: 14 }]);
    }
    return lines;
  })();

  function project(rig: Rig, x: number, y: number, z: number): Projected | null {
    const fx = x - rig.focus.x;
    const fy = y - rig.focus.y;
    const fz = z - rig.focus.z;
    const cyw = Math.cos(rig.cam.yaw);
    const syw = Math.sin(rig.cam.yaw);
    const cp = Math.cos(rig.cam.pitch);
    const sp = Math.sin(rig.cam.pitch);
    const rx = fx * cyw - fz * syw;
    const rz = fx * syw + fz * cyw;
    const ry = fy * cp - rz * sp;
    const rz2 = fy * sp + rz * cp;
    const camZ = rz2 + CAM_DIST;
    if (camZ < NEAR_PLANE) return null;
    const scale = (rig.focal * rig.cam.zoom) / camZ;
    return { x: rig.cx + rx * scale, y: rig.cy - ry * scale, z: camZ, scale };
  }

  function renderScene(rig: Rig, now: number, active: number): void {
    const ctx = rig.ctx;
    const w = rig.w;
    const h = rig.h;
    ctx.setTransform(rig.dpr, 0, 0, rig.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const time = rig.reduced ? 0 : now;

    // 1. Perspective starfield
    ctx.save();
    for (const st of STARS) {
      const p = project(rig, st.x, st.y, st.z);
      if (!p) continue;
      if (p.x < -12 || p.x > w + 12 || p.y < -12 || p.y > h + 12) continue;
      const depthFade = clamp(1.35 - p.z / 44, 0.15, 1);
      const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0012 + st.tw);
      const alpha = clamp(depthFade * twinkle * (0.35 + st.tint * 0.4), 0.04, 0.78);
      const r = st.s * clamp(11 / p.z, 0.45, 1.5);
      ctx.fillStyle =
        st.tint > 0.78
          ? `rgba(103,232,249,${alpha.toFixed(3)})`
          : st.tint > 0.5
            ? `rgba(167,243,208,${alpha.toFixed(3)})`
            : `rgba(226,232,240,${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Perspective floor grid
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(16,185,129,0.11)';
    ctx.beginPath();
    for (const [a, b] of GRID_LINES) {
      const pa = project(rig, a.x, a.y, a.z);
      const pb = project(rig, b.x, b.y, b.z);
      if (!pa || !pb) continue;
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
    }
    ctx.stroke();
    ctx.restore();

    // 3. Glowing emerald -> cyan 3D spline ribbon
    const projectedSpline: (Projected | null)[] = new Array(SPLINE.length);
    for (let i = 0; i < SPLINE.length; i++) {
      const pt = SPLINE[i];
      const p = project(rig, pt.x, pt.y, pt.z);
      projectedSpline[i] =
        p && p.x > -120 && p.x < w + 120 && p.y > -120 && p.y < h + 120 ? p : null;
    }
    const traceSpline = () => {
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i < projectedSpline.length; i++) {
        const p = projectedSpline[i];
        if (!p) {
          pen = false;
          continue;
        }
        if (!pen) {
          ctx.moveTo(p.x, p.y);
          pen = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
    };
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(16,185,129,0.10)';
    ctx.lineWidth = 14;
    traceSpline();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(6,182,214,0.16)';
    ctx.lineWidth = 7;
    traceSpline();
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    const ribbon = ctx.createLinearGradient(0, rig.cy - h * 0.42, w, rig.cy + h * 0.42);
    ribbon.addColorStop(0, 'rgba(6,182,212,0.92)');
    ribbon.addColorStop(0.5, 'rgba(52,211,153,0.98)');
    ribbon.addColorStop(1, 'rgba(6,182,212,0.9)');
    ctx.strokeStyle = ribbon;
    ctx.lineWidth = 2.1;
    traceSpline();
    ctx.stroke();
    ctx.restore();

    // 4. Energy pulses travelling along the spline
    for (let k = 0; k < 4; k++) {
      const uf = (time * 0.000045 + k / 4) % 1;
      const idx = Math.min(SPLINE.length - 1, Math.floor(uf * (SPLINE.length - 1)));
      const pt = SPLINE[idx];
      const p = project(rig, pt.x, pt.y, pt.z);
      if (!p) continue;
      const depthScale = clamp(CAM_DIST / p.z, 0.5, 1.6);
      const rad = 15 * depthScale;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
      g.addColorStop(0, 'rgba(209,250,229,0.9)');
      g.addColorStop(0.35, 'rgba(52,211,153,0.45)');
      g.addColorStop(1, 'rgba(6,182,212,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. 3D node beacons, ground beams and active halo
    for (let i = 0; i < PATH_POS.length; i++) {
      const pos = PATH_POS[i];
      const p = project(rig, pos.x, pos.y, pos.z);
      if (!p) continue;
      if (p.x < -44 || p.x > w + 44 || p.y < -44 || p.y > h + 44) continue;
      const isActive = i === active;
      const depthScale = clamp(CAM_DIST / p.z, 0.55, 1.45);

      const ground = project(rig, pos.x, GROUND_Y, pos.z);
      if (ground) {
        const beam = ctx.createLinearGradient(ground.x, ground.y, p.x, p.y);
        if (isActive) {
          beam.addColorStop(0, 'rgba(52,211,153,0)');
          beam.addColorStop(0.55, 'rgba(52,211,153,0.35)');
          beam.addColorStop(1, 'rgba(110,231,183,0.85)');
        } else {
          beam.addColorStop(0, 'rgba(16,185,129,0)');
          beam.addColorStop(1, 'rgba(16,185,129,0.2)');
        }
        ctx.save();
        ctx.strokeStyle = beam;
        ctx.lineWidth = isActive ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(ground.x, ground.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      if (isActive) {
        const glowR = 36 * depthScale;
        const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
        rg.addColorStop(0, 'rgba(110,231,183,0.55)');
        rg.addColorStop(0.4, 'rgba(16,185,129,0.22)');
        rg.addColorStop(1, 'rgba(6,182,212,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        const pulse = (time * 0.00045) % 1;
        const pr = (20 + pulse * 28) * depthScale;
        ctx.strokeStyle = `rgba(110,231,183,${(0.55 * (1 - pulse)).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(52,211,153,0.8)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 24 * depthScale, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(52,211,153,0.62)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8 * depthScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function syncNodeDom(rig: Rig, active: number): void {
    for (let i = 0; i < rig.nodeEls.length; i++) {
      const el = rig.nodeEls[i];
      if (!el) continue;
      const pos = PATH_POS[i];
      const p = pos ? project(rig, pos.x, pos.y, pos.z) : null;
      if (!p || p.x < -40 || p.x > rig.w + 40 || p.y < -40 || p.y > rig.h + 40) {
        el.style.visibility = 'hidden';
        continue;
      }
      el.style.visibility = 'visible';
      const depth = p.z / CAM_DIST;
      const scale = clamp(1 / depth, 0.68, 1.3);
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      el.style.opacity = i === active ? '1' : String(clamp(1.05 / depth, 0.32, 0.86).toFixed(3));
      el.style.zIndex = String(i === active ? 60 : Math.max(16, Math.round(50 - p.z * 1.5)));
    }
  }

  // --- Reactive UI state (only the five exposed values live in Svelte $state) ---
  let activeIndex = $state(0);
  let isAutoTour = $state(false);
  let showReview = $state(false);
  let yaw = $state(DEFAULT_YAW);
  let pitch = $state(DEFAULT_PITCH);

  const activeMilestone = $derived(MILESTONES[activeIndex] ?? MILESTONES[0]);
  const activeMonthIndex = $derived(Number(activeMilestone.date.slice(5, 7)) - 3);

  // Non-reactive refs
  let stageEl: HTMLDivElement | undefined;
  let canvasEl: HTMLCanvasElement | undefined;
  let rigRef: Rig | null = null;
  let dragState: DragState | null = null;

  function selectMilestone(i: number): void {
    if (isAutoTour) isAutoTour = false;
    const n = MILESTONES.length;
    activeIndex = ((i % n) + n) % n;
  }

  function go(delta: number): void {
    if (isAutoTour) isAutoTour = false;
    const n = MILESTONES.length;
    activeIndex = (activeIndex + delta + n) % n;
  }

  function toggleAutoTour(): void {
    isAutoTour = !isAutoTour;
    if (rigRef) rigRef.tourLast = performance.now();
  }

  function resetView(): void {
    yaw = DEFAULT_YAW;
    pitch = DEFAULT_PITCH;
    if (rigRef) {
      rigRef.zoomTarget = DEFAULT_ZOOM;
      rigRef.wheelAcc = 0;
    }
  }

  function onScrub(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(value)) return;
    if (isAutoTour) isAutoTour = false;
    activeIndex = clamp(Math.round(value), 0, MILESTONES.length - 1);
  }

  function onPointerDown(event: PointerEvent): void {
    if (!stageEl) return;
    const target = event.target as HTMLElement | null;
    if (target && target.closest('button, a, input, textarea, select')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (isAutoTour) isAutoTour = false;
    dragState = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startYaw: yaw,
      startPitch: pitch
    };
    try {
      stageEl.setPointerCapture(event.pointerId);
    } catch {
      /* noop */
    }
    stageEl.classList.add('is-dragging');
    event.preventDefault();
  }

  function onPointerMove(event: PointerEvent): void {
    if (!dragState || event.pointerId !== dragState.id) return;
    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;
    yaw = dragState.startYaw + dx * 0.0065;
    pitch = clamp(dragState.startPitch - dy * 0.0045, -1.15, 0.85);
  }

  function endDrag(event: PointerEvent): void {
    if (!dragState || event.pointerId !== dragState.id) return;
    dragState = null;
    if (stageEl) {
      try {
        stageEl.releasePointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
      stageEl.classList.remove('is-dragging');
    }
  }

  function onWheel(event: WheelEvent): void {
    if (!stageEl) return;
    event.preventDefault();
    if (event.ctrlKey || event.metaKey) {
      if (!rigRef) return;
      const factor = Math.exp(-event.deltaY * 0.0015);
      rigRef.zoomTarget = clamp(rigRef.zoomTarget * factor, 0.62, 1.9);
      return;
    }
    if (isAutoTour) isAutoTour = false;
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    if (!rigRef) return;
    rigRef.wheelAcc += delta;
    if (Math.abs(rigRef.wheelAcc) > 55) {
      const now = performance.now();
      const dir = rigRef.wheelAcc > 0 ? 1 : -1;
      rigRef.wheelAcc = 0;
      if (now - rigRef.wheelLast > 110) {
        rigRef.wheelLast = now;
        activeIndex = (activeIndex + dir + MILESTONES.length) % MILESTONES.length;
      }
    }
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement | null;
    if (target) {
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    }
  }

  onMount(() => {
    if (!stageEl || !canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const nodeEls: HTMLButtonElement[] = [];
    stageEl.querySelectorAll<HTMLButtonElement>('[data-node-index]').forEach((el) => {
      const idx = Number(el.dataset.nodeIndex);
      if (Number.isFinite(idx)) nodeEls[idx] = el;
    });

    const initial = PATH_POS[activeIndex] ?? PATH_POS[0];
    const rig: Rig = {
      canvas: canvasEl,
      ctx,
      w: 0,
      h: 0,
      dpr: 1,
      cx: 0,
      cy: 0,
      focal: 1,
      cam: { yaw, pitch, zoom: DEFAULT_ZOOM },
      zoomTarget: DEFAULT_ZOOM,
      focus: {
        x: initial.x * FOCUS_FACTOR,
        y: initial.y * FOCUS_FACTOR,
        z: initial.z * FOCUS_FACTOR
      },
      wheelAcc: 0,
      wheelLast: 0,
      tourLast: 0,
      lastFrame: 0,
      raf: 0,
      nodeEls,
      reduced: typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    };
    rigRef = rig;

    const resize = () => {
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(280, rect.width);
      const h = Math.max(320, rect.height);
      rig.w = w;
      rig.h = h;
      rig.dpr = Math.min(window.devicePixelRatio || 1, 2);
      rig.canvas.width = Math.round(w * rig.dpr);
      rig.canvas.height = Math.round(h * rig.dpr);
      // Tailwind `md:absolute` overlays the HUD panel from 768px viewport upward;
      // shift the projection center left so the active node stays clear of it.
      const hudOverlay = window.innerWidth >= 768;
      rig.cx = (w - (hudOverlay ? 340 : 0)) * 0.5;
      rig.cy = h * 0.5;
      rig.focal = Math.min(w, h * 1.65) * (hudOverlay && w < 900 ? 0.44 : 0.55);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(stageEl);
    resize();

    const tick = (now: number) => {
      if (!rig) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - rig.lastFrame) / 1000 || 0.016));
      rig.lastFrame = now;

      if (isAutoTour && now - rig.tourLast > 3300) {
        rig.tourLast = now;
        activeIndex = (activeIndex + 1) % MILESTONES.length;
      }

      const kCam = 1 - Math.exp(-dt * 9);
      rig.cam.yaw += (yaw - rig.cam.yaw) * kCam;
      rig.cam.pitch += (pitch - rig.cam.pitch) * kCam;

      const kZoom = 1 - Math.exp(-dt * 7);
      rig.cam.zoom += (rig.zoomTarget - rig.cam.zoom) * kZoom;

      const target = PATH_POS[activeIndex] ?? PATH_POS[0];
      const kFocus = 1 - Math.exp(-dt * 4.2);
      rig.focus.x += (target.x * FOCUS_FACTOR - rig.focus.x) * kFocus;
      rig.focus.y += (target.y * FOCUS_FACTOR - rig.focus.y) * kFocus;
      rig.focus.z += (target.z * FOCUS_FACTOR - rig.focus.z) * kFocus;

      renderScene(rig, now, activeIndex);
      syncNodeDom(rig, activeIndex);

      rig.raf = requestAnimationFrame(tick);
    };

    rig.lastFrame = performance.now();
    rig.tourLast = rig.lastFrame;
    rig.raf = requestAnimationFrame(tick);

    stageEl.addEventListener('pointerdown', onPointerDown);
    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('pointerup', endDrag);
    stageEl.addEventListener('pointercancel', endDrag);
    stageEl.addEventListener('lostpointercapture', endDrag);
    stageEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(rig.raf);
      observer.disconnect();
      if (stageEl) {
        stageEl.removeEventListener('pointerdown', onPointerDown);
        stageEl.removeEventListener('pointermove', onPointerMove);
        stageEl.removeEventListener('pointerup', endDrag);
        stageEl.removeEventListener('pointercancel', endDrag);
        stageEl.removeEventListener('lostpointercapture', endDrag);
        stageEl.removeEventListener('wheel', onWheel);
      }
      window.removeEventListener('keydown', onKeyDown);
      rigRef = null;
    };
  });
</script>

<div class="worldexams-timeline w-full font-mono">
  <div class="window-frame overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
    <!-- macOS / Spatial Lab window header -->
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.025] px-4 py-3">
      <div class="flex min-w-0 items-center gap-3">
        <div class="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <span class="dot dot-red"></span>
          <span class="dot dot-amber"></span>
          <span class="dot dot-green"></span>
        </div>
        <span class="truncate text-[11px] text-white/70 sm:text-xs">worldexams://timeline-3d · 278d · 2,138 commits · ~524–597h</span>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" class="ctrl-btn" onclick={() => go(-1)} aria-label="Prev — hito anterior">← Prev</button>
        <button type="button" class="ctrl-btn" onclick={() => go(1)} aria-label="Next — siguiente hito">Next →</button>
        <button
          type="button"
          class="ctrl-btn"
          class:on={isAutoTour}
          aria-pressed={isAutoTour}
          onclick={toggleAutoTour}
        >
          <span class="ctrl-led" class:on={isAutoTour}></span>Auto-Tour
        </button>
        <button type="button" class="ctrl-btn" onclick={resetView}>↺ Reset 3D View</button>
        <button
          type="button"
          class="ctrl-btn"
          class:reviewOn={showReview}
          aria-pressed={showReview}
          onclick={() => (showReview = !showReview)}
        >
          ⚠ Toggle External Review
        </button>
      </div>
    </header>

    <!-- 3D stage + glass HUD -->
    <div class="relative">
      <div
        class="stage relative h-[420px] touch-none select-none overflow-hidden sm:h-[500px] lg:h-[600px]"
        bind:this={stageEl}
        role="group"
        tabindex="0"
        aria-label="Línea de tiempo 3D interactiva de WorldExams: arrastra para orbitar la cámara, usa la rueda o las flechas izquierda y derecha para volar entre los 12 hitos"
      >
        <canvas bind:this={canvasEl} class="absolute inset-0 block h-full w-full" aria-hidden="true"></canvas>

        <!-- 3D-projected interactive milestone nodes -->
        {#each MILESTONES as m, i (m.id)}
          <button
            type="button"
            class="milestone-node"
            class:is-active={activeIndex === i}
            data-node-index={i}
            aria-label={`Hito ${i + 1} de 12: ${m.phase} — ${m.title} (${m.date})`}
            aria-current={activeIndex === i ? 'step' : undefined}
            onclick={() => selectMilestone(i)}
          >
            <span class="node-ring" aria-hidden="true"></span>
            <span class="node-dot" aria-hidden="true"></span>
            <span class="node-tag">
              <span class="node-num">{String(i + 1).padStart(2, '0')}</span>
              <span class="node-phase">{m.phase}</span>
            </span>
          </button>
        {/each}

        <!-- Top-left spatial HUD -->
        <div class="pointer-events-none absolute left-3 top-3 z-40 flex flex-col gap-1.5">
          <div class="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/25 bg-black/45 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-emerald-300 backdrop-blur-md">
            <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"></span>
            Spatial Lab · {String(activeIndex + 1).padStart(2, '0')}/12
          </div>
          <div class="text-[10px] text-white/45">yaw {yaw.toFixed(2)} · pitch {pitch.toFixed(2)}</div>
          <div class="hidden text-[10px] text-white/35 sm:block">drag orbit · wheel / ← → fly · ctrl+wheel zoom</div>
        </div>

        <div class="pointer-events-none absolute bottom-3 left-3 z-40 hidden text-[10px] text-white/35 md:block">
          pin f73c57aa8 · corte 2026-12-17 · 12 hitos
        </div>
      </div>

      <!-- Glassmorphism HUD detail panel -->
      <aside
        class="hud-panel border-t border-white/10 bg-[#07100e]/95 p-4 md:absolute md:right-4 md:top-4 md:z-40 md:w-[330px] md:max-h-[calc(100%-2rem)] md:overflow-y-auto md:rounded-2xl md:border md:border-emerald-400/20 md:bg-[#06100d]/70 md:shadow-2xl md:backdrop-blur-xl"
        aria-live="polite"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-cyan-300">
            {activeMilestone.phase}
          </span>
          <span class="text-[10px] text-white/40">{String(activeIndex + 1).padStart(2, '0')}/12</span>
        </div>

        <div class="mt-2 text-[10px] text-white/45">
          {activeMilestone.date}{#if activeMilestone.dateEnd} → {activeMilestone.dateEnd}{/if}
        </div>
        <h3 class="mt-1 text-sm font-bold leading-snug text-white">{activeMilestone.title}</h3>

        <div class="mt-3 grid grid-cols-2 gap-2">
          <div class="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
            <div class="text-[9px] uppercase tracking-[0.18em] text-white/35">Commits</div>
            <div class="text-lg font-bold leading-tight text-emerald-300">{activeMilestone.commitCount}</div>
          </div>
          <div class="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
            <div class="text-[9px] uppercase tracking-[0.18em] text-white/35">Est. Hours</div>
            <div class="text-lg font-bold leading-tight text-cyan-300">{formatHours(activeMilestone.estHours)} h</div>
          </div>
        </div>

        <div class="mt-3 space-y-1.5">
          <div class="text-[9px] uppercase tracking-[0.18em] text-white/35">Architecture Highlight</div>
          <p class="text-[11px] leading-relaxed text-white/70">{activeMilestone.highlight}</p>
        </div>

        <div class="mt-3 space-y-1.5">
          <div class="text-[9px] uppercase tracking-[0.18em] text-white/35">Tech Stack</div>
          <div class="flex flex-wrap gap-1">
            {#each activeMilestone.stack as tech}
              <span class="stack-pill">{tech}</span>
            {/each}
          </div>
        </div>

        <div class="mt-3 space-y-1.5">
          <div class="text-[9px] uppercase tracking-[0.18em] text-white/35">Agents / Tools</div>
          <div class="flex flex-wrap gap-1">
            {#each activeMilestone.agents as agent}
              <span class="agent-pill">{agent}</span>
            {/each}
          </div>
        </div>

        <div class="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[0.06] p-2.5">
          <div class="text-[9px] uppercase tracking-[0.18em] text-amber-300/80">Honest Pain / External Review Note</div>
          <p class="mt-1 text-[11px] leading-relaxed text-amber-100/75">{activeMilestone.pain}</p>
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-1">
          {#each activeMilestone.commits.slice(0, 4) as hash}
            <span class="hash-pill">{hash}</span>
          {/each}
          {#if activeMilestone.commits.length > 4}
            <span class="text-[9px] text-white/35">+{activeMilestone.commits.length - 4}</span>
          {/if}
        </div>
      </aside>
    </div>

    <!-- Timeline scrubber / fly control -->
    <div class="flex flex-wrap items-center gap-3 border-t border-white/10 bg-black/30 px-4 py-3">
      <span class="text-[10px] uppercase tracking-[0.2em] text-white/35">Fly</span>
      <input
        type="range"
        min="0"
        max={MILESTONES.length - 1}
        step="1"
        value={activeIndex}
        oninput={onScrub}
        class="timeline-range min-w-[140px] flex-1"
        aria-label="Recorrer la línea de tiempo 3D entre los 12 hitos"
        aria-valuetext={`Hito ${activeIndex + 1} de 12: ${activeMilestone.phase}, ${activeMilestone.date}`}
      />
      <div class="flex items-center gap-2 text-[10px] text-white/50">
        <span class="text-emerald-300">{String(activeIndex + 1).padStart(2, '0')}/12</span>
        <span>·</span>
        <span>{activeMilestone.date}</span>
        <span class="hidden sm:inline">· {activeMilestone.commitCount} commits · ~{formatHours(activeMilestone.estHours)} h</span>
      </div>
    </div>

    <!-- Bottom analytics tabs: monthly velocity + external review -->
    <div class="border-t border-white/10 bg-black/35">
      <div class="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            class="tab-btn"
            class:is-active={!showReview}
            aria-pressed={!showReview}
            onclick={() => (showReview = false)}
          >
            Velocidad mensual
          </button>
          <button
            type="button"
            class="tab-btn"
            class:is-active={showReview}
            aria-pressed={showReview}
            onclick={() => (showReview = true)}
          >
            Review externo &amp; Filosofía SWAL
          </button>
        </div>
        <span class="text-[10px] text-white/35">fuente: informe forense read-only · pin f73c57aa8</span>
      </div>

      <div class="p-4 pt-3">
        {#if showReview}
          <div class="entry-scan space-y-3">
            <div class="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2.5">
              <span class="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                Review externo · 7.3/10
              </span>
              <p class="min-w-[200px] flex-1 text-[11px] leading-relaxed text-white/60">
                Alta velocidad y ambición real; en transición de «promesa» a «producto con base operativa». Listo para demo
                controlada y piloto sintético acompañado — no para autoservicio ni datos reales de colegios hasta cerrar los P0.
              </p>
            </div>

            <div class="grid gap-3 xl:grid-cols-[1.05fr_1.45fr]">
              <div class="space-y-3">
                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <h4 class="text-[10px] uppercase tracking-[0.18em] text-emerald-300">Dolores verificados · sin maquillaje</h4>
                  <ul class="mt-2 space-y-2">
                    {#each REVIEW_PAINS as pain}
                      <li class="text-[11px] leading-relaxed text-white/60">
                        <span class="sev-badge" class:sevHigh={pain.sev === 'Alta'} class:sevMed={pain.sev !== 'Alta'}>{pain.sev}</span>
                        <strong class="text-white/85">{pain.title}:</strong> {pain.detail}
                      </li>
                    {/each}
                  </ul>
                </div>

                <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {#each REVIEW_SCORES as score}
                    <div class="rounded-lg border border-white/10 bg-white/[0.02] px-2.5 py-2">
                      <div class="text-[9px] uppercase tracking-[0.12em] text-white/35">{score.label}</div>
                      <div
                        class="text-sm font-bold"
                        class:text-emerald-300={score.value >= 8}
                        class:text-cyan-300={score.value >= 7 && score.value < 8}
                        class:text-amber-300={score.value < 7}
                      >
                        {score.value.toFixed(1)}
                      </div>
                    </div>
                  {/each}
                </div>
              </div>

              <div class="space-y-3">
                <div class="grid gap-2 sm:grid-cols-2">
                  <div class="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-3">
                    <div class="text-[9px] uppercase tracking-[0.16em] text-emerald-300">Eje 1 · Tecnología descentralizada</div>
                    <p class="mt-1 text-[11px] leading-relaxed text-white/60">
                      Local-first, edge-mesh/CRDT y sin lock-in cloud: Campus Hub Rust como data plane real, `.wexp` portable,
                      salones Yjs y anclaje Merkle verificable.
                    </p>
                  </div>
                  <div class="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-3">
                    <div class="text-[9px] uppercase tracking-[0.16em] text-cyan-300">Eje 2 · Gobernanza de información</div>
                    <p class="mt-1 text-[11px] leading-relaxed text-white/60">
                      Fail-closed, aislamiento por institución, cero PII/secretos y verificabilidad determinista: nada prometido
                      sin test, evidencia cruda o restore comprobado.
                    </p>
                  </div>
                </div>

                {#each REVIEW_RECS as rec}
                  <div class="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                    <div class="flex flex-wrap items-center gap-2">
                      <span
                        class="tier-badge"
                        class:tierP0={rec.tier === 'P0'}
                        class:tierP1={rec.tier === 'P1'}
                        class:tierP2={rec.tier === 'P2'}
                      >
                        {rec.tier}
                      </span>
                      <span class="text-xs font-bold text-white/85">{rec.label}</span>
                      <span class="ml-auto text-[9px] uppercase tracking-[0.14em] text-white/35">{rec.axis}</span>
                    </div>
                    <ul class="mt-2 space-y-1.5">
                      {#each rec.items as item}
                        <li class="flex gap-1.5 text-[11px] leading-relaxed text-white/60">
                          <span class="mt-[0.15rem] text-[9px] text-emerald-400/80">▸</span>
                          <span>{item}</span>
                        </li>
                      {/each}
                    </ul>
                  </div>
                {/each}
              </div>
            </div>
          </div>
        {:else}
          <div class="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div class="shrink-0 space-y-1.5 lg:w-64">
              <div class="text-[10px] uppercase tracking-[0.18em] text-emerald-300">Velocidad mensual · Mar → Dic 2026</div>
              <div class="flex items-baseline gap-2">
                <span class="text-2xl font-bold text-white">2,138</span>
                <span class="text-[10px] text-white/45">commits totales</span>
              </div>
              <div class="text-[10px] leading-relaxed text-white/45">
                597.2 h realistas (span + 45 min/sesión)<br />
                524.2 h tope 8 h · 208.5 h piso conservador
              </div>
              <p class="text-[10px] leading-relaxed text-white/35">
                Pico: sep 520 commits · valle: jul 55 (4 días activos). Click en una barra para saltar al hito.
              </p>
            </div>

            <div class="min-w-0 flex-1">
              <div class="grid grid-cols-10 items-end gap-1 sm:gap-2">
                {#each MONTHLY as m, i (m.key)}
                  <button
                    type="button"
                    class="month-col"
                    class:is-current={activeMonthIndex === i}
                    onclick={() => selectMilestone(m.milestoneIndex)}
                    title={`${m.label} 2026 · ${m.commits} commits · ${m.sessions} sesiones · ${formatHours(m.estH)} h estimadas`}
                    aria-label={`${m.label} 2026: ${m.commits} commits, ${formatHours(m.estH)} horas estimadas. Ir al hito`}
                  >
                    <span class="month-val">{m.commits}</span>
                    <span class="month-bar-wrap">
                      <span class="month-bar" style={`height:${Math.max(5, Math.round((m.commits / 520) * 100))}%`}></span>
                    </span>
                    <span class="month-name">{m.label}</span>
                    <span class="month-hours">{formatHours(m.estH)}h</span>
                  </button>
                {/each}
              </div>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .window-frame {
    background:
      radial-gradient(120% 80% at 10% 0%, rgba(16, 185, 129, 0.08), transparent 45%),
      radial-gradient(100% 70% at 95% 10%, rgba(6, 182, 212, 0.07), transparent 40%),
      #050908;
    box-shadow:
      0 32px 90px -24px rgba(0, 0, 0, 0.55),
      0 0 0 1px rgba(255, 255, 255, 0.03),
      inset 0 1px 0 rgba(255, 255, 255, 0.06);
  }

  .dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 999px;
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25);
  }
  .dot-red { background: #ff5f57; }
  .dot-amber { background: #febc2e; }
  .dot-green { background: #28c840; }

  .ctrl-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.035);
    color: rgba(245, 245, 220, 0.72);
    border-radius: 8px;
    padding: 0.32rem 0.6rem;
    font-family: inherit;
    font-size: 10px;
    line-height: 1.2;
    letter-spacing: 0.04em;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 180ms ease, color 180ms ease, background 180ms ease, box-shadow 180ms ease;
  }
  .ctrl-btn:hover {
    border-color: rgba(52, 211, 153, 0.45);
    color: #d1fae5;
    background: rgba(16, 185, 129, 0.1);
  }
  .ctrl-btn:focus-visible {
    outline: 2px solid rgba(52, 211, 153, 0.7);
    outline-offset: 2px;
  }
  .ctrl-btn.on {
    border-color: rgba(52, 211, 153, 0.6);
    background: rgba(16, 185, 129, 0.16);
    color: #6ee7b7;
    box-shadow: 0 0 18px rgba(16, 185, 129, 0.18);
  }
  .ctrl-btn.reviewOn {
    border-color: rgba(251, 191, 36, 0.55);
    background: rgba(251, 191, 36, 0.12);
    color: #fcd34d;
  }
  .ctrl-led {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.25);
  }
  .ctrl-led.on {
    background: #34d399;
    box-shadow: 0 0 8px #34d399;
  }

  .stage {
    background: radial-gradient(circle at 50% 35%, #0b1a17 0%, #050b0a 48%, #020403 100%);
    cursor: grab;
  }
  .stage.is-dragging {
    cursor: grabbing;
  }
  .stage:focus-visible {
    outline: 2px solid rgba(52, 211, 153, 0.45);
    outline-offset: -2px;
  }
  .stage::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 15;
    pointer-events: none;
    background: radial-gradient(ellipse at center, transparent 46%, rgba(0, 0, 0, 0.55) 100%);
  }

  .milestone-node {
    position: absolute;
    left: 0;
    top: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    visibility: hidden;
    will-change: transform, opacity;
    transform: translate3d(-200px, -200px, 0);
  }
  .milestone-node:focus-visible {
    outline: none;
  }
  .milestone-node:focus-visible .node-ring {
    opacity: 0.75;
    border-color: rgba(167, 243, 216, 0.6);
  }
  .node-dot {
    position: relative;
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: radial-gradient(circle at 35% 35%, #d1fae5, #34d399 55%, #059669);
    box-shadow: 0 0 10px rgba(52, 211, 153, 0.65);
    transition: transform 200ms ease;
  }
  .milestone-node:hover .node-dot {
    transform: scale(1.35);
  }
  .node-ring {
    position: absolute;
    width: 30px;
    height: 30px;
    border-radius: 999px;
    border: 1px solid rgba(52, 211, 153, 0);
    opacity: 0;
    pointer-events: none;
    transition: opacity 220ms ease, border-color 220ms ease;
  }
  .milestone-node.is-active .node-ring {
    opacity: 1;
    border-color: rgba(110, 231, 183, 0.85);
    box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.12), 0 0 24px rgba(16, 185, 129, 0.35);
    animation: nodeRing 2.4s ease-in-out infinite;
  }
  .milestone-node.is-active .node-dot {
    width: 11px;
    height: 11px;
    background: radial-gradient(circle at 35% 35%, #ffffff, #6ee7b7 45%, #10b981);
    box-shadow: 0 0 18px rgba(110, 231, 183, 0.95), 0 0 40px rgba(6, 182, 212, 0.5);
  }
  .node-tag {
    position: absolute;
    left: 50%;
    bottom: calc(100% - 2px);
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.14rem 0.42rem;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(3, 7, 6, 0.78);
    backdrop-filter: blur(8px);
    font-family: inherit;
    font-size: 9px;
    line-height: 1.2;
    white-space: nowrap;
    color: rgba(255, 255, 255, 0.55);
    opacity: 0;
    pointer-events: none;
    transition: opacity 180ms ease, border-color 180ms ease;
  }
  .milestone-node:hover .node-tag,
  .milestone-node:focus-visible .node-tag {
    opacity: 1;
  }
  .milestone-node.is-active .node-tag {
    opacity: 1;
    border-color: rgba(52, 211, 153, 0.35);
  }
  .node-num {
    color: #6ee7b7;
    font-weight: 700;
  }
  .node-phase {
    color: rgba(255, 255, 255, 0.7);
  }
  .milestone-node:not(.is-active) .node-phase {
    display: none;
  }
  .milestone-node:hover .node-phase,
  .milestone-node:focus-visible .node-phase {
    display: inline;
  }

  .hud-panel {
    scrollbar-width: thin;
    scrollbar-color: rgba(52, 211, 153, 0.25) transparent;
  }
  .hud-panel::-webkit-scrollbar {
    width: 5px;
  }
  .hud-panel::-webkit-scrollbar-thumb {
    background: rgba(52, 211, 153, 0.25);
    border-radius: 999px;
  }

  .stack-pill {
    display: inline-flex;
    align-items: center;
    border-radius: 999px;
    border: 1px solid rgba(16, 185, 129, 0.22);
    background: rgba(16, 185, 129, 0.08);
    padding: 0.12rem 0.45rem;
    font-family: inherit;
    font-size: 9px;
    line-height: 1.35;
    color: #6ee7b7;
  }
  .agent-pill {
    display: inline-flex;
    align-items: center;
    border-radius: 6px;
    border: 1px solid rgba(6, 182, 212, 0.22);
    background: rgba(6, 182, 212, 0.08);
    padding: 0.12rem 0.42rem;
    font-family: inherit;
    font-size: 9px;
    line-height: 1.35;
    color: #67e8f9;
  }
  .hash-pill {
    display: inline-flex;
    border-radius: 5px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.03);
    padding: 0.1rem 0.35rem;
    font-family: inherit;
    font-size: 9px;
    color: rgba(255, 255, 255, 0.45);
  }

  .timeline-range {
    -webkit-appearance: none;
    appearance: none;
    height: 4px;
    border-radius: 999px;
    background: linear-gradient(90deg, rgba(16, 185, 129, 0.55), rgba(6, 182, 212, 0.55));
    outline: none;
    cursor: pointer;
  }
  .timeline-range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: radial-gradient(circle at 35% 35%, #ffffff, #6ee7b7 50%, #10b981);
    border: 1px solid rgba(255, 255, 255, 0.6);
    box-shadow: 0 0 12px rgba(52, 211, 153, 0.8);
    cursor: grab;
  }
  .timeline-range::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: #34d399;
    border: 1px solid rgba(255, 255, 255, 0.6);
    box-shadow: 0 0 12px rgba(52, 211, 153, 0.8);
    cursor: grab;
  }
  .timeline-range:focus-visible {
    box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.2);
  }

  .tab-btn {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.025);
    color: rgba(255, 255, 255, 0.5);
    border-radius: 999px;
    padding: 0.3rem 0.7rem;
    font-family: inherit;
    font-size: 10px;
    line-height: 1.2;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: border-color 180ms ease, color 180ms ease, background 180ms ease;
  }
  .tab-btn:hover {
    color: rgba(255, 255, 255, 0.85);
    border-color: rgba(52, 211, 153, 0.35);
  }
  .tab-btn:focus-visible {
    outline: 2px solid rgba(52, 211, 153, 0.7);
    outline-offset: 2px;
  }
  .tab-btn.is-active {
    border-color: rgba(52, 211, 153, 0.5);
    background: rgba(16, 185, 129, 0.14);
    color: #6ee7b7;
  }

  .month-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 3px;
    min-width: 0;
    height: 146px;
    padding: 0;
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.45);
    font-family: inherit;
    cursor: pointer;
    transition: color 180ms ease;
  }
  .month-col:hover {
    color: #d1fae5;
  }
  .month-col:focus-visible {
    outline: 2px solid rgba(52, 211, 153, 0.7);
    outline-offset: 2px;
    border-radius: 6px;
  }
  .month-val {
    font-size: 9px;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .month-bar-wrap {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: 100%;
    height: 86px;
  }
  .month-bar {
    display: block;
    width: 68%;
    max-width: 24px;
    min-width: 8px;
    border-radius: 4px 4px 2px 2px;
    background: linear-gradient(180deg, rgba(52, 211, 153, 0.38), rgba(6, 182, 212, 0.22));
    border: 1px solid rgba(52, 211, 153, 0.22);
    border-bottom: 0;
    transform-origin: bottom;
    transition: transform 200ms ease, background 200ms ease, box-shadow 200ms ease;
  }
  .month-col:hover .month-bar {
    transform: scaleX(1.12);
    background: linear-gradient(180deg, rgba(52, 211, 153, 0.6), rgba(6, 182, 212, 0.35));
  }
  .month-col.is-current .month-bar {
    background: linear-gradient(180deg, #6ee7b7 0%, #10b981 55%, #06b6d4 100%);
    border-color: rgba(167, 243, 208, 0.65);
    box-shadow: 0 0 18px rgba(16, 185, 129, 0.35);
  }
  .month-col.is-current {
    color: #ecfdf5;
  }
  .month-col.is-current .month-val {
    color: #a7f3d0;
    font-weight: 700;
  }
  .month-name {
    font-size: 9px;
    line-height: 1;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  .month-hours {
    display: none;
    font-size: 8px;
    line-height: 1;
    color: rgba(103, 232, 249, 0.55);
  }
  @media (min-width: 640px) {
    .month-hours {
      display: block;
    }
  }

  .sev-badge {
    display: inline-flex;
    align-items: center;
    margin-right: 0.35rem;
    border-radius: 4px;
    padding: 0.05rem 0.32rem;
    font-family: inherit;
    font-size: 8px;
    font-weight: 700;
    line-height: 1.5;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  .sevHigh {
    background: rgba(248, 113, 113, 0.14);
    border: 1px solid rgba(248, 113, 113, 0.3);
    color: #fca5a5;
  }
  .sevMed {
    background: rgba(251, 191, 36, 0.12);
    border: 1px solid rgba(251, 191, 36, 0.28);
    color: #fcd34d;
  }
  .tier-badge {
    display: inline-flex;
    align-items: center;
    border-radius: 5px;
    padding: 0.1rem 0.4rem;
    font-family: inherit;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }
  .tierP0 {
    background: rgba(248, 113, 113, 0.12);
    border: 1px solid rgba(248, 113, 113, 0.3);
    color: #fca5a5;
  }
  .tierP1 {
    background: rgba(251, 191, 36, 0.12);
    border: 1px solid rgba(251, 191, 36, 0.3);
    color: #fcd34d;
  }
  .tierP2 {
    background: rgba(6, 182, 212, 0.12);
    border: 1px solid rgba(6, 182, 212, 0.3);
    color: #67e8f9;
  }

  @keyframes nodeRing {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.18); }
  }

  @media (prefers-reduced-motion: reduce) {
    .milestone-node.is-active .node-ring {
      animation: none;
    }
  }
</style>
