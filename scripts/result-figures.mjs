const S=['試合中','星の数','受信完了','送信後の値'];
const repair=t=>{t.read('guard','OPERAND1','試合中');return [{script:'receive'}]};
export const settings={columns:1};
export const results={
 'events-entry':{'practice-2':{expect:{"星の数":1},caption:'Aを実行した約0.5秒後',alt:'ステージに星が一つ現れ、星の数は1、受信完了は1。',show:['星の数','受信完了'],stage:true,do:[['key','a'],['wait',500],['snap','Aの約0.5秒後']]}},
 'events-message':{'practice-2':{expect:{"星の数":1,"受信完了":1},caption:'Bを実行した結果：受け取った側の処理まで終わった',alt:'Bを実行した後、星の数は1、受信完了は1。',show:['星の数','受信完了'],do:[['key','b'],['wait',700],['snap','Bを実行した後']]}},
 'events-parallel':{'practice-1':{expect:{"受信完了":1,"送信後の値":0},caption:'Aでは、受信が終わる前に値を読んでいる',alt:'Aの直後は受信完了0、送信後の値0。約0.6秒後は受信完了が1になっても、送信後の値は0のまま。',show:['受信完了','送信後の値'],do:[['key','a'],['wait',50],['snap','Aの直後'],['wait',500],['snap','約0.6秒後']]},
  'practice-3':{expect:{"受信完了":1,"送信後の値":1},caption:'Bでは、受信が終わってから値を読む',alt:'Bの直後は受信完了0、送信後の値0。約0.6秒後は受信完了1、送信後の値1。',show:['受信完了','送信後の値'],do:[['key','b'],['wait',50],['snap','Bの直後'],['wait',500],['snap','約0.6秒後']]}},
 'events-race':{'practice-1':{expect:{"試合中":0,"星の数":1},caption:'終了した後なのに星が増えている',alt:'Cを実行した後、試合中は0、星の数は1。',show:['試合中','星の数'],do:[['key','c'],['wait',700],['snap','Cを実行した後']]}},
 'events-guard':{'practice-2':{expect:{"試合中":0,"星の数":0},caption:'条件を直した後のCでは、星が増えない',alt:'待機の後の条件が「もし 試合中＝1」に変わり、赤い枠で囲まれている。Cを実行した後、試合中は0、星の数は0。',show:['試合中','星の数'],edit:repair,do:[['key','c'],['wait',700],['snap','Cを実行した後']]},
  'practice-3':{expect:{"星の数":1},caption:'終了していないBでは、星が1つ増える',alt:'条件を直した後にBを実行すると、試合中は1、星の数は1。',show:['試合中','星の数'],edit:t=>{repair(t);t.marks.length=0;return []},do:[['key','b'],['wait',700],['snap','Bを実行した後']]}},
 'events-ownership':{'practice-1':{expect:{"星の数":1},caption:'2回目のAは受け付けられず、星の数は1のまま',alt:'1回目のAの後も、2回目のAの後も、試合中は1、星の数は1。',show:['試合中','星の数'],do:[['key','r'],['wait',200],['key','a'],['wait',600],['snap','1回目のA'],['key','a'],['wait',600],['snap','2回目のA']]},
  'practice-2':{expect:{"星の数":0},caption:'開始直後に終了すると、星は増えない',alt:'Cを実行した後、試合中は0、星の数は0。',show:['試合中','星の数'],do:[['key','r'],['wait',200],['key','c'],['wait',700],['snap','Cを実行した後']]}},
};
