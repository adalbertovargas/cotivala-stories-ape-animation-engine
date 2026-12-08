import type {ReactNode} from "react";
import type {Pose} from "../schemas/episode";

export const PlacedLayer = ({pose, children}: {pose: Pose; children: ReactNode}) => (
  <div style={{
    position: "absolute",
    left: `${pose.x}%`,
    top: `${pose.y}%`,
    width: `${pose.width}%`,
    translate: "-50% -100%",
    rotate: `${pose.rotate ?? 0}deg`,
    transformOrigin: "center bottom",
  }}>
    {children}
  </div>
);
