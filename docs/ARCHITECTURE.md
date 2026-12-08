# Arquitectura de producción de APE

La meta es producir capítulos de una sitcom animada con reparto, puesta en escena y ritmo cómico. El motor cut-out proporciona rigs y controles reutilizables para dirigir esos capítulos. Esta primera implementación prueba la ruta desde los datos del episodio hasta la composición de Remotion.

## Flujo

```mermaid
flowchart LR
  G["Guion y storyboard"] --> T["Timeline JSON"]
  R["Rigs y recursos"] --> V["Validación"]
  T --> V
  V --> M["Composición Remotion"]
  M --> S["Studio y MP4"]
```

El guion y el storyboard son fuentes de producción. El timeline contiene las instrucciones reproducibles de cada plano. El registro de rigs comparte diseños entre episodios. Remotion calcula el cuadro a partir de esos datos, de modo que el mismo timeline se puede previsualizar y renderizar sin reescribir la composición.

## Contratos y montaje

- **Unidad de montaje.** La versión 1 usa una entrada en `scenes` por plano. La lista define el orden de los cortes. Dentro de cada plano, los intervalos cuentan desde cero e incluyen el inicio y excluyen el final. La duración del episodio es la suma de sus planos.
- **Entrega.** El formato predeterminado es 1080 × 1920 a 30 fps, conforme al canon de la serie. El esquema admite 1920 × 1080 y 24 fps. Cada timeline declara su cadencia. Cambiarla conserva el número de cuadros, por lo que hay que retimar el timeline para mantener su duración en segundos.
- **Cut-out.** Cada rig declara cuerpo, cabeza, capas de ojos, bocas y articulaciones opcionales con pivotes. `acting` separa las claves de pose, inclinación, expresión y articulaciones. Los cambios de pose y ángulo se interpolan. Las expresiones se sostienen hasta la siguiente clave.
- **Cadencia.** `frameStep: 2` toma poses alternas para la actuación limitada. La boca continúa leyendo el cuadro real para conservar los cues de voz. El paso a dos cuadros equivale a 12 poses por segundo cuando la entrega se hace a 24 fps.
- **Cámara y capas.** El fondo, la utilería y los personajes se transforman juntos con el paneo y el zoom. El tinte y los subtítulos se aplican en el encuadre final. Las posiciones de pose son porcentajes y el ancla del personaje o la utilería se ubica al centro de su base.
- **Audio.** `dialogue[].audio` asocia un archivo a la línea y su subtítulo. `audio` permite mezclar clips de música, ambiente o efectos con volumen por clip. El plano admite una línea subtitulada a la vez. La voz se prepara con un proveedor o grabación local antes del render.

## Ruta técnica de nivel 4 a nivel 5

| Etapa | Capacidades | Escena de aceptación |
| --- | --- | --- |
| **Base implementada** | Capas intercambiables, pivotes 2D, actuación por claves, expresiones, cues de boca, planos consecutivos, cámara, subtítulos y pistas de audio. | Demo técnica de 12 segundos con un personaje, dos planos y subtítulos. |
| **Nivel 4 · Cut-out** | Completar rigs de producción con perfiles, manos, extremidades articuladas y poses reutilizables. Validar que el arte tenga pivotes consistentes y que la animación cambie de postura con continuidad. | Escena con dos personajes, voces editadas, sincronía de boca y dos encuadres. Ambos rigs deben reutilizarse en una segunda escena. |
| **Nivel 5 · Sitcom animada** | Incorporar poses de actuación del reparto, miradas dirigidas, acciones simultáneas y reacciones. Consolidar cobertura por plano, continuidad de eje y herramientas de revisión de diálogos, subtítulos, música, ambiente y efectos. | Producir una escena de aproximadamente 60 segundos con conflicto, pausa, reacción y remate. Revisar actuación, continuidad entre planos, claridad de voces, legibilidad móvil y repetibilidad de la exportación. |

Los rigs actuales permiten pivotes por capa. Las jerarquías padre-hijo y la reutilización de ciclos y poses entre planos son extensiones previstas para los rigs de producción. Para el montaje de sitcom, el siguiente paso del timeline es permitir varias tomas por escena narrativa y tratar voz y subtítulos como pistas independientes cuando el diálogo se superpone. Los contratos de render se versionan junto con el JSON cuando cambie su significado.

## Importar lip sync

Genera un archivo JSON con Rhubarb a partir de una voz editada. Conserva el archivo original y las claves corregidas en `episodes/<temporada>/<episodio>/lipsync/`. La herramienta convierte sus segundos a cuadros del timeline y suma el cuadro inicial de la línea dentro del plano.

```sh
npm run --silent lipsync -- ruta/toma-rhubarb.json 30 52
```

Copia la salida a `actors[].mouthCues` y valida el episodio. Los intervalos demasiado breves para ocupar un cuadro se descartan al convertir. Revisa las formas de boca durante la previsualización.

## Verificación

`npm run validate` comprueba el contrato, las referencias internas, los límites de cuadro y que los archivos declarados existan. `npm test` cubre los cortes, los formatos, la cadencia de actuación y la conversión de lip sync. Regenera el esquema JSON con `npm run schema` si editas el contrato Zod. Los controles editoriales de continuidad, audio y actuación se revisan en Studio sobre cada episodio.
