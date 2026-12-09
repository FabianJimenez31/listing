# Implementation Plan: 007-thank-you-page

**Branch**: `007-thank-you-page` | **Date**: 2026-11-24 | **Spec**: [specs/007-thank-you-page/spec.md]

## Summary

Implementar una única ruta pública de conversión `/gracias` y redirigir a ella desde todos los formularios de contacto del portal. Se reutiliza el campo `utm` ya existente en `leads` para no tocar la base de datos, se conserva solo una whitelist de parámetros de campaña en la URL, y se apoya en el `RouteAnalytics` ya presente para el `page_view`. Proyectos e inmobiliarias reciben formularios nuevos que entregan el mensaje por WhatsApp; el hipotecario conserva su flujo actual y añade un fallback en la thank-you page.

## Technical Context

- **Languages/Versions**: Python 3 (FastAPI), Node.js/React 19.2, Vite 8
- **Primary Dependencies**: react-router-dom 7, axios, react-helmet-async, node:test (frontend), pytest (backend)
- **Storage/Databases**: PostgreSQL + PostGIS; sin cambios de esquema (se usa `leads.utm`)
- **Testing Frameworks**: `node --test` en `frontend/`, `pytest tests/`, Playwright en `tests/playwright/`
- **Target Platforms**: Web (SPA servida por nginx en Docker)

## Proposed Changes

### Tracking / navegación

#### [NEW] [thankYou.js](file:///root/listing/frontend/src/lib/thankYou.js)
Utilidad enfocada con: `THANK_YOU_PATH`, whitelist de parámetros (`utm_*`, `gclid`, `fbclid`, `msclkid`, `ttclid`), `collectUtm(search)` para el payload del lead y `thankYouLocation(search)` que devuelve `{ pathname, search }` para `navigate()`. Filtra cualquier otro parámetro.

#### [NEW] [thankYou.test.js](file:///root/listing/frontend/src/lib/thankYou.test.js)
Tests `node:test` de la whitelist, ausencia de parámetros y preservación del orden/valor de los click IDs.

### Formularios

#### [NEW] [ContactForm.jsx](file:///root/listing/frontend/src/components/contact/ContactForm.jsx)
Componente presentacional reutilizable con los mismos campos y clases del `LeadForm` actual (`nombre`, correo, teléfono, mensaje, consentimiento, error, estado `Enviando…`). Recibe `title`, `submitLabel` y `onSubmit(formValues)`; delega el efecto (guardar lead o abrir WhatsApp) al componente que lo usa.

#### [NEW] [WhatsappContactForm.jsx](file:///root/listing/frontend/src/components/contact/WhatsappContactForm.jsx)
Envuelve `ContactForm` para proyectos/inmobiliarias: construye el mensaje, llama a `window.open()` con `https://wa.me/<numero>?text=...` y navega a `thankYouLocation(location.search)` con `replace: true`. No se renderiza si no hay WhatsApp válido.

#### [MODIFY] [LeadForm.jsx](file:///root/listing/frontend/src/components/property/LeadForm.jsx)
Se convierte en un wrapper delgado: llama a `createLead()` con `utm: collectUtm(location.search)` y redirige a `/gracias` tras el éxito. Mantiene el texto y selectores usados por el test E2E.

### Páginas

#### [NEW] [ThankYouPage.jsx](file:///root/listing/frontend/src/pages/ThankYouPage.jsx)
Página pública con `Helmet` (`¡Gracias! | Proppia`, `robots=noindex`), mensaje de confirmación, CTA a `/propiedades` y, cuando viene en `location.state.whatsappLink`, botón «Abrir WhatsApp de nuevo».

#### [MODIFY] [App.jsx](file:///root/listing/frontend/src/App.jsx)
Importa `ThankYouPage` y añade `<Route path="/gracias" element={<ThankYouPage />} />` dentro de `PublicShell`, antes del fallback `*`. Se conservan intactos los cambios ya existentes de GTM/`RouteAnalytics`.

#### [MODIFY] [ProjectDetailPage.jsx](file:///root/listing/frontend/src/pages/ProjectDetailPage.jsx)
Monta `WhatsappContactForm` en el aside cuando hay WhatsApp válido, con el título «¿Te interesa este proyecto?».

#### [MODIFY] [AgencyDetailPage.jsx](file:///root/listing/frontend/src/pages/AgencyDetailPage.jsx)
Monta `WhatsappContactForm` en la cabecera de la inmobiliaria cuando hay WhatsApp válido, con el título «¿Quieres contactar con esta inmobiliaria?».

#### [MODIFY] [MortgagePage.jsx](file:///root/listing/frontend/src/pages/MortgagePage.jsx)
Tras `window.open()` guarda el enlace y navega a `/gracias` con `state: { whatsappLink: link }`, conservando los parámetros de campaña. El bloque local `mtg-sent` deja de ser necesario porque el fallback vive en la thank-you page.

### Backend

Sin cambios. `POST /api/v1/leads` ya acepta `utm: dict | None` ([lead_schemas.py](file:///root/listing/src/schemas/lead_schemas.py:19)) y lo persiste ([leads.py](file:///root/listing/src/api/routers/leads.py:36)). No hay migración Alembic.

## Verification & Rollback Plan

### Automated Verification

- `cd frontend && npm test` — utilidades de tracking.
- `pytest tests/test_api_leads.py -q` — el contrato del lead no cambia.
- `make dev-check` — hooks, tamaño de archivo, specs y scanner de secretos.
- Opcional: `npx playwright test` / el script E2E existente, verificando que el submit termina en `/gracias`.

### Manual Verification

1. `/propiedades/<slug>?utm_source=google&utm_campaign=test` → enviar formulario → URL final `/gracias?utm_source=google&utm_campaign=test`, mensaje visible y lead creado con `utm` en BD.
2. `/proyectos/<slug>` e `/inmobiliarias/<slug>` con WhatsApp → enviar formulario → se abre WhatsApp y la URL final es `/gracias`.
3. `/credito-hipotecario` → enviar → WhatsApp + `/gracias` con botón «Abrir WhatsApp de nuevo».
4. `/gracias?foo=bar` directo → se muestra el agradecimiento sin errores; los parámetros desconocidos se ignoran y no se reenvían.

### Rollback Plan

- Revertir el commit de la feature y reconstruir el frontend: `git revert <sha> && docker compose build frontend && docker compose up -d frontend`.
- No hay datos que migrar ni rollback de base de datos.
- Los cambios de GTM preexistentes en la rama deben conservarse en cualquier revert (confirmar `frontend/index.html` y `RouteAnalytics.jsx`).

