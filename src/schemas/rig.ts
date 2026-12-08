import {z} from "zod";
import {assetPath, expression, identifier, mouthShape} from "./episode";

const layer = z.strictObject({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  width: z.number().positive().max(100),
});

const pivot = {
  pivotX: z.number().min(0).max(100),
  pivotY: z.number().min(0).max(100),
};

export const rigRegistrySchema = z.record(z.string(), z.strictObject({
  name: z.string().min(1),
  aspectRatio: z.number().positive(),
  body: layer.extend({asset: assetPath}),
  head: layer.extend({asset: assetPath, ...pivot}),
  joints: z.record(identifier, layer.extend({
    asset: assetPath,
    ...pivot,
    plane: z.enum(["behind-body", "in-front-of-body"]),
  })).default({}),
  eyes: layer.extend({assets: z.record(expression, assetPath)}),
  mouth: layer.extend({assets: z.partialRecord(mouthShape, assetPath)}),
}).superRefine((rig, ctx) => {
  if (!rig.mouth.assets.X) {
    ctx.addIssue({code: "custom", message: "Falta la boca de reposo X", path: ["mouth", "assets", "X"]});
  }
}));

export type Rig = z.output<typeof rigRegistrySchema>[string];
