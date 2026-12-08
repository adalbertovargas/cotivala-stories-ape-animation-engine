import {demoPath, loadEpisode} from "./episode-input";
import {getEpisodeMetadata} from "../src/engine/timeline/timeline";

try {
  const episode = await loadEpisode(process.argv[2] ?? demoPath);
  const {width, height, fps, durationInFrames} = getEpisodeMetadata(episode);
  console.log(`${episode.id} · ${width} × ${height} · ${fps} fps · ${durationInFrames} cuadros`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
