# Tasks: 007-thank-you-page

**Branch**: `007-thank-you-page` | **Spec**: [specs/007-thank-you-page/spec.md] | **Plan**: [specs/007-thank-you-page/plan.md]

Use this document as a living checklist of technical items to implement. Mark items with `[/]` when in progress, and `[x]` when completed.

## Implementation Tasks

- [x] **Phase 1: Foundation & Setup**
  - [x] Crear rama `feature/007-thank-you-page` y specs (`spec.md`, `plan.md`, `tasks.md`)
  - [x] Confirmar con el usuario alcance, URL de conversión y persistencia
  - [x] Revisar memoria del proyecto y estado de cambios GTM preexistentes

- [x] **Phase 2: Core Tracking Logic**
  - [x] `frontend/src/lib/thankYou.js`: whitelist, `collectUtm()` y `thankYouLocation()`
  - [x] `frontend/src/lib/thankYou.test.js`: tests de whitelist y sin parámetros
  - [x] Verificar que `npm test` pasa

- [x] **Phase 3: Frontend Integration**
  - [x] `frontend/src/components/contact/ContactForm.jsx` con campos/estilos actuales
  - [x] `LeadForm.jsx`: guardar lead con `utm` y navegar a `/gracias` con `replace`
  - [x] `frontend/src/components/contact/WhatsappContactForm.jsx` para proyecto/agencia
  - [x] `ProjectDetailPage.jsx` y `AgencyDetailPage.jsx`: montar el formulario nuevo
  - [x] `MortgagePage.jsx`: WhatsApp + navegación a `/gracias` con fallback
  - [x] `ThankYouPage.jsx`: mensaje, noindex, CTA y reabrir WhatsApp
  - [x] `App.jsx`: ruta `/gracias` dentro de `PublicShell`

- [x] **Phase 4: Safeguards & Quality**
  - [x] Comprobar límite de 1000 líneas y nombres de archivo permitidos
  - [x] No disparar eventos GTM custom (solo `page_view` existente)
  - [x] Ejecutar `make dev-check`
  - [x] Ejecutar `pytest tests/test_api_leads.py -q` y la suite completa (`make test`)

- [x] **Phase 5: Verification & Deployment Notes**
  - [x] Actualizar/verificar el aserto E2E de URL `/gracias`
  - [x] Verificar compilación con `npm run build` y lint de archivos nuevos
  - [x] Documentar que el despliegue requiere `docker compose build frontend && docker compose up -d frontend`

- [x] **Phase 6: Meta Pixel (campañas Meta Ads)**
  - [x] `index.html`: snippet Meta Pixel `1303563088638873` (init en `<head>`, `<noscript>` en `<body>`), sin `PageView` inline
  - [x] `analytics.js`: `trackMetaPixel()` tolerante a bloqueadores; `trackPageView` envía también `PageView` a Meta en cada ruta
  - [x] `ThankYouPage.jsx`: evento estándar `Lead` al montar `/gracias`
  - [x] `.dockerignore`: excluir `node_modules`/`dist`/`.env`/`temp` del build context (incidente 2026-12-09: el `node_modules` local infectado se copiaba a la imagen)
  - [x] Desplegado y verificado en https://proppia.com.co (HTML con el ID, bundle con `PageView` y `Lead`)

## Progress Tracking

Los cambios GTM ya presentes en el working tree (`index.html`, `RouteAnalytics.jsx`, `analytics.js`) se conservan y no se modifican.

Verificación pendiente en entorno desplegado: recorrido manual de los 4 escenarios del plan (requiere stack vivo en `localhost:8090/8010`).

