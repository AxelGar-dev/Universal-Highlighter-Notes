# Guia de Prueba Manual

## Preparacion

1. Carga la extension desde la carpeta `extension/`.
2. Usa una pagina HTML normal: blog, articulo o documentacion.
3. Evita por ahora PDFs, Google Docs, Notion o apps con editores complejos.
4. Abre el popup y activa `Panel al seleccionar` cuando quieras crear nuevos resaltados.

## Escenarios principales

### 0. Activar y desactivar el panel de seleccion

1. Abre el popup de la extension.
2. Activa `Panel al seleccionar`.
3. Selecciona texto y confirma que aparece el panel.
4. Vuelve al popup y desactivalo.
5. Selecciona texto otra vez.

Resultado esperado:

- Cuando esta activo, el panel aparece al seleccionar.
- Cuando esta desactivado, el panel ya no aparece.
- Los resaltados existentes siguen mostrando tooltip al hacer hover.

### 1. Crear resaltado sin nota

1. Selecciona texto.
2. Elige un color.
3. Guarda sin escribir nota.

Resultado esperado:

- El texto queda resaltado.
- El resaltado reaparece al recargar la pagina.

### 2. Crear resaltado con nota

1. Selecciona texto.
2. Elige color.
3. Escribe una nota corta.
4. Guarda.

Resultado esperado:

- El texto queda resaltado.
- Al pasar el cursor encima aparece un tooltip con la nota.

### 3. Editar resaltado

1. Pasa el cursor sobre un resaltado.
2. Haz clic en `Editar` dentro del tooltip.
3. Cambia color o nota.
4. Guarda.

Resultado esperado:

- El color o la nota se actualizan al instante.
- Los cambios persisten al recargar.

### 4. Eliminar resaltado

1. Pasa el cursor sobre un resaltado.
2. Haz clic en `Eliminar`.
3. Confirma la accion.

Resultado esperado:

- El resaltado desaparece de la pagina.
- Ya no vuelve a aparecer al recargar.

### 5. Restauracion

1. Crea dos o tres resaltados.
2. Recarga la pagina.

Resultado esperado:

- Los resaltados y notas vuelven a renderizarse.

### 6. Seleccion exacta repetida

1. Crea un resaltado.
2. Vuelve a seleccionar exactamente el mismo fragmento.
3. Cambia color o nota y guarda.

Resultado esperado:

- El resaltado existente se actualiza.
- No se crea un duplicado exacto.

### 7. Resaltado superpuesto

1. Crea un resaltado.
2. Selecciona un fragmento que cruce parcialmente ese mismo rango.
3. Intenta guardar.

Resultado esperado:

- La extension bloquea el guardado.
- Se informa que los resaltados superpuestos no estan soportados todavia.

## Comportamientos a observar

- El resaltado debe seguir la seleccion completa y no verse palabra por palabra.
- El tooltip debe mostrarse cerca del texto marcado.
- La pagina no deberia romper su layout por la UI de la extension.

## Limitaciones conocidas

- Sitios con DOM muy dinamico pueden afectar la restauracion.
- El comportamiento no esta afinado aun para tactil.
- El prototipo depende de soporte del navegador para `CSS.highlights`.
