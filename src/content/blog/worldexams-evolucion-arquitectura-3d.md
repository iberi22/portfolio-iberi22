---
title: 'WorldExams: 278 días de evolución arquitectónica — de prototipos cloud a una plataforma educativa edge + local-first con 2.138 commits'
excerpt: 'Caso de estudio de WorldExams / SaberParaTodos.space: 278 días (mar–dic 2026), 2.138 commits, 151 días activos, ~524–597 h estimadas con fórmula reproducible, 66,1% autoría humana / 33,9% asistida por agentes, pivotes de arquitectura, orquestación multi-agente determinista y principios SWAL de gobernanza de datos.'
titleEn: 'WorldExams: 278 Days of Architectural Evolution — from Cloud Prototypes to an Edge + Local-First Education Platform in 2,138 Commits'
excerptEn: 'Case study of WorldExams / SaberParaTodos.space: 278 days (Mar–Dec 2026), 2,138 commits, 151 active days, an estimated ~524–597 h using a reproducible formula, 66.1% human authorship / 33.9% agent-assisted, architecture pivots, deterministic multi-agent orchestration, and SWAL data-governance principles. (Article in Spanish.)'
date: '2026-12-17'
tags: ['WorldExams', 'Svelte 5', 'Cloudflare D1', 'AI Agents', 'Architecture', 'Offline-First', 'Security', 'Multi-Agent']
draft: false
published: true
---

