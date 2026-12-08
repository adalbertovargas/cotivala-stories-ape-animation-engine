import {Audio} from "@remotion/media";
import {Sequence, staticFile} from "remotion";
import type {Scene} from "../../schemas/episode";

export const SceneAudio = ({audio, dialogue}: Pick<Scene, "audio" | "dialogue">) => (
  <>
    {audio.map((clip) => (
      <Sequence key={clip.id} name={clip.id} from={clip.from} durationInFrames={clip.durationInFrames} layout="none">
        <Audio src={staticFile(clip.asset)} volume={clip.volume} />
      </Sequence>
    ))}
    {dialogue.map((line) => line.audio && (
      <Sequence key={line.from} name={line.actorId} from={line.from} durationInFrames={line.durationInFrames} layout="none">
        <Audio src={staticFile(line.audio)} />
      </Sequence>
    ))}
  </>
);
