# Techint: Carrera Empresarial

Juego de mesa virtual local para la materia Organizacion y Gestion Empresarial. Participan entre 2 y 4 jugadores en un mismo dispositivo, respondiendo decisiones ficticias sobre gestion de una empresa industrial internacional.

## Instalacion

```bash
npm install
```

## Ejecutar en desarrollo

```bash
npm run dev
```

## Crear build

```bash
npm run build
```

## Reglas principales

- Cada jugador representa una direccion empresarial.
- Antes de iniciar, todos lanzan el dado para definir el orden; los empates se resuelven solo entre los empatados.
- El tablero tiene 40 casillas y el movimiento vuelve a la casilla 1 despues de superar la 40.
- Cada jugador lanza el dado una sola vez por turno.
- Durante una ronda, el dado no repite valores entre jugadores; las seis caras vuelven a estar disponibles en la ronda siguiente.
- Toda respuesta correcta avanza dos casillas adicionales y abre una nueva pregunta en la casilla de llegada.
- El jugador encadena preguntas y avances mientras acierte; al equivocarse, el turno pasa al siguiente jugador.
- En casillas estrella, una respuesta correcta tambien permite obtener, robar o quitar el logro de la categoria segun los rivales presentes.
- Gana quien obtiene un logro de cada categoria cargada en `src/data/categories.json`.
- El valor de acciones empieza en 100 y sube o baja porcentualmente segun cada respuesta.
- La partida se conserva en LocalStorage para continuar despues de actualizar la pagina.

El juego no usa backend, base de datos, autenticacion ni APIs externas.
