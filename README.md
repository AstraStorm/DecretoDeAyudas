# Decreto de mañana

Juego web de humor negro al estilo *Papers, Please*: ventanilla de ayudas al alquiler del Ayuntamiento de Valdemora.
Cada mañana el Gobierno cambia las reglas (prioridad nacional, convenios con otros países, arraigo de sangre, plan antifraude…)
y usted decide quién cobra. Sátira del racismo institucional: el juego se ríe de quien discrimina, no de la gente de la cola.

**Jugar:** https://astrastorm.github.io/DecretoDeAyudas/

- Campaña de 5 días con personajes fijos que vuelven, y después **modo infinito** con decretos y gente generados.
- Papeles falsos (típex, DNI caducado, foto de otra persona, números que no coinciden, padrón sin sello), sobornos con billetes que pueden ser falsos.
- Impresora de Auditoría: burofax de multa al momento cuando se equivoca.
- Pared de la garita con los dibujos y regalos que le dejan.
- Voces (síntesis del navegador, tecla V) y sonido sintetizado (tecla M).

Sin backend; la partida se guarda en `localStorage` (solo la semilla y las decisiones: la gente generada sale de la semilla).

## Arrancar

```bash
npm install
npm run dev        # desarrollo → http://localhost:5173
npm run build      # producción en dist/ (rutas relativas)
npm run preview    # sirve dist/ → http://localhost:4173
```

Publicar en GitHub Pages: compilar y subir el contenido de `dist/` a la rama `gh-pages`.

## Dónde editar

| Qué | Archivo |
| --- | --- |
| Artículos y decretos de la campaña | `src/data/decrees.ts` |
| Personajes, documentos, días (periódico, circular, comentarios de la cola), citas | `src/data/cases.ts` |
| Constructores de documentos (DNI/NIE, nómina, padrón, desahucio, sobre) | `src/data/docs.ts` |
| Generador de gente y de días del modo infinito (procedencias, nombres, prejuicios, falsificaciones) | `src/data/gen.ts` |
| Economía, multas, gastos de casa, epílogo | `src/data/story.ts` |
| Motor de reglas (validez, ingresos, nacionalidad, nacimiento, padrón, urgencia, domicilios) | `src/engine/rules.ts` |
| Auditoría (error frente a oportunidad perdida) | `src/engine/audit.ts` |
| Estado, sobornos, pared, multas, modo infinito, consecuencias | `src/engine/state.ts` |
| Ventanilla (libro por páginas, impresora, ranura, sello) | `src/ui/desk.ts` |
| Diseño de cada papel, retratos y dibujos | `src/ui/paper.ts` |

Las citas no guardan la respuesta correcta: el motor la deduce de los hechos de los documentos que hay sobre la mesa,
lo que se ha declarado de palabra y el decreto aplicable (el del día, o el de la firma si se cierra un provisional).

## Pruebas

`window.decreto.plan()` devuelve la resolución correcta del expediente actual (pregunta, artículos con su página del libro y veredicto);
un bot de Playwright la usa para jugar la campaña y días del modo infinito pulsando la interfaz.
