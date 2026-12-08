import {AbsoluteFill, Img, staticFile, useCurrentFrame} from "remotion";
import {PlacedLayer} from "../../components/PlacedLayer";
import type {Actor} from "../../schemas/episode";
import type {Rig} from "../../schemas/rig";
import {actingAt, jointAngleAt} from "../animation/acting";
import {eyesFor} from "../expression/expression";
import {mouthAt} from "../lipsync/lipsync";
import {getRig} from "./registry";

type Layer = {x: number; y: number; width: number};

const Part = ({layer, asset}: {layer: Layer; asset: string}) => (
  <Img src={staticFile(asset)} style={{
    position: "absolute",
    left: `${layer.x}%`,
    top: `${layer.y}%`,
    width: `${layer.width}%`,
  }} />
);

const Joints = ({actor, rig, frame, plane}: {
  actor: Actor;
  rig: Rig;
  frame: number;
  plane: Rig["joints"][string]["plane"];
}) => Object.entries(rig.joints).filter(([, joint]) => joint.plane === plane).map(([id, joint]) => (
  <Img key={id} src={staticFile(joint.asset)} style={{
    position: "absolute",
    left: `${joint.x}%`,
    top: `${joint.y}%`,
    width: `${joint.width}%`,
    rotate: `${jointAngleAt(actor, id, frame)}deg`,
    transformOrigin: `${joint.pivotX}% ${joint.pivotY}%`,
  }} />
));

const Art = ({actor, rig}: {actor: Actor; rig: Rig}) => {
  const frame = useCurrentFrame();
  const {pose, headTilt, expression} = actingAt(actor, frame);
  const mouth = rig.mouth.assets[mouthAt(actor.mouthCues, frame)] ?? rig.mouth.assets.X;

  return (
    <PlacedLayer pose={pose}>
      <div style={{position: "relative", aspectRatio: rig.aspectRatio}}>
        <Joints actor={actor} rig={rig} frame={frame} plane="behind-body" />
        <Part layer={rig.body} asset={rig.body.asset} />
        <Joints actor={actor} rig={rig} frame={frame} plane="in-front-of-body" />
        <AbsoluteFill style={{rotate: `${headTilt}deg`, transformOrigin: `${rig.head.pivotX}% ${rig.head.pivotY}%`}}>
          <Part layer={rig.head} asset={rig.head.asset} />
          <Part layer={rig.eyes} asset={eyesFor(rig, expression)} />
          {mouth && <Part layer={rig.mouth} asset={mouth} />}
        </AbsoluteFill>
      </div>
    </PlacedLayer>
  );
};

export const Character = ({actor}: {actor: Actor}) => {
  const rig = getRig(actor.rig);
  if (!rig) throw new Error(`Rig desconocido: ${actor.rig}`);
  return <Art actor={actor} rig={rig} />;
};
