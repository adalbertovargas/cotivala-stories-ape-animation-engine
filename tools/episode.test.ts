import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import demo from "../episodes/season-01/episode-demo/timeline.json";
import {actingAt, jointAngleAt} from "../src/engine/animation/acting";
import {mouthAt} from "../src/engine/lipsync/lipsync";
import {getEpisodeMetadata, getTimeline} from "../src/engine/timeline/timeline";
import {readEpisode} from "../src/engine/timeline/validate";
import {demoPath, loadEpisode} from "./episode-input";
import {convertMouthCues} from "./rhubarb";

test("carga los recursos de la demo y calcula los cortes consecutivos", async () => {
  const episode = await loadEpisode(demoPath);
  assert.deepEqual(getEpisodeMetadata(episode), {width: 1080, height: 1920, fps: 30, durationInFrames: 360});
  assert.deepEqual(getTimeline(episode.scenes).clips.map(({from}) => from), [0, 165]);
  const horizontal = readEpisode({...episode, format: "horizontal", fps: 24});
  assert.deepEqual(getEpisodeMetadata(horizontal), {width: 1920, height: 1080, fps: 24, durationInFrames: 360});
});

test("la cadencia de actuación conserva el cue de boca por cuadro", () => {
  const actor = readEpisode(demo).scenes[0]?.actors[0];
  assert.ok(actor);
  assert.equal(actingAt(actor, 45).expression, "neutral");
  assert.equal(actingAt(actor, 46).expression, "worried");
  assert.equal(jointAngleAt(actor, "right-arm", 46), jointAngleAt(actor, "right-arm", 47));
  assert.equal(jointAngleAt({...actor, frameStep: 1}, "right-arm", 45), 32);
  assert.equal(mouthAt(actor.mouthCues, 58), "B");
  assert.equal(mouthAt(actor.mouthCues, 59), "D");
  assert.equal(mouthAt(actor.mouthCues, 71), "X");
});

test("rechaza referencias y tiempos inválidos", async () => {
  const episode = readEpisode(JSON.parse(await readFile(demoPath, "utf8")));
  const scene = episode.scenes[0];
  const line = scene?.dialogue[0];
  const actor = scene?.actors[0];
  assert.ok(scene && line && actor);

  assert.throws(() => readEpisode({
    ...episode, scenes: [{...scene, background: {color: "#000000", asset: "../secret.png"}}],
  }), /ruta relativa/);
  assert.throws(() => readEpisode({
    ...episode, scenes: [{...scene, dialogue: [{...line, actorId: "otro", durationInFrames: 1000}]}],
  }), /Actor desconocido/);
  assert.throws(() => readEpisode({
    ...episode, scenes: [{...scene, actors: [{...actor, acting: [{from: 10, joints: {"other-arm": 15}}]}]}],
  }), /Articulación desconocida/);
  assert.throws(() => readEpisode({
    ...episode, scenes: [{...scene, actors: [{...actor, mouthCues: [
      {from: 1, durationInFrames: 2, shape: "B"},
      {from: 2, durationInFrames: 2, shape: "C"},
    ]}]}],
  }), /superponerse/);
});

test("convierte cues contiguos de Rhubarb de segundos a cuadros", () => {
  const result = convertMouthCues({mouthCues: [
    {start: 0, end: 0.1, value: "X"},
    {start: 0.1, end: 0.15, value: "D"},
    {start: 0.15, end: 0.2, value: "B"},
  ]}, 24, 8);
  assert.deepEqual(result, [
    {from: 8, durationInFrames: 2, shape: "X"},
    {from: 10, durationInFrames: 2, shape: "D"},
    {from: 12, durationInFrames: 1, shape: "B"},
  ]);
});
