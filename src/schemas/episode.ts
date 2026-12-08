import {z} from "zod";

export const identifier = z.string().regex(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/);
const label = z.string().trim().min(1);
const frame = z.int().nonnegative();
const durationInFrames = z.int().positive();
const timeRange = {from: frame, durationInFrames};
export const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const assetPath = z.string().regex(
  /^(?!.*(?:^|\/)\.{1,2}(?:\/|$))[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*$/,
  "Usa una ruta relativa a public/ con barras diagonales",
);
export const mouthShape = z.enum(["A", "B", "C", "D", "E", "F", "G", "H", "X"]);
export const expression = z.enum(["neutral", "worried", "happy"]);

const pose = z.strictObject({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  width: z.number().positive().max(100),
  rotate: z.number().optional(),
});

const cameraPose = z.strictObject({
  x: z.number().min(-100).max(100),
  y: z.number().min(-100).max(100),
  zoom: z.number().min(1).max(4),
});

const actingCue = z.strictObject({
  from: frame,
  pose: pose.optional(),
  headTilt: z.number().min(-45).max(45).optional(),
  expression: expression.optional(),
  joints: z.record(identifier, z.number().min(-180).max(180)).optional(),
}).refine((cue) => cue.pose || cue.headTilt !== undefined || cue.expression || Object.keys(cue.joints ?? {}).length > 0, {
  message: "Indica una pose, giro de cabeza, expresión o articulación",
});

const actor = z.strictObject({
  id: identifier,
  rig: identifier,
  pose,
  acting: z.array(actingCue).default([]),
  expression: expression.default("neutral"),
  frameStep: z.union([z.literal(1), z.literal(2)]).default(1),
  mouthCues: z.array(z.strictObject({...timeRange, shape: mouthShape})).default([]),
});

const prop = z.strictObject({
  id: identifier,
  asset: assetPath,
  pose,
  plane: z.enum(["background", "foreground"]).default("background"),
});

const audio = z.strictObject({
  id: identifier,
  ...timeRange,
  asset: assetPath,
  volume: z.number().min(0).max(1).default(1),
});

const dialogue = z.strictObject({
  ...timeRange,
  actorId: identifier,
  text: label,
  audio: assetPath.optional(),
});

const scene = z.strictObject({
  id: identifier,
  name: label,
  durationInFrames,
  background: z.strictObject({color, asset: assetPath.optional()}),
  camera: z.strictObject({from: cameraPose, to: cameraPose}).optional(),
  lighting: z.strictObject({
    tint: color,
    opacity: z.number().min(0).max(1),
  }).optional(),
  props: z.array(prop).default([]),
  actors: z.array(actor).default([]),
  dialogue: z.array(dialogue).default([]),
  audio: z.array(audio).default([]),
});

export const episodeSchema = z.strictObject({
  $schema: z.string().optional(),
  version: z.literal(1),
  id: identifier,
  title: label,
  format: z.enum(["vertical", "horizontal"]).default("vertical"),
  fps: z.union([z.literal(24), z.literal(30)]).default(30),
  scenes: z.array(scene).min(1),
});

export type Episode = z.output<typeof episodeSchema>;
export type Scene = z.output<typeof scene>;
export type Actor = z.output<typeof actor>;
export type Pose = z.output<typeof pose>;
export type CameraPose = z.output<typeof cameraPose>;
export type MouthShape = z.output<typeof mouthShape>;
