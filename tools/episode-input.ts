import {readFile, stat} from "node:fs/promises";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
import type {Episode} from "../src/schemas/episode";
import {getRig} from "../src/engine/character/registry";
import {readEpisode} from "../src/engine/timeline/validate";

export const projectRoot = fileURLToPath(new URL("../", import.meta.url));
export const demoPath = resolve(projectRoot, "episodes/season-01/episode-demo/timeline.json");

const assetsIn = (episode: Episode) => {
  const files = new Set<string>();
  const include = (file?: string) => {
    if (file) files.add(file);
  };

  for (const scene of episode.scenes) {
    include(scene.background.asset);
    for (const prop of scene.props) include(prop.asset);
    for (const clip of scene.audio) include(clip.asset);
    for (const line of scene.dialogue) include(line.audio);
    for (const actor of scene.actors) {
      const rig = getRig(actor.rig);
      if (!rig) throw new Error(`Rig desconocido: ${actor.rig}`);
      include(rig.body.asset);
      include(rig.head.asset);
      Object.values(rig.joints).forEach((joint) => include(joint.asset));
      Object.values(rig.eyes.assets).forEach(include);
      Object.values(rig.mouth.assets).forEach(include);
    }
  }
  return files;
};

export const loadEpisode = async (source: string) => {
  const contents = (await readFile(source, "utf8")).replace(/^\uFEFF/, "");
  const episode = readEpisode(JSON.parse(contents));
  const assets = [...assetsIn(episode)];
  const found = await Promise.all(assets.map(async (path) => {
    try {
      return (await stat(resolve(projectRoot, "public", path))).isFile();
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") return false;
      throw error;
    }
  }));
  const missing = assets.filter((_, index) => !found[index]);
  if (missing.length > 0) throw new Error(`Faltan archivos en public/:\n${missing.join("\n")}`);
  return episode;
};
