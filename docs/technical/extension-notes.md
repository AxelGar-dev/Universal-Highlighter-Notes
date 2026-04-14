# Notas Tecnicas para la Futura Extension

## 1. Enfoque recomendado

La primera implementacion deberia construirse como extension Manifest V3 para Chrome y otros navegadores Chromium compatibles.

## 2. Componentes tecnicos probables

### Content script

Responsable de:

- Detectar selecciones de texto.
- Mostrar el menu flotante.
- Insertar o reconstruir resaltados en la pagina.
- Mostrar el tooltip al hacer hover.

### Service worker

Responsable de:

- Coordinar almacenamiento y mensajes.
- Centralizar operaciones de guardado y lectura si hace falta.

### Popup de extension

No es obligatorio para el primer corte, pero puede servir mas adelante para:

- Ver resumen de resaltados de la pagina actual.
- Activar o desactivar la extension en un sitio.
- Ajustar preferencias visuales.

## 3. Modelo de datos sugerido

```json
{
    "id": "uuid",
    "urlKey": "https://dominio.com/ruta",
    "textQuote": "selected text",
    "textPrefix": "texto anterior opcional",
    "textSuffix": "texto posterior opcional",
    "color": "yellow",
    "note": "nota corta opcional",
    "createdAt": "ISO timestamp",
    "updatedAt": "ISO timestamp"
}
```

## 4. Estrategia de anclaje recomendada

No conviene depender solo de una ruta DOM fragil. Para restaurar resaltados de forma mas robusta, conviene guardar:

- Texto exacto seleccionado.
- Un poco de contexto antes y despues.
- La URL normalizada de la pagina.

Si mas adelante hace falta mayor precision, se puede extender con:

- Offsets de texto.
- Path DOM serializado.
- Estrategia mixta de quote + position.

## 5. Render del resaltado

### Objetivo tecnico

El resaltado debe verse continuo y respetar la seleccion, incluyendo espacios cuando formen parte del rango.

### Riesgo

Si el resaltado se serializa mal o se divide en demasiados nodos, puede verse cortado o palabra por palabra.

### Implicacion

La implementacion debe priorizar un metodo de wrapping o anclaje que conserve la continuidad visual del texto.

## 6. Tooltip

Recomendacion:

- Usar un solo contenedor reutilizable de tooltip en vez de crear uno por resaltado.
- Posicionarlo respecto al rango o al elemento resaltado activo.
- Recalcular posicion en scroll o resize si permanece visible.

## 7. Almacenamiento

Para el MVP, `chrome.storage.local` es suficiente.

Ventajas:

- No requiere cuenta.
- Facil de implementar.
- Adecuado para prototipo o primera version.

Limitaciones:

- No sincroniza entre dispositivos.
- Tiene limites de cuota.

## 8. Alcance tecnico razonable del MVP

Soportado primero:

- Blogs.
- Documentacion estatica.
- Articulos.
- Paginas con HTML relativamente estable.

No prioritario al inicio:

- PDFs.
- Apps con editores ricos.
- Paginas que rerenderizan constantemente fragmentos de DOM.
- Iframes cross-origin.

## 9. Riesgos tecnicos principales

- Restauracion incorrecta cuando cambia el contenido de la pagina.
- Conflictos con CSS existente del sitio.
- Selecciones que cruzan nodos complejos o componentes interactivos.
- Navegacion SPA donde cambia el contenido sin recargar toda la pagina.

## 10. Decisiones recomendadas antes de empezar a programar

- Definir si la persistencia sera por URL exacta o URL normalizada.
- Definir el limite de longitud de nota.
- Definir si el MVP permitira o bloqueara resaltados superpuestos.
- Definir la forma exacta de editar un resaltado existente.
