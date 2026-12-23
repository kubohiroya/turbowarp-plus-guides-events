const el = id => document.getElementById(id);
const questions = ['入口はどこ？','上映は何時？'];
const answers = ['入口は東口です','上映は14時です'];
let online = false;
let pending = null;

function update(guest, desk, entry) {
  el('guest').textContent = guest;
  el('desk').textContent = desk;
  el('connect').disabled = online;
  el('close').disabled = el('invalid').disabled = !online;
  el('q1').disabled = el('q2').disabled = !online || pending !== null;
  el('reply').disabled = !online || pending === null;
  const row = document.createElement('li');
  row.textContent = entry;
  el('log').append(row);
  el('log').scrollTop = el('log').scrollHeight;
}
el('connect').onclick = () => {
  online = true;
  update('質問を選ぶ','質問を待つ','模擬接続');
};
el('close').onclick = () => {
  online = false;
  pending = null;
  update('切断','切断','切断・待ち状態を消去');
};
function receive(code) {
  if (!online) return;
  const i = ['[1]','[2]'].indexOf(code);
  if (i < 0 || pending !== null) {
    update(el('guest').textContent,el('desk').textContent,'未定義または処理中のため拒否');
    return;
  }
  pending=i;
  update('返信待ち',questions[i],code+' '+questions[i]);
}
el('q1').onclick = () => receive('[1]');
el('q2').onclick = () => receive('[2]');
el('invalid').onclick = () => receive('[9]');
el('reply').onclick = () => {
  if (!online || pending === null) return;
  const i = pending;
  pending = null;
  update(answers[i],'返信済み','['+(11+i)+'] '+answers[i]);
};

const modes=['同じ端末の2画面でのWebRTC通信','別端末2台でのWebRTC通信'];
const stages=['未実施','接続できなかった','接続のみ','質問の受信まで','返信を確認','切断を確認','再接続後も返信を確認'];
for (const mode of modes) {
  const label = document.createElement('label');
  label.textContent = mode+'　';
  const select=document.createElement('select');
  for (const stage of stages) select.add(new Option(stage));
  label.append(select);
  el('records').append(label);
}
el('save').onclick=()=>{
  const events=Array.from(el('log').children,x=>x.textContent);
  const results=Array.from(el('records').querySelectorAll('select'),(s,i)=>modes[i]+'　'+s.value);
  const lines=['【1画面の模擬実験】',...(events.length?events:['未実施']),'','【実通信の自己記録】',...results,'','【説明】',el('notes').value];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  a.download='network-desk.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
