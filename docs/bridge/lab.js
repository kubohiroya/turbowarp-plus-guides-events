const form = document.querySelector('#lab');
const fields = form.querySelector('fieldset');
const result = form.querySelector('output');
const modes = ['逐次', '1 Worker', '2 Worker', '4 Worker'];
for (const mode of modes) {
  if (mode !== '逐次') {
    document.querySelector('#checks').insertAdjacentHTML('beforeend',
      `<p><label>${mode} <select name="${mode}判定"><option>未確認</option><option>一致</option><option>不一致</option><option>利用不可</option></select></label></p>`);
  }
  document.querySelector('#rows').insertAdjacentHTML('beforeend',
    `<p><label>${mode} <input required name="${mode}" placeholder="例 120 118 125"></label></p>`);
}
form.oninput = () => {
  fields.disabled = [...form.querySelectorAll('select')].some(s => s.value !== '一致');
  result.value = '';
};
form.onsubmit = event => {
  event.preventDefault();
  if (fields.disabled) return;
  const medians = [];
  for (const mode of modes) {
    const values = form.elements.namedItem(mode).value.trim().split(/\s+/).map(Number);
    if (values.length !== 3 || values.some(v => !Number.isFinite(v) || v <= 0)) {
      result.value = mode + ' の正の測定値を3つ入力してください。';
      return;
    }
    medians.push(values.sort((a,b) => a-b)[1]);
  }
  result.value = modes.map((m,i) => m + ' ' + medians[i] + ' ms').join(' ／ ') +
    '　1→4 Worker ' + (medians[1]/medians[3]).toFixed(2) + '倍';
};
document.querySelector('#save').onclick = () => {
  const record = {...Object.fromEntries(new FormData(form)), summary:result.value};
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
  link.download = 'parallel-12.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
};
