function onTelegramAuth(user) {
  fetch('/api/auth/telegram', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(user)
  }).then(r => r.json()).then(d => {
    if (d.ok) {
      document.getElementById('auth').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      loadConnectors();
      startSSE();
      pollMetrics();
      loadStrategies();
      loadTrades();
    } else {
      alert('登录失败');
    }
  })
}

async function loadConnectors() {
  const r = await fetch('/api/market/connectors', { credentials: 'include' });
  const d = await r.json();
  document.getElementById('connectors').innerText = JSON.stringify(d.connectors, null, 2);
}

async function startEngine() {
  await fetch('/api/engine/start', { method: 'POST', credentials: 'include' });
  document.getElementById('status').innerText = '运行中';
}
async function stopEngine() {
  await fetch('/api/engine/stop', { method: 'POST', credentials: 'include' });
  document.getElementById('status').innerText = '已停止';
}

async function subscribeDefault() {
  await fetch('/api/market/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ symbolMap: { 'binance-spot': ['BTCUSDT'], 'backpack-spot': ['BTCUSDT'], 'okx-perp': ['BTCUSDT'] } })
  });
}

function startSSE() {
  const es = new EventSource('/api/market/events');
  function append(type, data) {
    const now = new Date().toLocaleTimeString();
    const line = `[${type}] ${now} ${data}\n`;
    const el = document.getElementById('events');
    el.textContent = line + el.textContent;
  }
  es.addEventListener('opportunity', (e) => append('opp', e.data));
  es.addEventListener('exec', (e) => append('exec', e.data));
}

async function pollMetrics() {
  const r = await fetch('/api/market/metrics', { credentials: 'include' });
  const d = await r.json();
  document.getElementById('metrics').innerText = JSON.stringify(d.metrics, null, 2);
  setTimeout(pollMetrics, 3000);
}

async function loadTrades() {
  const r = await fetch('/api/trades', { credentials: 'include' });
  const d = await r.json();
  document.getElementById('trades').innerText = JSON.stringify(d.trades, null, 2);
}

// buttons
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-start').addEventListener('click', startEngine);
  document.getElementById('btn-stop').addEventListener('click', stopEngine);
  document.getElementById('btn-sub').addEventListener('click', subscribeDefault);
  document.getElementById('btn-load-strategies').addEventListener('click', loadStrategies);
  document.getElementById('btn-load-trades').addEventListener('click', loadTrades);
  document.getElementById('btn-load-accounts').addEventListener('click', loadAccounts);
  document.getElementById('btn-create-acc').addEventListener('click', createAccount);
});
