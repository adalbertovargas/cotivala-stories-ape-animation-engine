import {z} from "zod";
import {mouthShape, type Actor} from "../src/schemas/episode";

const rhubarbSchema = z.object({
  mouthCues: z.array(z.object({
    start: z.number().min(0),
    end: z.number().positive(),
    value: mouthShape,
  })),
});

export const convertMouthCues = (
  input: unknown, fps: 24 | 30, offset: number,
): Actor["mouthCues"] => {
  const cues = [];
  let lastEnd = 0;
  for (const cue of rhubarbSchema.parse(input).mouthCues) {
    if (cue.end <= cue.start || cue.start < lastEnd) {
      throw new Error("Los intervalos de Rhubarb deben estar ordenados y no pueden superponerse");
    }
    lastEnd = cue.end;
    const from = Math.round(cue.start * fps);
    const durationInFrames = Math.round(cue.end * fps) - from;
    if (durationInFrames > 0) cues.push({from: offset + from, durationInFrames, shape: cue.value});
  }
  return cues;
};
