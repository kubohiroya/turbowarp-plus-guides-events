// SPDX-License-Identifier: MPL-2.0
import {SpriteBuilder, block, named, equals, when, wait, clone} from '@kubohiroya/turbowarp-plus-guides-template/src/talk-sprite-builder.mjs';
export function createPractice(unit: string, title: string) {
    const b = new SpriteBuilder('events-' + unit, title);
    for (const name of ['試合中', '星の数', '受信完了', '送信後の値', 'クローンか']) b.variable(name);
    const start = b.message('開始');
    const stop = b.message('終了');
    const reset = () => [block('looks_hide'), ...['試合中', '星の数', '受信完了', '送信後の値'].map(name => b.set(name, 0))];
    const begin = [b.set('試合中', 1), named('send', b.send(start)), b.set('送信後の値', b.read('受信完了'))];
    // A and B stay on the left. The Start receiver stays at the upper right, as the dialogue describes.
    // Named blocks let lesson lines point at them: {block: guard, input: OPERAND1}.
    b.stack([named('akey', b.key('a')), ...(unit === 'ownership' ? [named('accept', when(equals(b.read('試合中'), 0), begin))] : [...reset(), ...begin])]);
    b.stack([named('bkey', b.key('b')), ...reset(), b.set('試合中', 1), b.send(start, true), b.set('送信後の値', b.read('受信完了'))], 30, 536);
    // Leave space for the longer, unit-prefixed broadcast names in the combined course.
    const rightColumn = 822;
    b.stack([named('ckey', b.key('c')), ...reset(), b.set('試合中', 1), b.send(start), wait(0.05), b.send(stop, true)], rightColumn, 524);
    b.stack([named('receive', b.receive(start)), when(equals(b.read('クローンか'), 0), [wait(0.25), when(named('guard', unit === 'ownership' ? equals(b.read('試合中'), 1) : equals(1, 1)),
        [b.change('星の数', 1), clone()]), b.set('受信完了', 1)])], rightColumn, 40);
    b.stack([b.receive(stop), b.set('試合中', 0)], 434, 40);
    b.stack([named('clonehat', block('control_start_as_clone')), b.set('クローンか', 1), block('looks_show'), wait(1), block('control_delete_this_clone')], 434, 542);
    b.stack([named('rkey', b.key('r')), ...reset()], 434, 196);
    b.note('Aは送って続ける、Bは受信側の完了を待つ例です。Cでは送信直後に終了します。「もし1=1」を「もし試合中=1」に変えると、終了後の加点を抑えられます。Rは初期化です。',
        {x: 422, y: 814, width: 330, height: 194});
    return {target: b.target, check: {key: 'b', variables: {'星の数': 1, '受信完了': 1, '送信後の値': 1}}};
}
