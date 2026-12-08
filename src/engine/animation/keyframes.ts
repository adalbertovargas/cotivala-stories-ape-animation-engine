export const steppedFrame = (frame: number, step: 1 | 2) => frame - frame % step;

export const progressAt = (frame: number, duration: number) => {
  const finalFrame = Math.max(1, duration - 1);
  return Math.max(0, Math.min(frame / finalFrame, 1));
};

export const blend = (from: number, to: number, progress: number) => from + (to - from) * progress;

export const clipAt = <T extends {from: number; durationInFrames: number}>(clips: T[], frame: number) =>
  clips.find((clip) => frame >= clip.from && frame < clip.from + clip.durationInFrames);
