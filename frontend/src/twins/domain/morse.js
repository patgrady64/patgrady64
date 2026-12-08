export const MORSE = Object.freeze(Object.fromEntries([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"].map((c,i)=>[c, '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.'.split(' ')[i]])));
const REVERSE = Object.fromEntries(Object.entries(MORSE).map(([k,v])=>[v,k]));
export const normalizeAnswer = (text='') => text.trim().toUpperCase().replace(/\s+/g,' ');
export function encode(text) {
  return normalizeAnswer(text).split(' ').filter(Boolean).map(word=>[...word].map(c=>{if(!MORSE[c]) throw new Error(`Unsupported character: ${c}`);return MORSE[c];}).join(' ')).join(' / ');
}
export function decode(code) {
  const clean=code.trim().replace(/[·•]/g,'.').replace(/[−–—]/g,'-');
  if(!clean) return '';
  return clean.split('/').map(word=>{const tokens=word.trim().split(/\s+/);if(!word.trim()) throw new Error('Missing word between slashes.');return tokens.map(t=>{if(!REVERSE[t]) throw new Error(`Unknown Morse group: ${t}`);return REVERSE[t];}).join('');}).join(' ');
}
