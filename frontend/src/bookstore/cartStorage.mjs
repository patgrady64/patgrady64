// A cart is browser-local, but never shared between authenticated identities.
export const guestScope = 'pgdh.cart.v2.guest';
export const cartScope = (userId) => userId ? `pgdh.cart.v2.user.${userId}` : guestScope;

export function createCartStorage(storage, normalize) {
  const clean = items => normalize(Array.isArray(items) ? items : []);
  function read(scope) {
    try { return clean(JSON.parse(storage()?.getItem(scope) ?? '[]')); }
    catch { return []; }
  }
  function write(scope, items) {
    const cart = clean(items);
    try { const target = storage(); if (!target) return false; target.setItem(scope, JSON.stringify(cart)); return true; }
    catch { return false; }
  }
  function discard(scope) {
    try { storage()?.removeItem(scope); } catch { /* Storage may be disabled. */ }
  }
  function enter(scope, previous) {
    // The old key has no owner information: never import it into an account.
    discard('pgdh.cart');
    const current = read(scope);
    // Transfer only an actual guest-to-user transition, never another user's cart.
    if (previous?.scope === guestScope && scope !== guestScope) {
      const merged = clean([...current, ...previous.items]);
      if (write(scope, merged)) discard(guestScope);
      return merged;
    }
    return current;
  }
  return {read, write, enter, clean};
}
