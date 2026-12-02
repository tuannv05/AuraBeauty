import { managementRequest } from '../catalog/managementApi.js';

export const ORDER_CHANGE_EVENT = 'aura:orders-updated';

export async function orderAction(user, path, body) {
  const result = await managementRequest(user, path, { method: 'PUT', signal: AbortSignal.timeout(20000), ...(body && { body: JSON.stringify(body) }) });
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ORDER_CHANGE_EVENT));
  return result;
}

export async function requestReturn(user, subOrderId, reason, evidence) {
  const result = await managementRequest(user, '/orders/sub-orders/' + encodeURIComponent(subOrderId) + '/disputes', {
    method: 'POST', signal: AbortSignal.timeout(20000), body: JSON.stringify({ reason, evidence })
  });
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ORDER_CHANGE_EVENT));
  return result;
}
