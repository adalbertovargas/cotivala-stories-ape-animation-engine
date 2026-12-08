import type {Actor, MouthShape} from "../../schemas/episode";
import {clipAt} from "../animation/keyframes";

export const mouthAt = (cues: Actor["mouthCues"], frame: number): MouthShape =>
  clipAt(cues, frame)?.shape ?? "X";
