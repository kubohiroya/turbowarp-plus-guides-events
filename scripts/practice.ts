import {createHash} from 'node:crypto';
import {strToU8} from 'fflate';

function addSprite(project: any, files: Record<string, Uint8Array>, layer: number,
  name: string, blocks: Blocks, size = 50, variables = {}) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><path d="M30 2 37 21 58 22 42 36 48 57 30 45 12 57 18 36 2 22 23 21Z" fill="#ffc857" stroke="#ad6b20" stroke-width="2"/></svg>';
  const assetId = createHash('md5').update(svg).digest('hex'), md5ext = assetId + '.svg';
  files[md5ext] = strToU8(svg);
  project.targets.splice(1, 0, {isStage: false, name, variables, lists: {}, broadcasts: {},
    blocks, comments: {}, currentCostume: 0,
    costumes: [{name: '星', assetId, md5ext, dataFormat: 'svg', rotationCenterX: 30, rotationCenterY: 30}],
    sounds: [], volume: 100, layerOrder: layer, visible: false, x: 0, y: 0, size,
    direction: 90, draggable: false, rotationStyle: "don't rotate"});
}

type Blocks = Record<string, unknown>;

function script(blocks: Blocks, id: string, opcode: string, next: string | null,
  parent: string | null, inputs = {}, fields = {}, position?: [number, number], shadow = false) {
  blocks[id] = {opcode, next, parent, inputs, fields, shadow, topLevel: !!position,
    ...(position ? {x: position[0], y: position[1]} : {})};
}
const text = (s: string) => [1, [10, s]];
const number = (n: number) => [1, [4, String(n)]];

export function addPractice(project: any, files: Record<string, Uint8Array>, layer: number) {
  const stage = project.targets.find((target: any) => target.isStage);
  stage.variables['practice-match'] = ['試合', '終了'];
  stage.variables['practice-count'] = ['出現数', 0];
  stage.broadcasts['practice-boot'] = '試合を開始';
  const state = {VARIABLE: ['試合', 'practice-match']};
  const count = {VARIABLE: ['出現数', 'practice-count']};
  const b = stage.blocks;
  script(b, 'events-a', 'event_whenkeypressed', 'events-live', null, {}, {KEY_OPTION: ['a', null]}, [40, 680]);
  script(b, 'events-live', 'data_setvariableto', 'events-zero', 'events-a', {VALUE: text('プレイ中')}, state);
  script(b, 'events-zero', 'data_setvariableto', 'events-start', 'events-live', {VALUE: number(0)}, count);
  script(b, 'events-start', 'event_broadcast', null, 'events-zero', {BROADCAST_INPUT: [1, [11, '試合を開始', 'practice-boot']]});
  script(b, 'events-b', 'event_whenkeypressed', 'events-end', null, {}, {KEY_OPTION: ['b', null]}, [410, 680]);
  script(b, 'events-end', 'data_setvariableto', null, 'events-b', {VALUE: text('終了')}, state);
  const blocks: Blocks = {};
  script(blocks, 'events-receive', 'event_whenbroadcastreceived', 'events-repeat', null, {}, {BROADCAST_OPTION: ['試合を開始', 'practice-boot']}, [40, 40]);
  script(blocks, 'events-repeat', 'control_repeat', null, 'events-receive', {TIMES: number(8), SUBSTACK: [2, 'events-wait']});
  script(blocks, 'events-wait', 'control_wait', 'events-if', 'events-repeat', {DURATION: number(0.25)});
  script(blocks, 'events-if', 'control_if', null, 'events-wait', {CONDITION: [2, 'events-guard'], SUBSTACK: [2, 'events-increment']});
  script(blocks, 'events-guard', 'operator_equals', null, 'events-if', {OPERAND1: number(1), OPERAND2: number(1)});
  script(blocks, 'events-increment', 'data_changevariableby', null, 'events-if', {VALUE: number(1)}, count);
  addSprite(project, files, layer, '星出し係', blocks);
}
