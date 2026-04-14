# PRD - Resaltador Universal con Notas

## 1. Resumen

Resaltador Universal con Notas es una extension de navegador enfocada en lectura, estudio y referencia. Permite seleccionar texto dentro de una pagina web, asignarle un color y opcionalmente guardar una nota corta asociada a esa seleccion. Al pasar el cursor por el texto resaltado, la nota aparece en un tooltip.

La funcion principal no es traducir ni resumir automaticamente, sino ayudar a capturar y revisar informacion importante dentro de blogs, documentacion, articulos y otras paginas web.

## 2. Problema

Cuando una persona lee contenido en la web y encuentra algo importante:

- Puede marcarlo visualmente, pero normalmente no puede dejar contexto propio sobre ese fragmento.
- Si guarda notas por separado, se pierde la relacion directa con el texto original.
- Al volver a la pagina, no tiene una forma ligera de recordar por que marco esa parte.

Hace falta una herramienta simple que una estas tres cosas:

- Resaltado visual.
- Clasificacion por color.
- Nota contextual visible justo encima del texto marcado.

## 3. Objetivo del producto

Dar al usuario una forma rapida y natural de convertir cualquier pagina web en una superficie de estudio o referencia personal, sin sacar el contexto fuera del texto original.

## 4. Propuesta de valor

La extension debe permitir que una pagina web se convierta en una lectura anotada:

- El usuario resalta lo importante.
- Organiza por color.
- Adjunta una nota breve cuando necesita contexto.
- Revisa esa nota directamente al hacer hover.

La experiencia debe sentirse ligera, inmediata y no invasiva.

## 5. Usuarios objetivo

### Primarios

- Estudiantes que leen articulos, clases o recursos online.
- Desarrolladores que estudian documentacion tecnica.
- Lectores que investigan blogs, tutoriales o articulos largos.

### Secundarios

- Personas que toman notas de trabajo sobre paginas internas o documentacion.
- Usuarios que estudian idiomas y quieren guardar contexto breve sobre palabras o frases.

## 6. Casos de uso principales

1. Marcar una frase importante dentro de un articulo para revisarla despues.
2. Guardar una definicion breve sobre una palabra puntual.
3. Resaltar un fragmento de documentacion y anotar para que sirve.
4. Clasificar partes de una lectura por tipo de importancia usando colores.
5. Volver a abrir una pagina y recuperar los resaltados y notas ya guardados.

## 7. Principios de producto

- Rapidez: crear un resaltado debe tomar pocos pasos.
- Contexto: la nota debe vivir sobre el mismo texto, no en otra app.
- Claridad: el tooltip debe ser legible y discreto.
- Fidelidad: el resaltado debe respetar exactamente la seleccion del usuario.
- Persistencia: los datos deben seguir presentes al recargar la pagina.

## 8. MVP

El MVP debe incluir:

- Crear resaltados a partir de una seleccion de texto.
- Elegir entre varios colores predefinidos.
- Agregar una nota opcional al resaltado.
- Mostrar la nota al pasar el cursor por el texto resaltado.
- Editar color y nota de un resaltado existente.
- Eliminar un resaltado.
- Guardar datos localmente en el navegador.
- Restaurar los resaltados al volver a cargar la pagina.

## 9. Fuera del MVP

No entra en la primera version:

- Sincronizacion en la nube.
- Colaboracion entre usuarios.
- Exportacion avanzada a Notion, PDF o Markdown.
- OCR, IA o traduccion automatica.
- Soporte robusto para PDFs.
- Soporte garantizado para editores complejos como Google Docs, Notion o contenido dentro de iframes cross-origin.
- Superposicion compleja de resaltados anidados.

## 10. Requisitos funcionales

### RF-01 Seleccion y accion

Cuando el usuario seleccione texto no vacio en una pagina soportada, la extension debe ofrecer una accion visible para crear un resaltado.

### RF-02 Colores

El usuario debe poder elegir un color de resaltado entre una paleta inicial de 5 colores.

### RF-03 Nota opcional

El usuario debe poder guardar un resaltado sin nota o con una nota corta asociada.

### RF-04 Hover con tooltip

Si un resaltado tiene nota, al pasar el cursor por encima debe mostrarse un tooltip cerca del texto resaltado.

### RF-05 Persistencia local

Los resaltados y notas deben guardarse localmente y restaurarse en visitas posteriores a la misma pagina.

### RF-06 Edicion

El usuario debe poder editar la nota o cambiar el color de un resaltado ya guardado.

### RF-07 Eliminacion

El usuario debe poder borrar un resaltado existente sin afectar otros resaltados.

### RF-08 Fidelidad visual de la seleccion

El resaltado debe cubrir la seleccion completa, incluyendo espacios, signos y saltos naturales de linea. No debe verse como una coleccion de palabras aisladas si el usuario selecciono una frase continua.

### RF-09 Soporte para seleccion corta

El sistema debe soportar desde una sola palabra hasta frases o parrafos cortos.

## 11. Requisitos no funcionales

- La extension no debe romper el layout de la pagina de forma visible.
- El tooltip debe sentirse rapido y estable.
- El resaltado debe verse bien en fondos claros y oscuros cuando sea posible.
- La extension debe funcionar al menos en Chrome y navegadores Chromium como objetivo inicial.
- La experiencia debe mantenerse simple y no exigir registro.

## 12. Criterios de exito del MVP

- Un usuario puede crear un resaltado con nota en menos de 10 segundos.
- Un usuario puede identificar visualmente varias categorias de resaltado por color.
- La nota aparece de forma legible y sin tapar en exceso el contenido.
- Los resaltados sobreviven a recargas normales de la pagina.
- La experiencia funciona bien en blogs, documentacion y articulos comunes.

## 13. Decisiones iniciales

- Enfoque principal: resaltador universal con notas.
- Nota como informacion opcional, no obligatoria.
- Tooltip en hover como comportamiento principal de lectura.
- Persistencia local como primera etapa.
- Prioridad para sitios de lectura estatica antes que apps web complejas.
- No soportar resaltados anidados en el MVP.

## 14. Riesgos de producto

- Algunas paginas cambian el DOM con frecuencia y pueden romper la restauracion exacta.
- Sitios con componentes interactivos complejos pueden hacer dificil el resaltado estable.
- Un tooltip mal posicionado puede tapar demasiado contenido en pantallas pequenas.
- Si la experiencia de seleccion tiene demasiados pasos, pierde valor frente a un simple copiar y pegar.

## 15. Preguntas abiertas

- La persistencia debe hacerse por URL exacta, por URL normalizada o por patron de pagina.
- El MVP debe tener solo menu flotante sobre la seleccion o tambien un popup con listado.
- Debe existir un limite de caracteres por nota desde la primera version.
- Debe mostrarse algun indicador visual distinto para resaltados con nota y sin nota.
