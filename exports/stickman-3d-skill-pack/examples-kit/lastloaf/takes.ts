// The Last Loaf camera: one continuous take per beat; keys land on the narration words.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {clock: [[-3.9, 2.35, 0.8], 0.45]};
export const TAKES: Take[] = [
  {name: 'run', why: 'establish the street, then ride with him as he runs in and stops at the door', keys: [
    K(R.run, 'youngman', 'WS', 8, 12, 38, {push: 1.06}),
    K(T('run', 'loaf'), 'youngman', 'MS', 15, 6, 40, {move: 'dolly', dur: 0.9, lead: 0.3, push: 1.05}),
    K(T('run', 'whole'), 'youngman', 'MCU', -32, 3, 40, {move: 'arc', dur: 0.8, lead: 0.3, push: 1.06})]},
  {name: 'pass', why: 'he pants; a woman strolls past; push to her humming face', keys: [
    K(R.pass, 'youngman', 'MS', 40, 4, 42, {push: 1.04}),
    K(T('pass', 'humming'), 'grandma', 'MCU', -30, 3, 40, {move: 'arc', dur: 0.8, lead: 0.3, push: 1.05})]},
  {name: 'door', why: 'cut: he bursts through the open door', keys: [K(R.door, 'youngman', 'MS', 45, 5, 42, {push: 1.08, roll: 3, roll1: 0})]},
  {name: 'clock', why: 'inside: the grocer points, the camera swings to the clock', keys: [
    K(R.clock, 'goldman', 'MS', 100, 6, 42, {push: 1.04}),
    K(T('clock', 'clock'), 'prop:clock', 'CU', 80, 2, 38, {move: 'dolly', dur: 0.7, lead: 0.2, push: 1.05})]},
  {name: 'watch', why: 'his wrist, then the shrug', keys: [K(R.watch, 'arms:youngman', 'MCU', 115, 3, 40, {push: 1.06})]},
  {name: 'cta', why: 'last frame on his face', keys: [K(R.cta, 'youngman', 'CU', 115, 3, 38, {push: 1.08})]},
];
export const KICKS: Kick[] = [{t: T('door', 'burst'), a: 1.0, z: 0.03}, {t: T('clock', 'five'), a: 0.8, z: 0.025}];   // flip kicks on the impacts (reference: 7 frames, decaying)
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