> **Experiencia interactiva:** explora la [línea de tiempo 3D interactiva](../../worldexams-timeline/) —12 hitos en órbita 3D, velocidad mensual Mar→Dic, principios y lecciones de arquitectura SWAL— y prueba el producto en [saberparatodos.space](https://saberparatodos.space).

Este no es el típico post de «construí una app con IA». Es un caso de estudio de **278 días** de trabajo real sobre **WorldExams / SaberParaTodos.space + Campus LMS**, con corte al **2026-12-17** y todos los números cuantitativos verificados contra el historial git. Incluye lo que funcionó, lo que se rompió, los pivotes que costaron semanas y las lecciones de arquitectura que hoy aplico a cualquier sistema educativo a escala. No es un plano replicable del producto: es la narrativa de ingeniería detrás de las decisiones.

## 1. Propósito: plataforma educativa abierta y solución institucional

WorldExams es un monorepo privado (AGPL-3.0-only) con dos superficies de producto complementarias y una capa de confianza local-first:

- **SaberParaTodos.space**: plataforma educativa abierta y gratuita para estudiantes y familias en **20 países hispanohablantes** (ICFES/Saber 11 en Colombia, PAES en Chile, EXANI en México, ENEM en Brasil, etc.). PWA con práctica offline (IndexedDB), feedback pedagógico por opción, simulacros y modo **Ranked** con pool reservado en el edge. Stack: Astro + Svelte 5, Tailwind 4. Al corte: **75.156 preguntas publicadas/validadas**, `3.045` bundles `MASTERY` y `5.163` packs JSON.
- **Campus LMS (solución institucional multi-rol)**: plataforma para colegios y academias con portales por rol (rectoría/owner, docente, tesorería, acudiente, estudiante), matrícula/SIMAT, asistencia, calificaciones, boletines PDF, tesorería, observador, consentimiento/privacidad, espacios, inventario, comedor, primera infancia y planeación del año escolar. React 19, Vite, Tailwind 4 y Three.js sobre arquitectura edge serverless. El **tenant siempre se deriva de la sesión**, nunca de query, header o payload.
- **Capa de confianza y autonomía**: automatización con protocolo MCP y OAuth 2.1/PKCE con permisos por rol, asistencia con IA acotada por institución, y un **nodo local-first en Rust** (SQLite, sincronización delta, copias portables cifradas AES-GCM, consola web offline y cero telemetría). Las salas colaborativas se apoyan en una capa mesh/CRDT sobre Yjs y existe anclaje opcional de raíces de Merkle saladas, apagado por defecto.
- **Open-core selectivo**: la propiedad intelectual se protege con una frontera explícita. El motor de examen (TypeScript puro) tiene un espejo público mínimo con licencia AGPL-3.0 e historial limpio; backend, plataforma institucional, bancos de preguntas, pipelines y documentación interna permanecen privados.

El modelo de producto es simple y defendible: **plataforma educativa abierta y gratuita para estudiantes, familias y colegios oficiales; solución institucional con licencia para colegios privados y academias**. Sin cobro por alumno y sin secuestro de datos: si una licencia no continúa, la operación académica básica no se bloquea. Los detalles comerciales internos no forman parte de este caso de estudio.

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    ARQUITECTURA CONCEPTUAL (ALTO NIVEL)                  │
├──────────────────────────────────────────────────────────────────────────┤
│  Plataforma abierta        Solución institucional        Nodo local-first │
│  ┌──────────────────┐      ┌────────────────────┐      ┌───────────────┐ │
│  │ PWA offline      │      │ Campus LMS         │      │ Rust + SQLite │ │
│  │ Astro + Svelte 5 │      │ React 19 + Vite    │◄────►│ sync delta    │ │
│  │ IndexedDB        │      │ multi-rol          │      │ AES-GCM       │ │
│  └────────┬─────────┘      └─────────┬──────────┘      └───────┬───────┘ │
│           │                          │                         │         │
│           ▼                          ▼                         ▼         │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │  Edge serverless (cómputo + almacenamiento gestionado + correo)    │  │
│  │  autenticación por sesión · aislamiento multi-tenant · cero PII    │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│  Frontera open-core selectiva: espejo público mínimo del motor de examen │
└──────────────────────────────────────────────────────────────────────────┘
```

## 2. Evolución en 278 días: plan inicial vs. estado real

Primero, la precisión que suele maquillarse: **no hay «1 año» de historia git**. La ventana verificable del repositorio es del **2026-03-14** (primer commit, «deploy: update landing page, remove top 10, priority to saberparatodos.space») al **2026-12-17**: **278 días**, 9 meses y 3 días, 279 días calendario inclusive.

### Cifras base verificadas (corte 2026-12-17)

| Métrica | Valor verificado |
|---|---:|
| Ventana | 278 días (`2026-03-14` → `2026-12-17`) |
| Commits totales | **2.138** (`1.744` no-merge · `394` merge) |
| Autores | 28 identidades: owner `1.413` (66,1%) · agentes/bots/cron `725` (33,9%) |
| Días activos únicos | 151 (150 con commits no-merge) |
| Sesiones (gap ≤ 2 h) | 278 · promedio 128,9 min |
| Horas estimadas | **597,2 h** realistas · **524,2 h** tope 8 h/sesión · **208,5 h** piso conservador |
| Archivos versionados | 11.321 (3.045 bundles md · 5.163 packs JSON) |
| Preguntas publicadas/validadas | 75.156 · 20 países |

### Fórmula transparente de horas (reproducible, no nómina)

Los timestamps de git registran commits, no tiempo humano: un commit puede resumir horas de diseño y un cron puede dejar decenas de commits en minutos. Por eso el número honesto es un **rango con fórmula explícita**:

```text
Universo: commits no-merge del corte (1.744)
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
Sesión más larga: 36,0 h (2026-09-29 → 2026-10-01, 95 commits, cadena de automatización programada)
```

Las sesiones de 20–36 h son cadenas de automatización programada, no jornadas humanas continuas. Por eso el titular honesto para storytelling es **«≈ 280–600 h efectivas en 9 meses, con 151 días activos y 278 sesiones»**, declarando la fórmula; usar sólo el pico de 597 h sin advertencia sería engañoso.

### Velocidad mensual (commits totales, hora local Colombia -05)

| Mes | Commits | Sesiones | Span h | estH realista | Hito dominante |
|---|---:|---:|---:|---:|---|
| 2026-03 | 39 | 19 | 6,3 | 20,5 | Arranque del monorepo y runtime multisitio |
| 2026-04 | 98 | 39 | 11,1 | 40,3 | Fábrica MASTERY v5.1/v5.2, Chile PAES |
| 2026-05 | 116 | 24 | 22,1 | 40,1 | v0.14.0, parser PT Brasil, exam-room |
| 2026-06 | 229 | 34 | 37,6 | 63,1 | v0.15.0, CEFR inglés A1–C2, estabilización de fixes |
| 2026-07 | 55 | 7 | 5,8 | 11,0 | Mes valle: salas mesh-first + AI Core on-device |
| 2026-08 | 369 | 47 | 47,7 | 83,0 | Explosión multi-agente, PWA offline E2E, nodo mesh con política de no-PII |
| 2026-09 | 520 | 33 | 146,7 | 171,5 | Ranked server-authoritative en D1, postmortem de feedback |
| 2026-10 | 270 | 27 | 44,0 | 64,2 | Campaña de feedback pedagógico, magic links, privacidad por diseño |
| 2026-11 | 62 | 14 | 14,8 | 25,3 | Nace la plataforma institucional, automatización MCP, CI local ($0), open-core selectivo |
| 2026-12 | 380 | 34 | 52,7 | 78,2 | Prioridad #1, oleadas de hardening, nodo local-first en Rust, verificación adversarial |

### Plan inicial vs. estado actual

| Dimensión | 2026-03-14 (primer commit) | 2026-12-17 (corte) |
|---|---|---|
| Ámbito | «Colombia product SaberParaTodos» + landing + scripts; 2.669 archivos | Plataforma pan-hispánica en 20 países + solución institucional multi-rol + nodo local-first en Rust + capa de automatización con IA; 11.321 archivos |
| Datos | Backend gestionado tradicional (BaaS) con tablas y funciones legadas | Edge serverless con almacenamiento gestionado (D1/R2) y almacenamiento efímero; backend gestionado heredado retirado |
| Monetización | Sin modelo definido; pasarelas heredadas | Plataforma educativa abierta (gratuita para estudiantes y familias) + solución institucional con licencia; sin cobro por alumno ni secuestro de datos |
| Despliegue | CI en la nube + preview Workers | CI local determinista de costo $0; despliegues manuales controlados |
| Agentes | Plantillas Jules + agentes fundacionales | Conductor único + islas de archivos disjuntas + revisión adversarial independiente; Jules retirado el 2026-12-09 |
| Visibilidad | Monorepo privado «prelaunch» | Privado AGPL-3.0-only + open-core selectivo: espejo público mínimo del motor de examen con guardas pre-push |
| Posición SWAL | Proyecto en construcción | **Prioridad #1 del Cuarteto Comercial (Anillo 1)** desde la decisión de portafolio de diciembre 2026 |
| Producto | Web de práctica + bundles | Plataforma abierta (adquisición) + solución institucional (sostenibilidad) + nodo local-first + automatización con IA |

### Los pivotes reales

1. **Backend gestionado → edge serverless (D1).** El primer commit ya arrastraba un backend gestionado tradicional. El vuelco llega con el modo Ranked server-authoritative sobre almacenamiento edge el **2026-09-26**, con esquema propio y datos derivados. El backend heredado dejó de recibir commits en septiembre y quedó retirado; la API premium anterior se apagó con una respuesta explícita de retiro. Lección: durante meses convivieron dos stacks de datos; esa deuda se paga en claridad.
2. **Pasarelas heredadas → modelo simplificado de plataforma abierta + solución institucional.** Entre agosto y diciembre de 2026 se retiraron dos integraciones de pago heredadas (una de la etapa de práctica y otra del arranque institucional) que no encajaban con el modelo definido. Hoy el producto se explica en una frase: plataforma educativa abierta para estudiantes y familias, solución institucional con licencia para colegios y academias. Lección: el modelo de producto es parte de la arquitectura, no un anexo.
3. **CI en la nube → CI local ($0).** Al agotarse el presupuesto de minutos del CI en la nube, el **2026-11-30** el pipeline se movió a un ejecutor local determinista de costo cero: escaneo de secretos, validadores de contenido, lint, tests unitarios y E2E, typecheck y build, con estado local por corrida. Lección: un verde sin ejecución no es un verde.
4. **Hibernación estratégica → Prioridad #1.** Una decisión de portafolio de octubre mandó WorldExams a hibernación; otra de diciembre la enmendó y la promovió a **Prioridad #1 del Cuarteto Comercial**. Los commits siguieron altos durante la «hibernación» (oct 270, nov 62, dic 380): la realidad operativa se adelantó a la decisión formal. Lección: la gobernanza debe reflejar el ritmo real o se convierte en teatro.
5. **Open-core selectivo y endurecimiento de frontera.** El espejo público del motor de examen se reemplazó por un historial limpio de un commit con sólo el motor, la landing, licencia/CLA y CI con tests + escaneo de secretos. Tras un incidente de exposición accidental de **41 s** al remoto público (2026-12-07, rama principal intacta), se deshabilitó el push al remoto público, se añadió una guarda pre-push bloqueante y no saltable, y la política de fuga quedó en `private`. Lección: la frontera público/privado se automatiza con ganchos, no con disciplina manual.

## 3. Agentes, herramientas y técnicas: de lotes experimentales a conductor único con islas disjuntas

La evolución de agentes no fue lineal; fue una selección darwiniana de procesos:

| Etapa | Foco y agentes / identidades activas | Prácticas y stack |
|---|---|---|
| Mar 2026 | Owner + agentes fundacionales y de seguridad | Astro/Svelte 5/Tailwind 4, CI en la nube con preview Workers, backend gestionado, plantillas Jules desde el primer commit |
| Abr–Jun 2026 | Agentes de contenido y PRs por país | Olas de bundles MASTERY v5.1→v5.2, releases v0.13–v0.15, parser PT, exam-room context-aware, CEFR inglés |
| Jul 2026 (valle + mesh) | Owner + subagente de producto + Cursor (co-autor) | Salas mesh-first + AI Core on-device, capa mesh/CRDT con Yjs, endurecimiento de verificación anti-bot |
| Ago 2026 | Subagentes de producto, co-autores y bots de UI/seguridad | PWA service worker + Playwright E2E, Teacher Toolkit, PIN/export de exam-room, P2P, bóveda passkey/WebAuthn, Gemini Nano, política de no-PII |
| Sep 2026 | Owner + automatización programada + lotes de contenido | Ranked D1 server-authoritative, batches masivos de contenido con opencode-go, auditoría de formato, postmortem de feedback, tags de deploy |
| Oct 2026 | Automatización programada + co-autores Claude + bot Jules | Campaña pedagógica opción por opción, Email Sending con magic links, regla de cero telemetría sobre menores, configs UK/AU, reprioritización |
| Nov 2026 | Owner (100% de commits) | Bootstrap de la plataforma institucional, D1+R2, MCP, OAuth, magic links, unificación de datos, CI local ($0), open-core selectivo, reescritura de historial |
| Dic 2026 | Owner + subagentes en worktrees + **conductor único** + **verificador adversarial independiente** | Islas disjuntas, contrato de ownership de 4 líneas, corte duro de 25 min, copias cifradas AES-GCM, nodo local-first en Rust, oleadas de hardening, verificación adversarial |

### Lo que sí funcionó (y lo que se retiró)

- **Jules fue retirado el 2026-12-09.** Brilló como fuerza asíncrona por PRs (Wave 11: 10 issues → 10 PRs en <10 min; aún en octubre firmó 19 commits), pero el cuello de botella pasó a ser la coherencia entre slices, no la velocidad de PRs. El reemplazo es un **conductor único** que planifica, reparte slices en worktrees aislados con islas de archivos estrictamente disjuntas (`OWNS / MUST NOT TOUCH / DONE MEANS / HANDS BACK TO`) y usa un arnés multi-CLI como ejecutores intercambiables, sin acoplar el proceso a un proveedor. Desde octubre se elimina la atribución explícita de IA en los commits y la autoría queda en la identidad configurada.
- **Revisión adversarial independiente.** El 2026-12-17 se formaliza un **verificador adversarial** distinto del implementador (OpenCode Go / DeepSeek V4.1 Flash): la implementación no se valida a sí misma; el gate busca romper el fix antes de aceptarlo.
- **Reality audit del ledger de features.** El ledger llegó a sobre-declarar realidad (plataforma institucional, cobros y automatización al 100% con trabajo parcial); se corrigió con excepción autorizada del owner al estado real. El estado honesto vale más que el porcentaje bonito.
- **Memoria central (Xavier).** PRE con búsqueda focalizada antes de tocar código, POST con decisión/evidencia/pendientes; contexto acotado a propósito para no arrastrar patrones viejos.
- **CI local y evidencia cruda.** El CI local corre gates deterministas y los agentes deben pegar las últimas 20 líneas de salida real (`N passed > 0`), no resúmenes en prosa. Para UI: preview local real ejercitada con Playwright. Las suites críticas no pueden saltarse en silencio.
- **Playwright E2E** cubre service worker/cache offline desde agosto, flujos de automatización con tenant sintético, exportación/restauración local y PWA. La lección de diciembre: **menos specs que se saltan y más flujos críticos verdes de verdad**.
- **Aislamiento por worktrees e islas.** Cada worker tiene su worktree, puerto local dedicado, base de datos y almacenamiento aislados, y rutas disjuntas; nada de builds o logs compartidos a rutas fijas. El corte duro de 25 minutos por slice fuerza a dividir antes de que un agente se atore.

## 4. Cicatrices verificadas: lo que se rompió y cómo se respondió

| Fecha | Incidente | Respuesta verificada |
|---|---|---|
| 2026-09-30 | **109 bundles (1.512 preguntas) en producción con feedback vacío** («Incorrecto.» / «Revisa el concepto.»); el validador sólo verificaba presencia | Gate pedagógico semántico (7 casos de prueba), campaña de reparación de 148 commits en octubre y publicación de packs derivados |
| 2026-10-20 | Auditoría de estabilidad y sprint correctivo | Sprint de merges de ranked, privacidad en el envío de puntajes y gates de estabilidad |
| 2026-11-30 | Auditoría preventiva de historial y fin de cuota CI en la nube | Limpieza de historial en privado, rotación preventiva de credenciales, escaneo automático de secretos en CI local y hooks bloqueantes de pre-commit/pre-push |
| 2026-12-01 | **El ledger de features sobre-declaraba realidad** (plataforma institucional, cobros y automatización al 100% con trabajo parcial) | Excepción del owner: estados reales y reality audit; 45 features: 13 passing / 24 implemented / 6 experimental / 2 retired |
| 2026-12-07 | Endurecimiento del límite entre espejo público y repo privado | Guarda pre-push bloqueante fail-closed, deshabilitación de push directo a remotos públicos y política estricta de open-core selectivo |
| 2026-12-11 | Desfase entre documentación operativa y producción | Documentado y aislado; checklist de despliegue y sincronización de estado como práctica recurrente |

Estas cicatrices son las que sostienen la credibilidad del caso de estudio: un sistema que se corrige con evidencia y no con narrativa.

## 5. Principios y lecciones de arquitectura SWAL

Un sistema educativo a escala no se sostiene en features: se sostiene en **gobernanza de información**, **soberanía de datos** y **arquitectura descentralizada**. Estos son los principios que el laboratorio SWAL aplica —y que cualquier equipo puede auditar sin necesitar el plano interno del producto:

1. **Fail-closed por diseño.** Ningún control de acceso, cuota, egreso o criptografía falla abierto: si el estado no puede leerse, la respuesta es denegar (403/503). Cada control tiene test de camino de error y test de mutación: revertir el fix debe poner el test en rojo.
2. **Aislamiento multi-tenant por construcción.** El tenant se deriva siempre de la sesión, nunca de query, header o payload. Las pruebas de aislamiento cubren dos instituciones y se extienden a IA, memoria y exportación.
3. **Soberanía de datos y privacidad por diseño.** Cero telemetría sobre menores; cero PII en logs, URLs o almacenamiento local sin cifrar; retención y borrado verificables; exportación portable cifrada (AES-GCM) y restaurable en una máquina limpia.
4. **Cero lock-in: la nube gestionada es una réplica opcional.** El data plane local-first (nodo Rust + SQLite, sync delta, consola offline, cero telemetría) es de primera clase; las salas colaborativas usan consenso CRDT (Yjs); el anclaje opcional de raíces de Merkle saladas no contiene PII y es verificable de forma independiente; el proveedor cloud es una réplica gestionada, no el único plano.
5. **Propiedad intelectual protegida con open-core selectivo.** Un espejo público mínimo del motor de examen (TypeScript puro, AGPL-3.0) con historial limpio y guardas pre-push; backend, datos, pipelines y documentación interna permanecen privados. La frontera se automatiza con ganchos bloqueantes.
6. **Orquestación multi-agente determinista.** Conductor único, islas de archivos disjuntas, contrato de ownership de 4 líneas, worktree aislado por worker, corte duro de 25 min, CI local de costo $0 y revisión adversarial independiente. El implementador nunca valida su propio trabajo.
7. **Verificación determinista y evidencia cruda.** Un verde sin ejecución no es un verde (`N passed > 0`); los filtros que no matchean nada son fallo; se pegan las últimas 20 líneas crudas de salida; cada fix de seguridad se prueba rompiéndolo; para UI se ejercita el preview real con Playwright.
8. **Presupuesto de complejidad y una sola fuente de verdad.** El estado se genera y reconcilia documentación, ledger, rama y despliegue; menos planes duplicados y más artefactos derivados. El estado honesto vale más que el porcentaje bonito.

> **Lectura de madurez:** preferimos declarar el nivel real de cada capacidad —verificada en producción, en validación progresiva o experimental— antes que presentar una demo como producción. Decirlo es parte de la ingeniería.

## 6. Lecciones transferibles: dos ejes, verificación determinista

La brújula SWAL tiene dos ejes: **tecnología de punta descentralizada** (local-first, edge-mesh/CRDT, sin lock-in cloud) y **gobernanza de información** (fail-closed, separación por institución, cero exposición de PII/secretos, verificabilidad). Cada práctica lleva su verificación determinista propuesta:

> **Eje 1 · Tecnología descentralizada:** la nube gestionada es réplica opcional, no el único plano; el nodo local-first en Rust/SQLite es el data plane de primera clase; las copias portables cifradas y el anclaje Merkle salado sin PII son verificables de forma independiente; edge serverless de costo casi cero mientras se valida el producto.
>
> **Eje 2 · Gobernanza de información:** nada falla abierto; cada control tiene test de camino de error y mutación; inventario y cifrado de PII por tenant; evidencia humana cruda antes de abrir una capacidad; una sola fuente de estado generada.

| Práctica | Verificación determinista |
|---|---|
| Control de acceso/cuota fail-closed con camino de error | Suite con escenario de dependencia ausente y rechazo explícito, `N passed > 0`; mutación documentada (romper fix → rojo → restaurar → verde) |
| Higiene de secretos y del árbol de trabajo | Escaneo de secretos en CI local + hooks bloqueantes; ningún archivo de entorno versionado salvo la plantilla; chequeo de tamaño y archivos inesperados |
| Aislamiento multi-tenant | Test de dos instituciones en todos los recursos, extendido a IA, memoria y exportación; grep de PII en logs y URLs |
| Nodo local-first y exportación portable | Test de dos nodos con corte de red y reconciliación; restore de copia cifrada en máquina limpia; `cargo test` del nodo y E2E local verdes |
| Orquestación de agentes con control humano | Contrato de ownership de 4 líneas, worktrees disjuntos, CI local verde con salida cruda y revisión adversarial en un modelo distinto |
| Presupuesto de complejidad documental | Estado generado con fecha de corte automática; verificación de deriva (`exit 0`); archivo de planes duplicados |
| Evidencia de producto | Menos specs que se saltan y más flujos críticos verdes; magic link, export/import portable, restore y OAuth ejecutados contra entorno sintético; salida cruda archivada por release |

## 7. Explora la línea de tiempo 3D

La [timeline 3D interactiva](../../worldexams-timeline/) convierte este informe en una superficie explorable: un lienzo 3D proyectado en perspectiva con cámara orbital (`yaw`/`pitch`/`zoom` con suavizado amortiguado), una cinta spline esmeralda→cian que conecta los 12 hitos, nodos clicables con anillo activo, panel HUD de vidrio con fecha, fase, commits, horas estimadas, agentes, stack, highlight de arquitectura y lección de ingeniería; además de un gráfico compacto de velocidad mensual (39→380 commits, Mar–Dic) y un panel de **Principios & Lecciones de Arquitectura SWAL**. Sin dependencias nuevas: canvas HTML5 + Svelte 5 runes + estado 3D crudo fuera de `$state`.

- **Producto:** [saberparatodos.space](https://saberparatodos.space) — plataforma educativa abierta, offline-first y pan-hispánica.
- **Timeline 3D:** [Abrir la experiencia interactiva](../../worldexams-timeline/).
- **Corte de evidencia:** 2026-12-17 · ventana 278 días (`2026-03-14` → `2026-12-17`).

La lección de estos 278 días no es que 2.138 commits sean muchas horas: es que la credibilidad de un laboratorio de software se sostiene en **evidencia verificable y cicatrices contadas con honestidad**, no en cifras infladas. El siguiente capítulo se mide en tests rojos antes de ser verdes, en arquitectura que no encierra los datos de una institución y en principios que se pueden auditar sin entregar el plano del producto.
