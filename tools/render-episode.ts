import {spawnSync} from "node:child_process";
import {mkdtemp, mkdir, rm, writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";
import {demoPath, loadEpisode, projectRoot} from "./episode-input";

const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve("@remotion/cli/package.json")), "remotion-cli.js");

try {
  const episode = await loadEpisode(process.argv[2] ?? demoPath);
  const output = resolve(process.argv[3] ?? join(projectRoot, "renders", `${episode.id}.mp4`));
  await mkdir(dirname(output), {recursive: true});

  const temp = await mkdtemp(join(tmpdir(), "ape-render-"));
  try {
    const propsPath = join(temp, "props.json");
    await writeFile(propsPath, JSON.stringify(episode));
    const result = spawnSync(process.execPath, [
      cli, "render", "src/index.ts", "APE-Episode", output, "--codec=h264", `--props=${propsPath}`,
    ], {cwd: projectRoot, stdio: "inherit"});
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } finally {
    await rm(temp, {recursive: true, force: true});
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
