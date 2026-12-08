import type {ReactNode} from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import type {Scene} from "../../schemas/episode";
import {blend, progressAt} from "../animation/keyframes";

export const Camera = ({move, duration, children}: {
  move: NonNullable<Scene["camera"]>;
  duration: number;
  children: ReactNode;
}) => {
  const frame = useCurrentFrame();
  const progress = progressAt(frame, duration);
  const panX = blend(move.from.x, move.to.x, progress);
  const panY = blend(move.from.y, move.to.y, progress);

  return (
    <AbsoluteFill style={{
      translate: `${panX}% ${panY}%`,
      scale: blend(move.from.zoom, move.to.zoom, progress),
    }}>
      {children}
    </AbsoluteFill>
  );
};
