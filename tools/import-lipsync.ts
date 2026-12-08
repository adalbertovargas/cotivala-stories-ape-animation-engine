import {readFile} from "node:fs/promises";
import {convertMouthCues} from "./rhubarb";

try {
  const [path, fpsArg, offsetArg = "0"] = process.argv.slice(2);
  const fps = Number(fpsArg);
  const offset = Number(offsetArg);
  if (!path || (fps !== 24 && fps !== 30) || !Number.isSafeInteger(offset) || offset < 0) {
    throw new Error("Uso: npm run lipsync -- <rhubarb.json> <24|30> [cuadro-inicial]");
  }
  const input = JSON.parse(await readFile(path, "utf8"));
  console.log(JSON.stringify(convertMouthCues(input, fps, offset), null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
