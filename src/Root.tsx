import {Composition} from "remotion";
import demo from "../episodes/season-01/episode-demo/timeline.json";
import {EpisodeComposition} from "./compositions/EpisodeComposition";
import {getEpisodeMetadata} from "./engine/timeline/timeline";
import {readEpisode} from "./engine/timeline/validate";

const defaultEpisode = readEpisode(demo);

export const Root = () => (
  <Composition
    id="APE-Episode"
    component={EpisodeComposition}
    defaultProps={defaultEpisode}
    {...getEpisodeMetadata(defaultEpisode)}
    calculateMetadata={({props}) => {
      const episode = readEpisode(props);
      return {...getEpisodeMetadata(episode), props: episode};
    }}
  />
);
