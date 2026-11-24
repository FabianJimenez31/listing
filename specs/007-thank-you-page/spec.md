# Feature Specification: 007-thank-you-page

**Feature Branch**: `007-thank-you-page`

**Created**: 2026-11-24

**Status**: Draft

**Input**: Crear una página de agradecimiento que se abra siempre que alguien envíe un formulario de contacto en cualquier inmueble (y también en proyectos, inmobiliarias y crédito hipotecario), con una URL específica (`/gracias`) que sirva como conversión para campañas de marketing.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Conversión trackeable desde un inmueble (Priority: P1)

Un visitante abre la ficha de una propiedad, completa el formulario de contacto y, al enviarlo correctamente, el navegador lo lleva a una página de agradecimiento con URL estable `/gracias`. El lead se sigue guardando en el panel como hoy, y los parámetros de campaña presentes en la URL de entrada se conservan en la navegación para que GTM/Google Ads registre la conversión.

**Why this priority**: Es el flujo de contacto principal y el que ya genera leads. Sin esta redirección no existe una URL de conversión medible.

**Independent Test**: Abrir `/propiedades/<slug>?utm_source=google&utm_campaign=test`, enviar el formulario y verificar que el lead se crea y que la URL final es `/gracias?utm_source=google&utm_campaign=test`.

**Acceptance Scenarios**:

1. **Given** un visitante en una propiedad publicada con UTMs en la URL, **When** envía el formulario con datos válidos, **Then** se crea el lead y se navega a `/gracias` conservando los UTMs.
2. **Given** un visitante sin UTMs en la URL, **When** envía el formulario, **Then** se navega a `/gracias` sin parámetros y se muestra el mensaje de agradecimiento.
3. **Given** una petición fallida al guardar el lead, **When** se muestra el error, **Then** no se navega a `/gracias` y el formulario sigue visible con el mensaje de error.

---

### User Story 2 - Todos los formularios de contacto llevan a /gracias (Priority: P2)

Además del formulario de inmuebles, los contactos de proyectos, inmobiliarias y crédito hipotecario terminan en la misma URL `/gracias`. Los formularios nuevos de proyectos e inmobiliarias abren WhatsApp con los datos capturados; el formulario hipotecario mantiene su comportamiento actual de abrir WhatsApp y ofrece un botón para volver a abrirlo desde la página de agradecimiento.

**Why this priority**: El usuario pidió que la página se abra tras **cualquier** formulario de contacto, no solo el de propiedades.

**Independent Test**: Enviar el formulario de un proyecto, de una inmobiliaria y el hipotecario; en los tres casos la URL final debe ser `/gracias` y el mensaje de agradecimiento debe estar visible.

**Acceptance Scenarios**:

1. **Given** un proyecto con WhatsApp configurado, **When** se envía su formulario, **Then** se abre WhatsApp con el mensaje y se navega a `/gracias`.
2. **Given** una inmobiliaria con WhatsApp configurado, **When** se envía su formulario, **Then** se abre WhatsApp con el mensaje y se navega a `/gracias`.
3. **Given** el formulario hipotecario, **When** se envía, **Then** se abre WhatsApp como hoy y `/gracias` muestra un enlace para reabrir esa conversación.
4. **Given** un proyecto o inmobiliaria sin WhatsApp, **When** se visita su ficha, **Then** no se muestra un formulario que no podría entregarse y siguen disponibles CTA de teléfono/WhatsApp existentes.

---

### User Story 3 - Parámetros de campaña no se pierden (Priority: P3)

La URL de conversión conserva únicamente los parámetros de marketing relevantes (`utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, `fbclid`, `msclkid`, `ttclid`). El visitante ve una página limpia y el equipo de marketing puede usar `/gracias` como objetivo en GTM/Google Ads sin configurar eventos personalizados adicionales.

**Why this priority**: Evita la acumulación de parámetros irrelevantes y mantiene la atribución de campaña al llegar a la conversión.

**Independent Test**: Llamar a la utilidad de navegación con una query que mezcla UTMs, click IDs y parámetros internos; verificar que solo se conservan los permitidos.

**Acceptance Scenarios**:

1. **Given** una URL con `?utm_campaign=verano&page=3&foo=bar`, **When** se envía cualquier formulario, **Then** la URL de gracias contiene solo `utm_campaign=verano`.
2. **Given** una visita directa a `/gracias`, **When** se carga la página, **Then** se muestra el agradecimiento sin errores.

---

### Edge Cases

- El envío falla por red o validación: no se debe contar como conversión.
- El navegador bloquea el `window.open` del formulario hipotecario: la thank-you page debe permitir reabrir el enlace.
- La ficha de proyecto/inmobiliaria no tiene WhatsApp: no se renderiza el formulario nuevo.
- La misma campaña llega con click IDs de Google/Meta/TikTok: se conservan en `/gracias` y en el campo `utm` del lead de propiedad.
- El usuario vuelve atrás desde `/gracias`: debe volver a la ficha, no reenviar el formulario (se usa navegación `replace`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST exponer la ruta pública `/gracias` con el layout público (header y footer).
- **FR-002**: La página `/gracias` MUST mostrar un mensaje de agradecimiento y un meta `robots=noindex`.
- **FR-003**: Tras guardar correctamente un lead de propiedad, el sistema MUST navegar a `/gracias` conservando los parámetros de campaña permitidos.
- **FR-004**: El lead de propiedad MUST recibir en su campo `utm` existente los parámetros de campaña detectados; no se requiere migración de base de datos.
- **FR-005**: Los formularios nuevos de proyectos e inmobiliarias MUST abrir WhatsApp con nombre, contacto y mensaje, y luego navegar a `/gracias`.
- **FR-006**: El formulario hipotecario MUST seguir abriendo WhatsApp y MUST navegar a `/gracias`, mostrando allí un botón para reabrir la conversación.
- **FR-007**: La navegación a `/gracias` MUST usar `replace` para evitar reenvíos al volver atrás.
- **FR-008**: No se MUST disparar eventos GTM personalizados; la conversión se mide únicamente por el `page_view` de `/gracias` que ya genera `RouteAnalytics`.
- **FR-009**: No se MUST modificar el esquema de base de datos ni el panel de leads.

### Non-Functional Requirements

- **NFR-001**: Los parámetros conservados MUST estar en una whitelist; el resto se descarta.
- **NFR-002**: No se MUST enviar datos personales en la URL de agradecimiento.
- **NFR-003**: La nueva página y los formularios MUST seguir el sistema de estilos actual (`portal.css`, clases `lead-form`/`lead-ok`).
- **NFR-004**: El cambio es solo frontend (más el uso de un campo backend ya existente) y requiere rebuild de la imagen `frontend` para desplegar.

## Open Questions

- Ninguna. Decisiones confirmadas con el usuario: URL fija `/gracias`, sin evento GTM custom, todos los formularios de contacto, persistencia solo para propiedades, hipotecario conserva WhatsApp.

