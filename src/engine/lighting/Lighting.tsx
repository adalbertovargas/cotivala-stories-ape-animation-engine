import {AbsoluteFill} from "remotion";
import type {Scene} from "../../schemas/episode";

export const Lighting = ({lighting}: {lighting: NonNullable<Scene["lighting"]>}) => (
  <AbsoluteFill style={{backgroundColor: lighting.tint, opacity: lighting.opacity, pointerEvents: "none"}} />
);
