// SPDX-License-Identifier: MPL-2.0
import {SpriteBuilder, block, equals, when, wait, clone} from '../../scripts/talk-sprite-builder.ts';
export function createPractice(unit: string, title: string) {
    const b = new SpriteBuilder('events-' + unit, title);
    for (const name of ['試合中', '星の数', '受信完了', '送信後の値', 'クローンか']) b.variable(name);
    const start = b.message('開始');
    const stop = b.message('終了');
    const reset = () => [block('looks_hide'), ...['試合中', '星の数', '受信完了', '送信後の値'].map(name => b.set(name, 0))];
    const begin = [b.set('試合中', 1), b.send(start), b.set('送信後の値', b.read('受信完了'))];
    b.stack([b.key('a'), ...(unit === 'ownership' ? [when(equals(b.read('試合中'), 0), begin)] : [...reset(), ...begin])]);
    b.stack([b.key('b'), ...reset(), b.set('試合中', 1), b.send(start, true), b.set('送信後の値', b.read('受信完了'))], 30, 380);
    b.stack([b.key('c'), ...reset(), b.set('試合中', 1), b.send(start), wait(0.05), b.send(stop, true)], 420, 380);
    b.stack([b.receive(start), when(equals(b.read('クローンか'), 0), [wait(0.25), when(unit === 'ownership' ? equals(b.read('試合中'), 1) : equals(1, 1),
        [b.change('星の数', 1), clone()]), b.set('受信完了', 1)])], 420, 40);
    b.stack([b.receive(stop), b.set('試合中', 0)], 820, 40);
    b.stack([block('control_start_as_clone'), b.set('クローンか', 1), block('looks_show'), wait(1), block('control_delete_this_clone')], 820, 600);
    b.stack([b.key('r'), ...reset()], 820, 380);
    b.note('Aは送って続ける、Bは受信側の完了を待つ例です。Cでは送信直後に終了します。「もし1=1」を「もし試合中=1」に変えると、終了後の加点を抑えられます。Rは初期化です。');
    return {target: b.target, check: {key: 'b', variables: {'星の数': 1, '受信完了': 1, '送信後の値': 1}}};
}
