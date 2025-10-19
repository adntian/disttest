async function loadAccounts() {
  const r = await fetch('/api/exchanges/accounts', { credentials: 'include' });
  const d = await r.json();
  const el = document.getElementById('accounts');
  el.innerText = JSON.stringify(d.accounts, null, 2);
}

async function createAccount() {
  const payload = {
    exchange: document.getElementById('acc-exchange').value,
    type: document.getElementById('acc-type').value,
    label: document.getElementById('acc-label').value,
    apiKey: document.getElementById('acc-key').value,
    apiSecret: document.getElementById('acc-secret').value,
    passphrase: document.getElementById('acc-pass').value,
  };
  await fetch('/api/exchanges/accounts', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(payload)
  });
  document.getElementById('acc-key').value = '';
  document.getElementById('acc-secret').value = '';
  document.getElementById('acc-pass').value = '';
  loadAccounts();
}
