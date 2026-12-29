export const PAYPAL_PROFILE = 'https://paypal.me/iamprg';
export const SUGGESTED_AMOUNTS = [5, 10, 25];

// The bare profile lets the donor enter any amount directly on PayPal.
export function donationUrl(amount) {
  return SUGGESTED_AMOUNTS.includes(amount) ? `${PAYPAL_PROFILE}/${amount}USD` : PAYPAL_PROFILE;
}
