// TEMPLATE solids for the checkers + gate waivers (every waiver needs a reason the user accepted).
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...[
  [-1.2, -0.85, 0, 2.6, 2.97, 4.1, 'door leaf L'], [0.85, 1.2, 0, 2.6, 2.97, 4.1, 'door leaf R']] as Box[]];
// the grocery set: nobody (and no camera) passes through the door leaves, counter, boards, barrel, crates
export const GROCERY: Box[] = [
  [-1.2, -0.85, 0, 2.6, 2.97, 4.1, 'door leaf L'], [0.85, 1.2, 0, 2.6, 2.97, 4.1, 'door leaf R'],
  [-3.25, -1.55, 0, 1.1, 1.2, 2.0, 'counter'], [2.2, 3.0, 0, 1.2, 4.45, 5.25, 'sandwich board R'], [-3.1, -2.3, 0, 1.2, 4.45, 5.25, 'sandwich board L'],
  [-3.9, -3.5, 0, 1.0, 4.55, 4.95, 'sign post'], [3.3, 3.9, 0, 0.7, 3.25, 3.85, 'barrel'], [-3.8, -3.1, 0, 0.5, 3.1, 3.95, 'crates'],
];
export const LOGIC_SOLIDS: Box[] = [...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')), ...GROCERY];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'run0', kind: 'OCCL', why: 'a lamp post wipes across the lens for 0.4 s during the lateral dolly (the references do the same foreground wipe with a locomotive); his face is clear before and after'},
];
