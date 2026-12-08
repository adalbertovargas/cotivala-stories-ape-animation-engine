import {readFile, writeFile} from "node:fs/promises";
import {z} from "zod";
import {episodeSchema} from "../src/schemas/episode";

const path = new URL("../schemas/episode.schema.json", import.meta.url);
const generated = JSON.stringify(z.toJSONSchema(episodeSchema, {io: "input"}), null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (await readFile(path, "utf8") !== generated) {
    console.error("El esquema publicado está desactualizado. Ejecuta npm run schema.");
    process.exitCode = 1;
  }
} else {
  await writeFile(path, generated);
}
