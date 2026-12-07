const API_URL = import.meta.env.VITE_API_URL;

export async function fetchInitData() {
  if (!API_URL) return { status: 'mock' };
  const res = await fetch(`${API_URL}?action=init`);
  return res.json();
}

export async function fetchOrders() {
  if (!API_URL) return { status: 'success', orders: [] };
  const res = await fetch(`${API_URL}?action=orders`);
  return res.json();
}

export async function postAction(payload) {
  if (!API_URL) {
    if (payload.action === 'create_order') {
      const kodeUnik = Math.floor(101 + Math.random() * 399);
      return {
        status: 'success',
        order_id: 'RKN-' + Math.floor(100000 + Math.random() * 900000),
        kode_unik: kodeUnik,
        total_bayar: Number(payload.subtotal) + kodeUnik,
      };
    }
    if (payload.action === 'verify_admin') {
      return {
        status: payload.pin === '123456' ? 'success' : 'error',
        message: 'PIN salah',
      };
    }
    return { status: 'success' };
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return res.json();
}