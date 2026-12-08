# Cotivala Stories · APE Animation Engine

Motor de animación 2D para **Cotivala Stories Presenta: El Precio de Emprender**. La ruta de producción empieza con personajes articulados en cut-out (nivel 4) y avanza a una sitcom de reparto con actuación, montaje y diseño sonoro (nivel 5). Cada episodio entrega un timeline JSON a la misma composición de Remotion.

## Ejecutar en Windows, macOS o Linux

Requiere Node.js 22 o posterior.

```sh
npm ci
npm run validate
npm run studio
```

Abre la URL que imprime Remotion Studio y selecciona **APE-Episode**. La demo técnica dura 12 segundos e incluye dos planos, un rig provisional, subtítulos y movimientos de boca de prueba. Se reproduce en silencio.

```sh
npm run render
npm test
npm run typecheck
npm run schema -- --check
```

El render escribe `renders/episode-demo.mp4`.

## Crear un episodio

1. Duplica [episode-demo](episodes/season-01/episode-demo) como `episodes/season-01/episode-001/` y asigna un ID único en su timeline.
2. Escribe el guion y el storyboard. Traslada los planos, diálogos y acciones al [timeline](episodes/season-01/episode-demo/timeline.json).
3. Coloca los recursos reproducibles dentro de `public/`. Para un personaje nuevo, declara sus capas y pivotes en [character-rigs.json](assets/character-rigs.json).
4. Valida, previsualiza y renderiza el mismo archivo.

```sh
npm run validate -- episodes/season-01/episode-001/timeline.json
npm run studio -- --props=episodes/season-01/episode-001/timeline.json
npm run render -- episodes/season-01/episode-001/timeline.json
```

Edita los planos, el reparto y los tiempos en el JSON. Studio actualiza la composición cuando guardas el archivo de props. Los recursos usan rutas relativas a `public/`, por ejemplo `dialogue/episode-001/conor-linea-01.wav`.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `src/engine/` | Timeline, escenas, rigs, actuación, expresiones, lip sync, cámara, iluminación y audio. |
| `src/compositions/` | Composición Remotion que interpreta el timeline. |
| `src/schemas/` y `schemas/` | Esquemas Zod y contrato JSON para edición y validación. |
| `assets/` y `public/` | Registro de rigs y archivos de personajes, entornos, utilería, voz, música y efectos. |
| `episodes/season-01/` | Guion, storyboard y timeline por episodio. |
| `tools/` | Validación, importación de cues de Rhubarb, regeneración del esquema y render. |

La [arquitectura de producción](docs/ARCHITECTURE.md) detalla qué está implementado y qué pruebas permiten avanzar de cut-out a sitcom animada.
