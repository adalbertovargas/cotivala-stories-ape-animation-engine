import {z} from "zod";
import {episodeSchema} from "../../schemas/episode";
import {getRig} from "../character/registry";

type Timed = {from: number; durationInFrames: number};
type Path = Array<string | number>;
type Report = (path: Path, message: string) => void;

const uniqueIds = (items: {id: string}[], path: Path, report: Report) => {
  const ids = new Set<string>();
  for (const [i, item] of items.entries()) {
    if (ids.has(item.id)) report([...path, i, "id"], `ID duplicado: ${item.id}`);
    ids.add(item.id);
  }
  return ids;
};

const checkRanges = (
  items: Timed[],
  sceneDuration: number,
  path: Path,
  report: Report,
  allowOverlap = false,
) => {
  let previousEnd = 0;
  for (const [i, item] of items.entries()) {
    const end = item.from + item.durationInFrames;
    if (end > sceneDuration) report([...path, i], "El intervalo rebasa la duración de la escena");
    if (!allowOverlap && item.from < previousEnd) {
      report([...path, i], "Los intervalos deben estar ordenados y no pueden superponerse");
    }
    previousEnd = Math.max(previousEnd, end);
  }
};

export const validatedEpisodeSchema = episodeSchema.superRefine((episode, ctx) => {
  const report: Report = (path, message) => ctx.addIssue({code: "custom", path, message});
  uniqueIds(episode.scenes, ["scenes"], report);

  for (const [i, scene] of episode.scenes.entries()) {
    const path = ["scenes", i];
    const actorIds = uniqueIds(scene.actors, [...path, "actors"], report);
    uniqueIds(scene.props, [...path, "props"], report);
    uniqueIds(scene.audio, [...path, "audio"], report);
    checkRanges(scene.dialogue, scene.durationInFrames, [...path, "dialogue"], report);
    checkRanges(scene.audio, scene.durationInFrames, [...path, "audio"], report, true);

    for (const [j, actor] of scene.actors.entries()) {
      const actorPath = [...path, "actors", j];
      const rig = getRig(actor.rig);
      if (!rig) report([...actorPath, "rig"], `Rig desconocido: ${actor.rig}`);
      let lastActingFrame = -1;
      for (const [k, cue] of actor.acting.entries()) {
        if (cue.from <= lastActingFrame || cue.from >= scene.durationInFrames) {
          report([...actorPath, "acting", k, "from"], "Los cuadros deben ser únicos, ascendentes y estar dentro de la escena");
        }
        lastActingFrame = cue.from;
        for (const joint of Object.keys(cue.joints ?? {})) {
          if (rig && !Object.hasOwn(rig.joints, joint)) {
            report([...actorPath, "acting", k, "joints", joint], `Articulación desconocida: ${joint}`);
          }
        }
      }
      checkRanges(actor.mouthCues, scene.durationInFrames, [...actorPath, "mouthCues"], report);

      for (const [k, cue] of actor.mouthCues.entries()) {
        if (rig && !rig.mouth.assets[cue.shape]) {
          report([...actorPath, "mouthCues", k, "shape"], `El rig ${actor.rig} no tiene la boca ${cue.shape}`);
        }
      }
    }

    for (const [j, line] of scene.dialogue.entries()) {
      if (!actorIds.has(line.actorId)) {
        report([...path, "dialogue", j, "actorId"], `Actor desconocido: ${line.actorId}`);
      }
    }
  }
});

export const readEpisode = (input: unknown) => {
  const result = validatedEpisodeSchema.safeParse(input);
  if (!result.success) throw new Error(z.prettifyError(result.error));
  return result.data;
};
