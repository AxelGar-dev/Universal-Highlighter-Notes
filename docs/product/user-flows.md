# Flujos de Usuario

## Flujo 1: Resaltar sin nota

### Objetivo

Permitir marcar texto importante de forma rapida.

### Pasos

1. El usuario selecciona una palabra, frase o fragmento.
2. Aparece una accion flotante cerca de la seleccion.
3. El usuario elige un color.
4. Guarda el resaltado sin escribir nota.
5. El texto queda marcado en la pagina.

### Resultado esperado

- El resaltado se ve inmediatamente.
- El color elegido queda aplicado.
- El dato se guarda para reaparecer al volver a la pagina.

## Flujo 2: Resaltar con nota

### Objetivo

Guardar contexto personal directamente sobre el texto.

### Pasos

1. El usuario selecciona texto.
2. Aparece la accion flotante.
3. El usuario elige un color.
4. Abre el campo de nota.
5. Escribe una nota corta.
6. Guarda.
7. El texto queda resaltado y asociado a esa nota.

### Resultado esperado

- El resaltado se crea sin perder la seleccion original.
- La nota queda disponible para verse en hover.

## Flujo 3: Ver nota en hover

### Objetivo

Revisar el contexto sin abrir menus ni salir de la lectura.

### Pasos

1. El usuario pasa el cursor sobre un resaltado con nota.
2. Aparece un tooltip encima del texto o cerca de el.
3. El usuario lee la nota.
4. Al retirar el cursor, el tooltip desaparece.

### Resultado esperado

- La aparicion del tooltip es rapida y estable.
- El tooltip no persiste cuando ya no se esta inspeccionando el resaltado.

## Flujo 4: Editar un resaltado

### Objetivo

Corregir nota o color sin recrear el resaltado.

### Pasos

1. El usuario interactua con un resaltado existente.
2. Se abre un menu pequeno de acciones.
3. El usuario cambia color o edita la nota.
4. Guarda los cambios.

### Resultado esperado

- El resaltado se actualiza al instante.
- Los cambios persisten al recargar.

## Flujo 5: Eliminar un resaltado

### Objetivo

Quitar informacion que ya no sirve.

### Pasos

1. El usuario abre las acciones de un resaltado.
2. Elige eliminar.
3. Confirma si la interfaz lo requiere.

### Resultado esperado

- El resaltado desaparece.
- La nota asociada tambien se elimina.

## Flujo 6: Restaurar al volver a la pagina

### Objetivo

Recuperar contexto personal sin tener que rehacer trabajo.

### Pasos

1. El usuario vuelve a abrir una pagina ya anotada.
2. La extension detecta la URL.
3. Busca y reinyecta los resaltados guardados.
4. El contenido aparece otra vez con colores y notas.

### Resultado esperado

- La restauracion ocurre automaticamente.
- El usuario puede seguir leyendo y editando como si nada.

## Casos borde a contemplar

- Seleccion vacia: no debe aparecer ninguna accion.
- Seleccion de solo espacios: no debe crearse resaltado.
- Seleccion de una sola palabra: debe soportarse sin cambiar el flujo.
- Seleccion de varias lineas: debe verse como una sola seleccion continua.
- Seleccion con puntuacion o espacios internos: esos caracteres deben permanecer dentro del resaltado.
- Pagina modificada desde la ultima visita: la restauracion puede requerir mejor esfuerzo en vez de exactitud absoluta.
- Resaltados superpuestos: fuera de alcance para el MVP, o se bloquean.
