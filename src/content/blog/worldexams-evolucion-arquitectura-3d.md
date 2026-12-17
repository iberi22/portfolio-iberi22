---
title: 'WorldExams: 278 días de evolución arquitectónica — de Supabase a un Campus LMS local-first con 2.138 commits'
excerpt: 'Caso de estudio forense y honesto de WorldExams / SaberParaTodos.space: 2.138 commits en 278 días (no un año), ~597,2 h estimadas con fórmula reproducible, pivotes Supabase→D1 y Stripe→Wompi, retiro de Jules, dolores reales de review externo y hoja de ruta P0/P1/P2 alineada a la filosofía SWAL.'
date: '2026-12-17'
tags: ['WorldExams', 'Svelte 5', 'Cloudflare D1', 'AI Agents', 'Architecture', 'Offline-First', 'Security', 'Multi-Agent']
draft: false
published: true
---

> **Experiencia interactiva:** explora la [línea de tiempo 3D interactiva](../../worldexams-timeline/) —12 hitos en órbita 3D, velocidad mensual Mar→Dic, panel de review externo y hoja de ruta P0/P1/P2— y prueba el producto en [saberparatodos.space](https://saberparatodos.space).

Este no es el típico post de «construí una app con IA». Es una autopsia técnica de **278 días** de trabajo real sobre **WorldExams / SaberParaTodos.space + Campus LMS**, con corte al **2026-12-17** y todos los números cuantitativos pinneados al commit `f73c57aa8c36b9d59a7882413c5907ff158290ba`. Incluye lo que funcionó, lo que se rompió, los pivotes que costaron semanas y los hallazgos que un revisor externo encontró sin maquillaje.

## 1. Propósito y modelo de negocio: gratis para aprender, licencia para administrar

WorldExams es un monorepo privado (AGPL-3.0-only) con dos superficies de producto complementarias:

- **SaberParaTodos.space** (`saberparatodos/`): PWA gratuita de práctica y exámenes por país/currículo para estudiantes y familias en **20 países hispanohablantes** (ICFES/Saber 11 en Colombia, PAES en Chile, EXANI en México, ENEM en Brasil, etc.). Astro + Svelte 5, Tailwind 4, service worker con práctica offline (IndexedDB), feedback pedagógico por opción, simulacros y módulo **Ranked** con pool reservado en D1. Al corte: **75.156 preguntas publicadas/validadas**, `3.045` bundles `MASTERY-bundle.md` y `5.163` packs JSON.
- **Campus LMS** (`apps/campus-lms/` + `/v1/campus/*`): plataforma institucional B2B multi-rol (owner/rector, docente, tesorería, acudiente, estudiante) con React 19, Vite, Tailwind 4 y Three.js. Cubre matrícula/SIMAT, asistencia, calificaciones, boletines PDF, tesorería/facturas, observador, consentimiento/privacidad, espacios, inventario, comedor, primera infancia, planeación de año escolar y portales por rol. El **tenant siempre se deriva de la sesión**, nunca de query/header/payload.
- **Capa de confianza y autonomía:** MCP experimental con OAuth 2.1/PKCE y scopes por rol (30 herramientas, tiers `academic_free`/`commercial_admin` en F16A/F16B), agente interno con bolsa de créditos IA por institución, **Campus Hub** (nodo local-first en Rust con SQLite, delta sync, copias `.wexp` cifradas AES-GCM, consola web offline, cero telemetría), `packages/salones-examen` sobre `@swal/edge-mesh`/Yjs y anclaje opcional de raíces de Merkle saladas en `swal-chain` (flag apagado por defecto).
- **Open-core:** el motor de examen (`packages/exam-engine`, TypeScript puro) tiene espejo público mínimo en `world-exams/world-exams.github.io` (snapshot de 1 commit `61755a9a2`); backend, Campus, `questions_data/`, `ranked_data/`, pipelines y docs internos quedan privados.

El modelo de negocio canónico (`docs/business/MODELO_DE_NEGOCIO.md`, actualizado 2026-12-15) es innegociable en tres principios: **estudiantes, familias y colegios oficiales verificados = $0 siempre**; día 91 sin licencia **no secuestra datos** (la operación académica manual sigue gratis); **cero cobro por alumno**. El ingreso viene de colegios privados y academias con trial universal de 90 días sin tarjeta y licencia anual por tramos (Academia $150.000 / Academia Plus $300.000 COP/año; privados desde $3.400.000 COP con alternativa año 1 de $1.200.000 + $2.200.000). En Colombia el recaudo es `wompi_cop` (links Wompi manuales para licencias; pensiones escolares directo a la cuenta Wompi del colegio con 0% comisión de plataforma); en el resto de países hispanohablantes es `assisted_international`, sin pasarela local fingida.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    ARQUITECTURA VERIFICADA (pin f73c57aa8)              │
├─────────────────────────────────────────────────────────────────────────┤
│  Estudiante/Familia            Colegio/Academia             Nodo local │
│  ┌──────────────────┐          ┌────────────────────┐      ┌──────────┐ │
│  │ SaberParaTodos   │          │ Campus LMS         │      │Campus Hub│ │
│  │ Astro+Svelte 5   │          │ React 19+Vite      │◄────►│Rust/Axum │ │
│  │ PWA offline      │          │ Tailwind 4/Three.js│      │SQLite+   │ │
│  │ @swal/edge-mesh  │          └─────────┬──────────┘      │.wexp AES │ │
│  └────────┬─────────┘                    │                 └────┬─────┘ │
│           │ /v1/packs /v1/grades         │ /v1/campus/*         │ delta │
│           ▼                              ▼                      │ sync  │
│  ┌───────────────────────────────────────────────────────────┐  │       │
│  │ Cloudflare Worker `worldexams-api` (api.saberparatodos)   │◄─┘       │
│  │ D1 `worldexams-ranked` (52 migraciones) · R2 vault ·      │          │
│  │ KV efímera · Rate Limiters · Email Sending · MCP OAuth    │          │
│  └───────────────────────────────────────────────────────────┘          │
│  Open-core público: `packages/exam-engine` (AGPL-3.0) · salones Yjs     │
└─────────────────────────────────────────────────────────────────────────┘
```

## 2. Evolución en 278 días: plan inicial vs. estado real

Primero, la precisión que suele maquillarse: **no hay «1 año» de historia git**. La ventana verificable del repositorio es del **2026-03-14** (primer commit `2a106abae`, «deploy: update landing page, remove top 10, priority to saberparatodos.space») al **2026-12-17** (`f73c57aa8`): **278 días**, 9 meses y 3 días, 279 días calendario inclusive.

### Cifras base verificadas (pin `f73c57aa8`)

| Métrica | Valor verificado |
|---|---:|
| Ventana | 278 días (`2026-03-14` → `2026-12-17`) |
| Commits totales | **2.138** (`1.744` no-merge · `394` merge) |
| Autores | 28 identidades: owner `1.413` (66,1%) · agentes/bots/cron `725` (33,9%) |
| Días activos únicos | 151 (150 con commits no-merge) |
| Sesiones (gap ≤ 2 h) | 278 · promedio 128,9 min |
| Horas estimadas | **597,2 h** realistas · **524,2 h** tope 8 h/sesión · **208,5 h** piso conservador |
| Archivos versionados | 11.321 (3.045 bundles md · 5.163 packs json · 52 migraciones SQL) |
| Tags | 548 totales (301 excluyendo `archive/*`) |

### Fórmula transparente de horas (reproducible, no nómina)

Los timestamps de git registran commits, no tiempo humano: un commit puede resumir horas de diseño y un cron puede dejar decenas de commits en minutos. Por eso el número honesto es un **rango con fórmula explícita**:

```text
Universo: commits no-merge del pin (1.744)
1) Dedupe de timestamps idénticos (lotes/scripts): 1.744 → 1.687 instantes únicos
2) Agrupar en sesiones por gap <= 7.200 s (2 h): 278 sesiones
3) Span de cada sesión = último_ts − primer_ts; suma = 388,7 h
4) Arranque por sesión = +45 min (0,75 h) × 278 = 208,5 h

Conservador (piso)  = 278 × 0,75                = 208,5 h
Base (solo span)                               = 388,7 h
Realista (span + 45 min/sesión) = 388,7 + 208,5 = 597,2 h
Sensibilidad anti-outliers:
  tope 8 h/sesión + 45 min                     = 524,2 h
  tope 12 h/sesión + 45 min                    = 542,2 h
Sesión más larga: 36,0 h (2026-09-29 → 2026-10-01, 95 commits, cadena Hermes Cron)
```

Las sesiones de 20–36 h son cadenas de automatización (campaña de feedback con Hermes Cron), no jornadas humanas continuas. Por eso el titular honesto para storytelling es **«≈ 280–600 h efectivas en 9 meses, con 151 días activos y 278 sesiones»**, declarando la fórmula; usar sólo el pico de 597 h sin advertencia sería engañoso.

### Velocidad mensual (commits totales, hora local Colombia -05)

| Mes | Commits | Sesiones | Span h | estH realista | Hito dominante |
|---|---:|---:|---:|---:|---|
| 2026-03 | 39 | 19 | 6,3 | 20,5 | Arranque del monorepo y tenanting |
| 2026-04 | 98 | 39 | 11,1 | 40,3 | Fábrica MASTERY v5.1/v5.2, Chile PAES |
| 2026-05 | 116 | 24 | 22,1 | 40,1 | v0.14.0, parser PT Brasil, exam-room |
| 2026-06 | 229 | 34 | 37,6 | 63,1 | v0.15.0, CEFR inglés A1–C2, fixes #718/#742 |
| 2026-07 | 55 | 7 | 5,8 | 11,0 | Mes valle: salones mesh-first + AI Core on-device |
| 2026-08 | 369 | 47 | 47,7 | 83,0 | Explosión multi-agente, PWA offline E2E, Xavier mesh ADR |
| 2026-09 | 520 | 33 | 146,7 | 171,5 | Ranked D1 server-authoritative, postmortem feedback |
| 2026-10 | 270 | 27 | 44,0 | 64,2 | Campaña Hermes de feedback, magic links, BR-03, ADR-008 |
| 2026-11 | 62 | 14 | 14,8 | 25,3 | Nace Campus LMS, MCP, Wompi, CI local, ADR open-core |
| 2026-12 | 380 | 34 | 52,7 | 78,2 | Modelo canónico, F01–F16, Campus Hub Rust, ADR-011 Prioridad #1 |

### Plan inicial vs. estado actual

| Dimensión | 2026-03-14 (commit `2a106abae`) | 2026-12-17 (pin `f73c57aa8`) |
|---|---|---|
| Ámbito | «Colombia product `SaberParaTodos`» + landing + `supabase/` + scripts; 2.669 archivos | Portal pan-hispánico 20 países + Campus LMS multi-rol + Campus Hub Rust + MCP + créditos IA; 11.321 archivos |
| Datos | Supabase (tablas/funciones legadas) | Cloudflare D1 `worldexams-ranked` (52 migraciones, hasta `0053`), R2, KV efímera; Supabase muerto (DNS no resuelve) y en retiro |
| Cobro | Sin modelo canónico; luego Pro/Stripe y Mercado Pago (retirados) | Gratis estudiantes/familias/oficiales; licencia anual B2B con Wompi manual o activación asistida; trial 90 días; cero cobro por alumno |
| Despliegue | GitHub Actions + preview Workers | Actions deshabilitado por presupuesto: `.github/workflows-disabled/` + `scripts/ci-local.sh`; deploys manuales con `wrangler` |
| Agentes | Plantillas Jules (`JULES_TASK.md`), GitCore, SWAL Agent | Conductor único + islas disjuntas + `delegate_task` (Muse Ember) + OpenCode Go (`deepseek-v4.1-flash`); Jules retirado el 2026-12-09 |
| Visibilidad | Monorepo privado «prelaunch» | Privado AGPL-3.0-only + open-core público mínimo (`@world-exams/exam-engine`, 1 commit limpio) con guarda pre-push |
| Posición SWAL | Proyecto en construcción | **Prioridad #1 del Cuarteto Comercial (Anillo 1)** desde ADR-011 (2026-12-12), salió de Anillo 2 (ADR-008, 2026-10-31) |
| Producto vendible | Web de práctica + bundles | PWA gratis (adquisición) + Campus LMS B2B (ingresos) + Hub local + MCP/IA |

### Los pivotes reales (con evidencia)

1. **Supabase → Cloudflare D1 (y fin del stub premium).** El primer commit ya trae `supabase/`; el vuelco es ranked server-authoritative sobre D1 (`2f17019a1`, 2026-09-26, #1506, migraciones `0001+`). `supabase/` deja de recibir commits el 2026-09-02; al 2026-11-30 el proyecto «ya no existe (DNS no resuelve)». `/v1/premium/questions` pasa de error 1101 a `503 PREMIUM_API_UNAVAILABLE` y luego a **`410 PREMIUM_API_RETIRED`** (`36b5feb0c`, 2026-12-07, #1771). F01B (2026-12-14) retira `PUBLIC_SUPABASE_*` y desacopla los componentes Svelte restantes. Hoy `supabase/` es material legacy no vigente.
2. **Stripe/Mercado Pago → Wompi manual + activación asistida.** Stripe/Pro se retira el 2026-08-20 (`ee772cfbe`); Mercado Pago aparece en el arranque de Campus (2026-11-22) y se retira por decisión del owner el 2026-12-01 (catálogo/UI fuera el 2026-12-15, F02). Wompi entra con webhook multi-tenant (`61d738169`, 2026-11-21), firma SHA-256 + reconciliación por factura (`efa185456`, `ba645d79e`, #1757). El pago online del portal de padres sigue **deshabilitado en producción** (`processPayment` devuelve error explícito en live): honestidad antes que demo bonita.
3. **GitHub Actions → CI local ($0).** Al agotarse el presupuesto de Actions (fallos en 1–3 s), el 2026-11-30 `3cd1fbe8b` mueve workflows a `.github/workflows-disabled/` y crea `scripts/ci-local.sh`, que reúne escaneo de secretos (`npm test`), validadores de contenido, lint, Vitest API+saber, tests unit, `tsc` API y `tsc`+build de `campus-lms`, con estado en `~/.swal-ci/state/worldexams.json`.
4. **Anillo 2 (hibernación) → Prioridad #1.** ADR-008 (2026-10-31) manda `worldexams` a Anillo 2; ADR-011 (2026-12-12, aprobado por BELA) lo enmienda: **Prioridad #1 SaberParaTodos.space / WorldExams Campus** en el Cuarteto Comercial, fija modelo canónico, CI local, conductor único, contrato de 4 líneas, corte de 25 min, revisión adversarial y confirma a Jules retirado. En repo lo aterriza `cf3dfaf79`. Dato para gobernanza: los commits siguieron altos durante la «hibernación» (oct 270, nov 62, dic 380), es decir, la realidad operativa se adelantó a la decisión formal.
5. **Open-core público y endurecimiento de frontera.** ADR `3b4c4794a` (2026-11-30): `world-exams/world-exams.github.io` se reemplaza por un commit limpio `61755a9a2` con sólo `packages/exam-engine`, landing, licencia/CLA y CI tests+gitleaks. Tras el incidente de un push accidental de 41 s (2026-12-07), `remote.org-origin.pushurl` queda deshabilitado, `scripts/git-hooks/public-remote-guard.sh` bloquea en `.husky/pre-push` (`dad90fa9f`) y `.gitcore/leak-policy.json` = `private`.

## 3. Agentes, herramientas y técnicas: de olas Jules a conductor único con islas disjuntas

La evolución de agentes no fue lineal; fue una selección darwiniana de procesos:

| Etapa | Agentes / identidades activas | Herramientas y técnicas |
|---|---|---|
| Mar 2026 | BeRi/beri, SWAL Agent, Security Bot | Astro/Svelte 5/Tailwind 4, Actions + preview Workers, Supabase, GitCore, plantillas Jules ya en el primer commit |
| Abr–Jun 2026 | SWAL Agent, Jean Agent, Belalcazar, iberi22, WorldExams Subagent | Olas de bundles MASTERY v5.1→v5.2, PRs por país, releases v0.13–v0.15, parser PT, exam-room context-aware, CEFR inglés |
| Jul 2026 (valle + mesh) | Belalcazar, iberi22, WorldExams Subagent, Cursor (co-autor, 11 commits) | Salones mesh-first + AI Core on-device (#877), `@swal/edge-mesh`, Yjs, fix secreto Turnstile |
| Ago 2026 | WorldExams Subagent (170), iberi22, Belalcazar, Palette/Bolt/Sentinel, Jules (ramas), Cursor | PWA service worker + Playwright E2E, Teacher Toolkit, exam-room PIN/export, P2P, SWAL Vault passkey/WebAuthn, Gemini Nano, nodo mesh Xavier ADR con `assertNoPII` |
| Sep 2026 | Brahyan, Belalcazar, iberi22, Hermes Cron, WorldExams Subagent, `opencode-go` batches | Ranked D1 (#1506), batches de contenido `opencode-go`, auditoría Claude Fable del formato, postmortem feedback, 177 tags de deploy |
| Oct 2026 | Hermes Cron (148), Brahyan, Jules bot (19), WE Cron, Claude Opus 4.8/5 (co-autores) | Campaña pedagógica cron opción por opción, Email Sending magic links, regla BR-03 sin telemetría, UK/AU configs, ADR-008 |
| Nov 2026 | Brahyan Belalcazar (100% de commits) | Bootstrap `campus-lms`, D1+R2, MCP, OAuth, Wompi, magic links, unificación migraciones, CI local, ADR open-core, reescritura de historial |
| Dic 2026 | Brahyan + **Muse Ember (`delegate_task`, worktree, PR sin merge)** + **conductor único** + **OpenCode Go (`opencode-go/deepseek-v4.1-flash`, high/max)** como gate final | Islas disjuntas, contrato de 4 líneas, corte de 25 min, `.wexp` AES-GCM, `salones-examen`, idempotencia/doble-submit, Campus Hub Rust, F01–F16, tiers MCP, índices D1, verificación adversarial |

### Lo que sí funcionó (y lo que se retiró)

- **Jules fue retirado el 2026-12-09.** Jules brilló en 2025–2026 como fuerza asíncrona por PRs (Wave 11: 10 issues → 10 PRs en <10 min; aún en octubre firmó 19 commits), pero el cuello de botella pasó a ser la coherencia entre slices, no la velocidad de PRs. El reemplazo es un **conductor único** que planifica desde T3 Code / `delegate_task`, reparte slices en worktrees con islas de archivos estrictamente disjuntas (`OWNS / MUST NOT TOUCH / DONE MEANS / HANDS BACK TO`) y usa el arnés multi-CLI del workspace (Claude Code, OpenCode, Codex) como ejecutores intercambiables, sin acoplar el proceso a un proveedor. Claude deja huella como co-autor (Opus 4.8/5, 10-01..03) y como auditor de formato (Claude Fable, `1b1bc092b`); desde `15ea01c00` (10-21) se elimina la atribución IA explícita en commits y la autoría real queda en la identidad configurada.
- **OpenCode Go + DeepSeek V4.1 Flash** se prioriza el 2026-12-17 (`887b7e311`, `5681cbbb0`) como **verificador final adversarial** del conductor: la implementación no se valida a sí misma; el gate busca romper el fix antes de aceptarlo.
- **GitCore v4.0.0 Lean** aporta el ledger `.gitcore/features.json` (45 features al pin: 13 passing / 24 implemented / 6 experimental / 2 retired) con `status`, `evidence`, `caveat` y `reality_audit`. Cuando el ledger sobre-declaró realidad (2026-12-01), se corrigió con excepción autorizada del owner (`cf210bcce`): el estado honesto vale más que el porcentaje bonito.
- **Xavier** funciona como memoria central (PRE con búsqueda focalizada antes de tocar código, POST con decisión/evidencia/pendientes) y el contexto se acota a propósito para no arrastrar patrones viejos.
- **CI local y verificación adversarial con evidencia cruda.** `bash scripts/ci-local.sh` corre gates deterministas; los agentes deben pegar las últimas 20 líneas de salida real (`N passed > 0`), no resúmenes en prosa. Para UI: preview local real ejercitada con Playwright. `REQUIRE_CAMPUS_E2E=1` evita que un E2E se salte en silencio.
- **Playwright E2E** cubre service worker/cache offline desde `be71b16fd` (2026-08-28), flujos MCP con tenant sintético, `.wexp` local Worker D1/R2, magic link y PWA. La lección de diciembre: **menos specs que se saltan y más flujos críticos verdes de verdad**.
- **Aislamiento por worktrees e islas:** cada worker tiene su worktree (`~/wt/<name>`), puerto local dedicado y rutas disjuntas; nada de builds o logs compartidos a rutas fijas. El corte duro de 25 minutos por slice fuerza a dividir antes de que un agente se atore.

## 4. Cicatrices verificadas: lo que se rompió y cómo se respondió

| Fecha | Incidente | Respuesta verificada |
|---|---|---|
| 2026-09-30 | **109 bundles (1.512 preguntas) en producción con feedback vacío** («Incorrecto.» / «Revisa el concepto.»); el validador v5.2 sólo verificaba presencia | Gate pedagógico semántico (`validate-bundles-v52.mjs` + `test-feedback-gate.mjs`, 7 casos), campaña Hermes de reparación en octubre (148 commits) y publicación de packs derivados |
| 2026-10-20 | Auditoría de estabilidad y sprint correctivo | Sprint con merges `fix/ranked-*`, `fix/score-submit-privacy`, `ci/stability-gates` |
| 2026-11-30 | **10 credenciales en el historial** de ambos repos; Actions sin presupuesto | `git-filter-repo` en privado; repo público reemplazado por `61755a9a2`; rotación confirmada por owner (12-03); CI local; `npm test` escanea secretos; husky/gitleaks |
| 2026-12-01 | **`.gitcore/features.json` sobre-declaraba realidad** (campus-lms, wompi, mcp al 100% con trabajo parcial) | Excepción del owner (`cf210bcce`): estados reales + `reality_audit`; 45 features con 13 passing / 24 implemented / 6 experimental / 2 retired |
| 2026-12-07 06:40 UTC | **Push accidental de `develop` durante 41 s** al repo público `org-origin` (1.854 commits, backend, `ranked_data/`); `main` intacto; commit colgado `66e3e26a7` | Rama borrada; gitleaks 17 hallazgos (placeholders/sandbox/nada vivo); `public-remote-guard.sh` bloqueante y no saltable; pushurl deshabilitado; `leak-policy.json` private; purga pendiente #1764 |
| 2026-12-11 | Drift de `AGENTS.md` (corte 12-07) vs producción (deploys 12-08/09/10; 1 migración pendiente `0046`) | Documentado en `WAVE5_DEPLOY_READINESS_2026-12-11.md` sin editar `AGENTS.md` fuera de isla; checklist de despliegue y bloqueantes; `0046` aplicada al 17-dic según `COBERTURA_CAMPUS_2026-12-17.md` |

Estas cicatrices son las que sostienen la credibilidad del caso de estudio: un sistema que se corrige con evidencia y no con narrativa.

## 5. Review externo independiente: 7,3/10 y los dolores sin maquillaje

Un auditor externo que no tocó el repo (sólo `git -C`, lecturas y metadatos) calificó el estado al corte así:

| Dimensión | Nota /10 | Lectura corta |
|---|---:|---|
| Claridad de propósito y modelo de negocio | 8,5 | Gratuidad estudiante/oficial, licencia institucional, sin cobro por alumno, sin secuestro de datos |
| Velocidad de ejecución y volumen | 9,0 | 2.138 commits, 151 días activos, 11.321 archivos, 5.163 packs, 52 migraciones, pivotes completos |
| Arquitectura y solidez técnica | 7,0 | Separación razonable Worker+Pages+D1+R2; penalizan concentración Cloudflare, D1 de un primario y brecha MCP↔UI |
| Seguridad y gobernanza de datos | 6,5 | Mucho bien (sesión→tenant, backups, HMAC/folios, BR-03, gitleaks), pero rate limiter fail-open, `.env.production` versionado, espejo Drive y fugas en 8 días |
| Offline-first / descentralización / soberanía | 6,5 | PWA, salones CRDT, `.wexp`, Campus Hub Rust; la mayoría de piezas descentralizadas siguen en flags off o sin verificar en producción |
| Verificabilidad y documentación | 7,5 | Cultura sobresaliente de evidencia; lastrada por deriva documental recurrente y ausencia de verificador docs↔ledger↔deploy |
| Sostenibilidad y costo | 6,5 | Disciplina $0 admirable mientras se valida, pero Workers Free + D1 sin índices + correo externo se rompe a ~50–90 instituciones activas |
| **Global** | **7,3** | **Proyecto extraordinariamente productivo y con propósito real; en transición de «válido para demo/piloto sintético acompañado» a «listo para producción autoservicio»** |

### Dolores verificados (con evidencia, no opiniones)

1. **D1 · Alta — `CAMPUS_RATE_LIMITER` fail-open.** En la API de Campus, el limitador de escritura deja pasar peticiones si falta el binding o si la cuota lanza excepción (priorizando disponibilidad sobre denegación). Contradice la regla anti-anomalía #1 del propio workspace («Nothing fails open… si no se puede leer, denegar») y está marcado como P0 para pasar a fail-closed con test de denegación y mutación. Es la deuda de seguridad más simbólica del repo.
2. **D2 · Alta — espejo accidental de Google Drive dentro del árbol.** `G?\Mi unidad\...` contiene **302,5 MiB / 11.283 archivos**, incluidos documentos personales y copias de `.env*`. Está excluido sólo por `.git/info/exclude:15` (no por `.gitignore` versionado). Un clon limpio en otra máquina no hereda la protección; IDEs, scanners y `git add -A` recorren 302 MiB.
3. **D3/D4 · Media — higiene de secretos y estado.** `apps/campus-lms/.env.production` (80 bytes, variables `VITE_*` públicas hoy) está versionado pese a `.gitignore` (force-add histórico), normalizando una práctica peligrosa. `tasks.json` raíz, ignorado, tiene **19/19 tareas `pending`** creadas 2026-12-09..11 mezclando WorldExams con tareas de otro proyecto («Halo»), y no dialoga con el ledger GitCore.
4. **D5/D6 · Media — deuda de transición y brecha MCP.** `supabase/` legacy sigue en el árbol (10 commits, último 2026-09-02) y `campus-lms` conserva `@google/genai`/`express` aunque el backend sea D1/Workers. El servidor MCP declara 30 herramientas pero la UI conoce 7 y bloquea 23 desconocidas; `CampusMcpSettingsCard` no está montada; `CAMPUS_EXPERIMENTAL_MCP` apagado (`GET /v1/mcp/campus` → 404); `INITIAL_ELECTIONS_MOCK` se inicializa en live; `aula_virtual`/`tutor_online` sin ruta API dedicada. Encender MCP sin paridad 30/30 es riesgo de fuga o demo confusa.
5. **D7 · Media-Alta — puertas humanas abiertas.** #1766 E2E real de magic link (buzón real, 5 roles); #1767 legal/NIT/revisión por abogado/RNBD y Chile con Ley 21.719 pospuesta a 2027-10-15 (no vender aún sin adaptación); #1770 pago online Wompi deshabilitado en cliente; #1769 bucket R2 `.wexp` sin evidencia operativa, copia offsite y heartbeat; #1764 purga del SHA colgado `66e3e26a7`; `BULK_API_KEY` ausente. El propio repo recomienda demo controlada con tenant sintético y no datos reales.
6. **D8 · Media — lock-in Cloudflare y cuenta Free probable.** KV 1.000 escrituras/día, 5 crons, 100 Workers; correo externo no sale en Free; D1 de un solo primario/hilo; `student_invoices`/`transactions` sin índices provocaban escaneo completo en el panel de rectoría hasta la migración `0053` (en rama, sin verificación de aplicación remota). Según el estudio `IMPACTO_CLOUDFLARE_COLEGIOS_OFICIALES.md`, Workers Free se rompe cerca de ~50–90 instituciones activas; la matrícula oficial CO (7,4 M estudiantes, 42–43 k sedes) hace insostenible el Free si se invita a escala.
7. **D9/D10/D11 · Media — deriva documental, ruido de agentes y E2E que se saltan.** `AGENTS.md` con corte desfasado, múltiples planes duplicados, ausencia de la migración `0052` en la secuencia, licencia del repo AGPL vs `campus-hub/Cargo.toml` MIT. 28 identidades de autor, 394 merges, 177 tags de deploy en sep, sesiones de 36 h por cron: infla la percepción de esfuerzo y complica la atribución. Hallazgos A1–A5/M1–M4 del 2026-12-07 muestran specs que daban verde sin probar el contrato real (`.or()`, skip silencioso); `REQUIRE_CAMPUS_E2E=1` debe ser el default.

**Veredicto honesto:** el proyecto pasa de «promesa» a «producto con base operativa», pero **aún no está listo para apertura autoservicio ni para datos reales de colegios** sin cerrar los P0. Los bloqueantes son acotados y verificables, no fallas existenciales. El propio `COBERTURA_CAMPUS_2026-12-17.md` lo reconoce: «base real para demo controlada y piloto sintético acompañado, no para apertura autoservicio».

## 6. Recomendaciones alineadas a la filosofía SWAL: dos ejes, tres niveles

La brújula SWAL tiene dos ejes: **tecnología de punta descentralizada** (local-first, edge-mesh/CRDT, sin lock-in cloud) y **gobernanza de información** (fail-closed, separación por institución, cero exposición de PII/secretos, verificabilidad). Cada recomendación lleva su verificación determinista propuesta.

> **Eje 1 · Tecnología descentralizada:** declarar Cloudflare como réplica gestionada opcional, no como único plano; Campus Hub Rust/SQLite como data plane local-first de primera clase, `.wexp` portable, `@swal/edge-mesh ^0.2.0` publicado y pilotos CRDT/Merkle verificables.
>
> **Eje 2 · Gobernanza de información:** nada falla abierto; cada control tiene test de camino de error y mutación; inventario y cifrado de PII por tenant; evidencia humana cruda antes de invitar colegios; una sola fuente de estado generada.

### P0 — Antes de invitar a cualquier colegio real o abrir autoservicio

| # | Acción | Verificación determinista |
|---|---|---|
| P0.1 | **Hacer fail-closed el rate limiter Campus** (`campus.ts:315-339`): sin `return null`; sin binding → 503 `RATE_LIMITER_UNAVAILABLE` o contador D1 atómico; `limit()` rechaza → denegar; test de error + **mutación** (revertir fix → rojo) | `vitest run ...campus-rate-limit*.test.ts` con casos binding ausente y rechazo, `N passed > 0`; mutación documentada |
| P0.2 | **Sacar `G?\Mi unidad` del árbol** a fuera de `apps/worldexams`; `.gitignore` versionado con `G*/`, `Mi unidad/`, espejos; chequeo de tamaño/archivos inesperados en `scripts/ci-local.sh` | `Get-ChildItem -Directory` sin `G?`; `ci-local.sh` falla con fixture `Mi unidad/`; `git status --ignored` limpio de espejos |
| P0.3 | **Sacar `.env.production` de git** (`git rm --cached`) y pasarlo a `[vars]`/build; ampliar `validate-secrets.sh` y gitleaks para fallar ante cualquier `.env*` rastreado salvo `.env.example` | `git ls-files '* .env*'` sólo devuelve `.env.example`; test negativo con `.env.production` rastreado sale ≠ 0 |
| P0.4 | **Cerrar evidencia humana:** ejecutar #1766 magic link real 5 roles sin skip, decisión legal/NIT #1767, plan Wompi manual vs online #1770, restore drill R2/`.wexp` + heartbeat #1769, purga GitHub Support #1764; bloquear invitaciones reales hasta checklist PASS | Runbook con salida cruda (buzón real, 5 roles, 401/200), acta legal firmada, `REQUIRE_CAMPUS_E2E=1` PASS, checklist go/no-go anexa al release |
| P0.5 | **Un solo estado de verdad generado:** eliminar `tasks.json`; `verify-status` que compare `AGENTS.md`/`features.json`/`main`/deploy; documentar secuencia migraciones (resolver `0052`) y ADR de licencia Hub (AGPL vs MIT) | `node scripts/verify-status.mjs` exit 0 en CI local; `tasks.json` ausente; ADR mergeado |

### P1 — Descentralización real, anti-lock-in y escala (30–90 días)

| # | Acción | Verificación determinista |
|---|---|---|
| P1.1 | **Campus Hub Rust como data plane local-first de primera clase:** paridad de esquema, sync delta bidireccional D1/R2 documentado, modo «solo Hub» para colegios oficiales pequeños (sin internet), export/restore portable SQLite + `.wexp` + JSON | Test de dos nodos Hub + D1 con corte de red y reconciliación; restore `.wexp` en máquina limpia; `cargo test` del Hub y E2E local verdes |
| P1.2 | **Flags apagados → producto verificable en staging:** activar `.wexp`/R2 y MCP con tenant sintético, flag por colegio y rollback; paridad UI↔servidor 30/30 generando catálogo desde servidor; montar `CampusMcpSettingsCard`; quitar `INITIAL_ELECTIONS_MOCK` de live; retirar/implementar `aula_virtual` y `tutor_online` | E2E local Worker D1/R2 + E2E MCP 5 roles; test «server tools == UI catalog» 30/30; grep de mock sin uso en live; build/typecheck verdes |
| P1.3 | **Presupuesto y cuotas Cloudflare con alertas:** Workers Paid antes de campaña oficial (correo externo + IA), aplicar/verificar `0053`, `EXPLAIN QUERY PLAN` de finanzas sin full scan, carga 10→100→1.000 instituciones, alertas 80/100%, revisar corte mensual real de bolsa IA (hoy licencia oficial vence a 10 años y concesión única por `plan:expires_at`) | `wrangler d1 migrations list --remote` sin pendientes; `EXPLAIN QUERY PLAN` usa índice por `institution_id`; simulación de costo con límites reales; test de corte mensual de bolsa |
| P1.4 | **PII por institución:** inventario de datos por tabla (incluido `agent_memories`, «sin uso» según CIERRE §3), cifrado envelope por tenant en D1/R2 con claves por institución, retención/borrado verificable, cero PII en logs/URLs/localStorage, pentest externo antes de datos reales | Tests de aislamiento entre dos colegios extendidos a IA/memoria/export; grep de PII en logs/URLs; pentest con Critical/High cerrados |
| P1.5 | **Edge-mesh/CRDT y atestación reales:** protocolo de sync de salones/Campus offline con op-log firmado, `@swal/edge-mesh` publicado con política de compatibilidad, piloto Merkle salado sin PII verificable públicamente | Convergencia CRDT multi-peer y offline→online; verificación Merkle independiente del servidor; lockfile reproducible |

### P2 — Cultura de ingeniería, evidencia y narrativa (continuo)

| # | Acción | Verificación determinista |
|---|---|---|
| P2.1 | **Presupuesto de complejidad documental:** `STATUS.json` genera `AGENTS.md`, README, `features.json` y timeline con fecha de corte automática; archivar planes duplicados; resolver AGPL vs MIT Hub | `verify-status` en CI local; `git diff` de docs generados vacío; índice docs vigente/archivado |
| P2.2 | **Higiene de agentes y commits:** normalizar identidades del owner, trailers de procedencia (`Agent:`/`Model:`/`Task:`), reducir tags automáticos (301 no-archive es ruido), limitar commits de bots directos a `main`, registrar costo/uso por sesión | Reglas en `.husky`/CI local; reporte mensual de autoría/procedencia/costo; releases semanales en vez de tags por deploy |
| P2.3 | **E2E reales y «menos pero verdes»:** magic link 5 roles, Wompi sandbox→prod, export/import `.wexp`, restore D1 y MCP OAuth allow como flujos críticos en un comando contra staging, `REQUIRE_*=1` por defecto y `--list` que falle si corre 0 | `REQUIRE_CAMPUS_E2E=1 bash scripts/ci-local.sh` con `N passed > 0` y salida cruda archivada por release; mutación de fixes de seguridad |
| P2.4 | **Narrativa honesta:** divulgar 278 días (no «1 año»), 2.138 commits, 151 días activos, 208–597 h con fórmula explícita, 75.156 preguntas, 52 migraciones, 30 herramientas MCP, Hub Rust + edge-mesh, y también los errores (109 bundles, 10 credenciales, push de 41 s, reality audit) | El post/timeline enlaza al informe forense y a hashes/fechas concretos; cifras marcadas con pin `f73c57aa8` y fecha |

### Roadmap sugerido 30 / 60 / 90 días

- **0–30 días (P0):** fail-closed limiter + mutación; sacar `G?\Mi unidad` + guarda CI; sacar `.env.production` + escaneo de rastreados; limpiar `tasks.json` y sincronizar `AGENTS.md`/`features.json`; ejecutar #1766 E2E real y decidir #1767/#1770/#1769/#1764 con checklist go/no-go. *Salida:* demo controlada y piloto sintético sin deuda de higiene; `main` fusionando F16A/F16B/AI con gate local verde.
- **31–60 días (P1):** Hub local-first con sync y modo offline; `.wexp`/MCP en staging y paridad UI 30/30; migración `0053` aplicada + índices verificados + Workers Paid + simulación de costos y corte mensual IA; inventario PII, aislamiento extendido y pentest. *Salida:* Campus Hub + D1/R2 operables en staging, costos bajo control, sin lock-in ciego.
- **61–90 días (P1.5/P2):** convergencia CRDT multi-peer y op-log firmado; piloto Merkle en `swal-chain`; E2E reales por staging en un comando; release semanal con evidencia cruda; caso de estudio público (esta timeline 3D + blog + hilo X + LinkedIn) usando el informe forense como fuente de verdad.

## 7. Explora la línea de tiempo 3D

La [timeline 3D interactiva](../../worldexams-timeline/) convierte este informe en una superficie explorable: un lienzo 3D proyectado en perspectiva con cámara orbital (`yaw`/`pitch`/`zoom` con suavizado amortiguado), una cinta spline esmeralda→cian que conecta los 12 hitos, nodos clicables con anillo activo, panel HUD de vidrio con fecha, fase, commits, horas estimadas, agentes, stack, highlight de arquitectura y dolor honesto; además de un gráfico compacto de velocidad mensual (39→380 commits, Mar–Dic) y un drawer de review externo con los ejes y recomendaciones P0/P1/P2. Sin dependencias nuevas: canvas HTML5 + Svelte 5 runes + estado 3D crudo fuera de `$state`.

- **Producto:** [saberparatodos.space](https://saberparatodos.space) — práctica gratuita, offline-first y pan-hispánica.
- **Timeline 3D:** [Abrir la experiencia interactiva](../../worldexams-timeline/).
- **Corte de evidencia:** 2026-12-17 · pin `f73c57aa8c36b9d59a7882413c5907ff158290ba` · ventana 278 días (`2026-03-14` → `2026-12-17`).

La lección de estos 278 días no es que 2.138 commits sean muchas horas: es que la credibilidad de un laboratorio de software se sostiene en **evidencia verificable y cicatrices contadas con honestidad**, no en cifras infladas. El siguiente capítulo se mide en tests rojos antes de ser verdes y en colegios reales solo cuando el checklist P0 esté completo.
