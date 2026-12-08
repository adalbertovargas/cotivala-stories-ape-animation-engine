import {AbsoluteFill, Sequence} from "remotion";
import type {Episode} from "../schemas/episode";
import {SceneView} from "../engine/scene/SceneView";
import {getTimeline} from "../engine/timeline/timeline";

export const EpisodeComposition = (episode: Episode) => (
  <AbsoluteFill>
    {getTimeline(episode.scenes).clips.map(({scene, from}) => (
      <Sequence key={scene.id} name={scene.name} from={from} durationInFrames={scene.durationInFrames}>
        <SceneView scene={scene} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
