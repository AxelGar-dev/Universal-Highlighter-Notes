# Resaltador Universal con Notas

Este repositorio ya no esta solo en fase de definicion. Ahora contiene:

- Documentacion de producto y UX.
- Notas tecnicas y planeacion.
- Una primera base funcional de la extension en `extension/`, sin build ni dependencias.

## Objetivo

Construir una extension de navegador que permita:

- Resaltar texto en cualquier pagina web.
- Usar varios colores para clasificar informacion.
- Adjuntar notas cortas a palabras, frases o parrafos.
- Mostrar la nota como tooltip al pasar el cursor por el texto resaltado.
- Mantener los resaltados y notas al volver a abrir la pagina.

## Estado actual

La base tecnica actual ya incluye:

- Manifest V3.
- Service worker para persistencia en `chrome.storage.local`.
- Content script con menu flotante para guardar resaltados.
- Paleta inicial de 5 colores.
- Nota opcional por resaltado.
- Tooltip en hover para leer, editar o eliminar.
- Toggle desde el popup para activar o desactivar el panel al seleccionar texto.
- Restauracion basica al recargar la pagina.

## Estructura

- `extension/manifest.json`: manifiesto principal de la extension.
- `extension/src/background/service-worker.js`: almacenamiento y mensajes.
- `extension/src/content/content-script.js`: seleccion, UI flotante, tooltip y render.
- `extension/src/popup/popup.html`: popup informativo de la extension.
- `docs/product/prd.md`: definicion de producto, alcance y requisitos.
- `docs/product/user-flows.md`: flujos principales y casos borde.
- `docs/ux/interaction-spec.md`: comportamiento esperado de la UI.
- `docs/technical/extension-notes.md`: notas tecnicas iniciales.
- `docs/technical/manual-test.md`: guia de prueba manual del prototipo.
- `docs/planning/backlog.md`: backlog inicial priorizado.
- `docs/planning/roadmap.md`: propuesta de fases hacia el MVP.

## Como cargar la extension

1. Abre `chrome://extensions` o la pagina equivalente en tu navegador Chromium.
2. Activa `Developer mode`.
3. Haz clic en `Load unpacked`.
4. Selecciona la carpeta [extension](/home/axel-garcia/Documents/Personal Projects/extension-project/extension).

## Flujo rapido para probar

1. Abre una pagina HTML normal, por ejemplo un blog o documentacion.
2. Activa `Panel al seleccionar` desde el popup si quieres crear nuevos resaltados.
3. Selecciona una palabra, frase o parrafo corto.
4. Elige un color en el panel flotante.
5. Escribe una nota opcional.
6. Guarda.
7. Pasa el cursor por el texto resaltado para ver el tooltip.
8. Usa el tooltip para editar o eliminar.
9. Recarga la pagina para confirmar persistencia.

## Limites actuales del prototipo

- El foco actual es Chrome y navegadores Chromium.
- Usa la Custom Highlight API, asi que depende de soporte moderno del navegador.
- No soporta resaltados superpuestos.
- No apunta todavia a PDFs, Google Docs, Notion ni editores complejos.
- La restauracion es de mejor esfuerzo cuando el DOM cambia entre visitas.

## Copyright y uso

Este proyecto es propietario.

- Copyright (c) 2026 Axel Garcia.
- Todos los derechos reservados.
- No se concede permiso para usar, copiar, modificar o distribuir este repositorio sin autorizacion previa por escrito.

## Siguiente paso recomendado

Probar esta base en paginas reales y despues iterar sobre:

1. Robustez de restauracion en sitios dinamicos.
2. Mejoras de UX para editar resaltados existentes.
3. Popup con listado de resaltados por pagina.
