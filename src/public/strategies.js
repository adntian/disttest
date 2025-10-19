async function loadStrategies() {
  const r = await fetch('/api/strategies', { credentials: 'include' });
  const d = await r.json();
  const list = d.strategies || [];
  const c = document.getElementById('strategies');
  c.innerHTML = '';
  for (const s of list) {
    const div = document.createElement('div');
    div.className = 'strategy';
    div.innerHTML = `
      <div><b>${s.name}</b> <small>(${s.id})</small></div>
      <div>类型：${s.type}</div>
      <div>参数：<code>${JSON.stringify(s.params || s.defaultParams)}</code></div>
      <div>
        <label>minSpread: <input data-id="${s.id}" class="minSpread" type="number" step="0.0001" value="${(s.params?.minSpread ?? s.defaultParams?.minSpread ?? 0.0005)}" /></label>
        <button data-id="${s.id}" class="save">保存</button>
      </div>
    `;
    c.appendChild(div);
  }
  for (const btn of document.querySelectorAll('button.save')) {
    btn.addEventListener('click', async (e) => {
      const id = e.target.getAttribute('data-id');
      const val = document.querySelector(`input.minSpread[data-id="${id}"]`).value;
      const payload = { minSpread: Number(val) };
      const r = await fetch(`/api/strategies/${id}/params`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(payload) });
      const d = await r.json();
      alert('已保存: ' + JSON.stringify(d.params));
      loadStrategies();
    });
  }
}
