import {useCurrentFrame, useVideoConfig} from "remotion";
import type {Scene} from "../schemas/episode";
import {clipAt} from "../engine/animation/keyframes";

export const Captions = ({dialogue}: Pick<Scene, "dialogue">) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const line = clipAt(dialogue, frame);
  if (!line) return null;

  return (
    <div style={{
      position: "absolute",
      bottom: "11%",
      left: "8%",
      right: "8%",
      display: "flex",
      justifyContent: "center",
      textAlign: "center",
      font: `700 ${Math.round(Math.min(width, height) * 0.049)}px/1.22 system-ui, sans-serif`,
      color: "#fff",
    }}>
      <span style={{padding: "0.32em 0.52em", backgroundColor: "#101820e8", borderRadius: "0.2em"}}>
        {line.text}
      </span>
    </div>
  );
};
