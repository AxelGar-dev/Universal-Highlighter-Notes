# Interaction Spec

## 1. Seleccion de texto

- La extension se activa cuando el usuario selecciona texto real dentro del documento.
- No debe activarse con seleccion vacia o compuesta solo por espacios.
- La accion principal debe aparecer cerca de la seleccion para reducir pasos.

## 2. Menu flotante de seleccion

### Contenido minimo

- Colores disponibles.
- Accion para agregar o editar nota.
- Accion para guardar.
- Accion para cancelar.

### Comportamiento

- Debe posicionarse cerca del rango seleccionado sin taparlo por completo.
- Debe desaparecer si la seleccion se cancela.
- Debe sentirse liviano, no como una ventana modal.

## 3. Estilo del resaltado

### Requisitos visuales

- El resaltado debe verse como una marca continua del texto elegido.
- Debe incluir espacios y signos dentro de la seleccion.
- Debe funcionar bien en una sola linea o en varias lineas.
- No debe parecer que se aplico palabra por palabra si el usuario selecciono una frase.

### Recomendaciones de estilo

- Opacidad media para mantener legibilidad del texto.
- Bordes suavemente redondeados.
- Colores claramente distinguibles entre si.
- Contraste suficiente con el texto.

### Paleta inicial sugerida

- Amarillo
- Verde
- Azul
- Naranja
- Rosa

## 4. Nota

### Naturaleza

- La nota es opcional.
- Debe permitir texto corto y directo.
- Debe servir para contexto, definicion, recordatorio o interpretacion breve.

### Recomendacion de limite

- Entre 180 y 240 caracteres para el MVP.

## 5. Tooltip

### Activacion

- Solo aparece en resaltados que tengan nota.
- Se muestra al pasar el cursor por encima del texto resaltado.

### Comportamiento

- Debe abrir encima del resaltado cuando haya espacio.
- Si no hay espacio, debe abrir debajo.
- Debe cerrarse al quitar el cursor.
- Debe permanecer visible el tiempo suficiente para poder leerlo.

### Requisitos visuales

- Fondo solido y legible.
- Sombra ligera para separarlo del contenido.
- Ancho maximo moderado.
- Texto breve y facil de escanear.

## 6. Acciones sobre resaltados existentes

La interfaz debe permitir al menos:

- Editar nota.
- Cambiar color.
- Eliminar resaltado.

La forma recomendada para el MVP es un pequeno menu al hacer click sobre el resaltado o mediante una accion contextual cercana.

## 7. Comportamientos que deben evitarse

- Tooltips que tapen bloques grandes de contenido.
- Menus demasiado grandes o pesados.
- Resaltados con esquinas o margenes que rompan la lectura.
- Crear resaltados accidentales al seleccionar texto para copiar y pegar.

## 8. Accesibilidad basica

- Los colores no deben ser la unica senal del estado; si un resaltado tiene nota, conviene una pista secundaria sutil.
- El tooltip debe ser legible con tipografia clara y buen contraste.
- La interaccion de editar o borrar no debe depender solo de hover en el largo plazo.

## 9. Decisiones UX recomendadas para el MVP

- Hover para lectura de notas.
- Click sobre resaltado para editar o eliminar.
- Menu flotante pequeno junto a la seleccion.
- Enfocar primero desktop antes de pensar en tablet o tactil.
