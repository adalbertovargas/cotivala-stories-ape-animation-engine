import type {Episode} from "../../schemas/episode";

export const getTimeline = (scenes: Episode["scenes"]) => {
  let durationInFrames = 0;
  const clips = scenes.map((scene) => {
    const from = durationInFrames;
    durationInFrames += scene.durationInFrames;
    return {scene, from};
  });
  return {clips, durationInFrames};
};

export const getEpisodeMetadata = (episode: Episode) => {
  const vertical = episode.format === "vertical";
  return {
    width: vertical ? 1080 : 1920,
    height: vertical ? 1920 : 1080,
    fps: episode.fps,
    durationInFrames: getTimeline(episode.scenes).durationInFrames,
  };
};
