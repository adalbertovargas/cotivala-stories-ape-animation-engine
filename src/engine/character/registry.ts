import source from "../../../assets/character-rigs.json";
import {rigRegistrySchema} from "../../schemas/rig";

export const rigs = rigRegistrySchema.parse(source);

export const getRig = (id: string) => Object.hasOwn(rigs, id) ? rigs[id] : undefined;
