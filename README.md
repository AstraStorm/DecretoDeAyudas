# Decreto de mañana

Juego web de humor negro: ventanilla de ayudas al alquiler, el reglamento cambia cada mañana.
Demo: 3 días, 12 citas, solicitantes que regresan. Sin backend; la partida se guarda en `localStorage`.

## Arrancar

```bash
npm install
npm run dev        # desarrollo → http://localhost:5173
npm run build      # producción en dist/ (rutas relativas, listo para Electron)
npm run preview    # sirve dist/ → http://localhost:4173
```

## Dónde editar

| Qué | Archivo |
| --- | --- |
| Artículos y decretos (texto, regla, qué cambia cada día, circulares) | `src/data/decrees.ts` |
| Solicitantes, documentos (y los hechos que acreditan), días, registro de domicilios, citas, preguntas, diálogos según historial | `src/data/cases.ts` |
| Periódico, circulares de Jefatura, primas, gastos de casa y epílogo | `src/data/story.ts` |
| Diseño de cada documento (DNI, nómina, certificado…) | `src/ui/paper.ts` |
| Motor de reglas (acreditado / declarado / falta → SÍ, NO, provisional) | `src/engine/rules.ts` |
| Auditoría (error frente a oportunidad perdida) | `src/engine/audit.ts` |
| Estado, pagos, provisionales, deudas, consecuencias finales | `src/engine/state.ts` |

Las citas no guardan la respuesta correcta: el motor la deduce de los hechos de los documentos que hay
sobre la mesa, lo que se ha declarado de palabra y el decreto aplicable (el del día, o el de la firma
si se cierra un provisional). Los identificadores de artículos (`art-padron-v2`…) y citas (`d2-samir`…) son estables.

## Electron (más adelante)

`dist/` usa rutas relativas: basta un `BrowserWindow` con `loadFile('dist/index.html')`.

## Tutorial

Sale la primera vez que se abre la ventanilla (`src/ui/tutorial.ts`). Se puede repetir desde **Menú → Repetir tutorial**.
