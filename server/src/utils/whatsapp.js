/**
 * WhatsApp integration.
 * - wa.me links (frontend) work without API config.
 * - Automated notifications require WhatsApp Business Cloud API credentials.
 *   This function does NOT fake success; it no-ops safely when unconfigured.
 */
export async function sendWhatsAppNotification(toPhone, message) {
  const token = process.env.WHATSAPP_BUSINESS_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    console.log('[WhatsApp] API not configured; notification skipped.', { toPhone, message });
    return { sent: false, reason: 'not_configured' };
  }
  const to = String(toPhone).replace(/[^\d]/g, '');
  const url = `https://graph.facebook.com/v20.0/${phoneId}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: message } })
  });
  if (!res.ok) {
    const err = await res.text();
    console.error('[WhatsApp] send failed', err);
    return { sent: false, reason: 'api_error', details: err };
  }
  return { sent: true };
}

export function orderConfirmationMessage(order) {
  return `Coconut Grove: Thank you ${order.customer.name}! Your order ${order.orderNumber} (${order.orderType}) has been received. Total: PKR ${order.total}. Status: ${order.status}.`;
}
