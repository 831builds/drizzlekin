// Names and other words that come from a stranger, before they reach this screen.
// The words we don't allow are kept as numbers, so the list itself isn't lying around in the code.

const ANYWHERE = new Set([
  '19mj789', '1ogqgnx', '1pui64u', '15fvo3p', '157bpup', '11sx6ip', '1wfnhou', 'f79hgw', '1ubmu64', '1wktobu',
  '1ycbij3', '1p1uv49', '1x6y0cl', '1fcbu2d', 'dn85c5', '1q5twaw', '1vhn6s4', '1tagl0t', '1doppeb', '16hn6os',
  'eb3vxx', '8tzc1s', '1j8db50', '1fhrpsv', 'q9z33v', '29c4dz', 'f7vlr8', '3oq1e6', '1gsde8x', 'w1l9s4',
  'yy78ri', 'ykn8e7',
]);
const WHOLE_WORD = new Set([
  '1ddoja5', '6ichpm', 'vm7u20', '5kl94a', '1v7p2w2', '1sm6vk3', 'z4446r', 'xxxopf', '1imuurv', 'dtul2g',
  '19dmk05', '5wga14', '10yzs8e', '66k1j3', '1kkzf58', 'akzob1', '1jpkpg0', '1qvyz90', 'jqtfgm',
]);
const LENGTHS = [4, 5, 6, 7, 8, 9, 10];

const LOOKS_LIKE = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g' };

function number(word) {
  let n = 2166136261;
  for (const c of word) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
  return n.toString(36);
}

function hides(letters) {
  for (const size of LENGTHS) {
    for (let i = 0; i + size <= letters.length; i++) if (ANYWHERE.has(number(letters.slice(i, i + size)))) return true;
  }
  return false;
}

// Is this name fine to show to somebody who doesn't know you?
export function niceName(name) {
  const text = String(name || '').toLowerCase();
  if (!text.trim() || (text.match(/\d/g) || []).length > 3) return false; // no phone numbers
  if (/\.(com|net|org|gg|io|me|tv)\b/.test(text)) return false;

  const plain = text.replace(/\d/g, d => LOOKS_LIKE[d] || '');
  const letters = plain.replace(/[^a-z]/g, '');
  if (hides(letters) || hides(letters.replace(/(.)\1+/g, '$1'))) return false;
  return !plain.split(/[^a-z]+/).some(word => WHOLE_WORD.has(number(word))) && !WHOLE_WORD.has(number(letters));
}
