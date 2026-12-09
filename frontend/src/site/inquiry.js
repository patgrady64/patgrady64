// Formspree form IDs are public submission identifiers, not API keys.
export async function submitInquiry(fields, category, formId, fetchImpl = globalThis.fetch) {
  const id = String(formId || '').trim();
  if (!/^[A-Za-z0-9]{4,64}$/.test(id)) {
    throw new Error('The contact service is not configured. Please email pgdevhouse@gmail.com directly.');
  }
  if (!['book', 'app'].includes(category)) throw new Error('Invalid inquiry category.');
  const name = String(fields.name || '').trim();
  const email = String(fields.email || '').trim();
  const interest = String(fields.app || '').trim();
  const message = String(fields.message || '').trim();
  if (fields.website || !name || name.length > 100 || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !interest || interest.length > 50 || message.length < 5 || message.length > 2000) {
    throw new Error('Please check your name, email, selection and message.');
  }
  const payload = {name, email, interest, category, message, subject: `PGDevHouse ${category} inquiry: ${interest}`, _gotcha: ''};
  let response;
  try {
    response = await fetchImpl(`https://formspree.io/f/${id}`, {
      method: 'POST', headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(payload), credentials: 'omit', redirect: 'error',
    });
  } catch {
    throw new Error('The contact service could not confirm your submission. Please email us directly if needed.');
  }
  const result = await response.json().catch(() => ({}));
  if (response.ok && result?.ok === true) return;
  if (response.status === 429) throw new Error('The contact service has reached a submission limit. Please try again later or email us directly.');
  throw new Error(`Unable to send your inquiry (HTTP ${response.status}). Please email us directly or try again later.`);
}
