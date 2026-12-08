import type {Actor, Pose} from "../../schemas/episode";
import {blend, steppedFrame} from "./keyframes";

const blendPose = (a: Pose, b: Pose, progress: number): Pose => ({
  x: blend(a.x, b.x, progress),
  y: blend(a.y, b.y, progress),
  width: blend(a.width, b.width, progress),
  rotate: blend(a.rotate ?? 0, b.rotate ?? 0, progress),
});

const sample = <T>(
  cues: Actor["acting"],
  frame: number,
  initial: T,
  getValue: (cue: Actor["acting"][number]) => T | undefined,
  mix: (a: T, b: T, t: number) => T,
) => {
  let previous = initial;
  let previousFrame = 0;

  for (const cue of cues) {
    const target = getValue(cue);
    if (target === undefined) continue;
    if (cue.from > frame) {
      return mix(previous, target, (frame - previousFrame) / (cue.from - previousFrame));
    }
    previous = target;
    previousFrame = cue.from;
  }
  return previous;
};

export const actingAt = (actor: Actor, frame: number) => {
  const actingFrame = steppedFrame(frame, actor.frameStep);
  return {
    pose: sample(actor.acting, actingFrame, actor.pose, (cue) => cue.pose, blendPose),
    headTilt: sample(actor.acting, actingFrame, 0, (cue) => cue.headTilt, blend),
    expression: sample(
      actor.acting, actingFrame, actor.expression, (cue) => cue.expression, (previous) => previous,
    ),
  };
};

export const jointAngleAt = (actor: Actor, joint: string, frame: number) =>
  sample(actor.acting, steppedFrame(frame, actor.frameStep), 0, (cue) =>
    cue.joints && Object.hasOwn(cue.joints, joint) ? cue.joints[joint] : undefined, blend);
