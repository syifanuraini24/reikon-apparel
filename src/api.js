const API_URL = import.meta.env.VITE_API_URL;

export async function fetchInitData() {
  const res = await fetch(`${API_URL}?action=init`);
  return res.json();
}

export async function fetchOrders() {
  const res = await fetch(`${API_URL}?action=orders`);
  return res.json();
}

export async function postAction(payload) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return res.json();
}