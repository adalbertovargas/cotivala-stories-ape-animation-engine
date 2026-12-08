import type {Actor} from "../../schemas/episode";
import type {Rig} from "../../schemas/rig";

export const eyesFor = (rig: Rig, expression: Actor["expression"]) => rig.eyes.assets[expression];
