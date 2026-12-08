import {AbsoluteFill, Img, staticFile} from "remotion";
import {Captions} from "../../components/Captions";
import {PlacedLayer} from "../../components/PlacedLayer";
import type {Scene} from "../../schemas/episode";
import {SceneAudio} from "../audio/SceneAudio";
import {Camera} from "../camera/Camera";
import {Character} from "../character/Character";
import {Lighting} from "../lighting/Lighting";

const PropLayers = ({props, plane}: {props: Scene["props"]; plane: Scene["props"][number]["plane"]}) =>
  props.filter((prop) => prop.plane === plane).map((prop) => (
    <PlacedLayer key={prop.id} pose={prop.pose}>
      <Img src={staticFile(prop.asset)} style={{width: "100%", display: "block"}} />
    </PlacedLayer>
  ));

export const SceneView = ({scene}: {scene: Scene}) => {
  const art = (
    <>
      {scene.background.asset && (
        <Img src={staticFile(scene.background.asset)} style={{
          position: "absolute", width: "100%", height: "100%", objectFit: "cover",
        }} />
      )}
      <PropLayers props={scene.props} plane="background" />
      {scene.actors.map((actor) => <Character key={actor.id} actor={actor} />)}
      <PropLayers props={scene.props} plane="foreground" />
    </>
  );

  return (
    <AbsoluteFill style={{backgroundColor: scene.background.color, overflow: "hidden"}}>
      {scene.camera ? <Camera move={scene.camera} duration={scene.durationInFrames}>{art}</Camera> : art}
      {scene.lighting && <Lighting lighting={scene.lighting} />}
      <Captions dialogue={scene.dialogue} />
      <SceneAudio audio={scene.audio} dialogue={scene.dialogue} />
    </AbsoluteFill>
  );
};
