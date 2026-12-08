// Public catalog entries are used when a project has not yet been added through Admin.
// API entries take precedence, so existing screenshots, downloads and links remain intact.
export const SOCIAL = {
  github: 'https://github.com/patgrady64',
  linkedin: 'https://www.linkedin.com/in/patgrady64/',
  youtube: 'https://www.youtube.com/@iminvisibl2u',
  idleverse: 'https://github.com/patgrady64/IdleVerse',
};
export const CATEGORIES = [
  { id: 'software', label: 'Apps' }, { id: 'systems', label: 'Systems' },
  { id: 'games', label: 'Games' }, { id: 'tools', label: 'Utilities' },
  { id: 'books', label: 'Books' },
];
const item = (title, project_type, _category, description, tech_stack = []) => ({
  title, project_type, _category, description, tech_stack, status: 'In development',
});
export const LOCAL_PROJECTS = [
  item('SinceWhen', 'Android app', 'software', 'Track how much time has passed since an event and count down to upcoming dates.', ['Android', 'When series']),
  item('DueWhen', 'Android app', 'software', 'Keep recurring bills and payment deadlines organized, with reminders and due-date tracking.', ['Android', 'When series']),
  item('TakeWhen', 'Android app', 'software', 'Organize medication schedules, reminders, inventory and refills.', ['Android', 'When series']),
  item('PicRoulette', 'Android app', 'software', 'Rediscover your photo collection with randomized slideshows, albums and smart recency-based selection.', ['Android']),
  item('PocketSeal', 'Android app', 'software', 'An offline-first document scanner and secure wallet for receipts, documents and personal IDs.', ['Android']),
  item('DevicePulse', 'Android app', 'tools', 'Device information and benchmarks that explain what is being tested and what the results mean.', ['Android']),
  item('PageNest', 'Browser extension', 'tools', 'A personal browser homepage for organizing saved websites into collections, tags and favorites.'),
  item('QueueTube', 'Browser extension', 'tools', 'A dedicated watch-later queue for collecting, organizing and revisiting YouTube videos.'),
  item('ClipCrop', 'macOS utility', 'tools', 'A focused clipboard and image-cropping utility for everyday workflows.', ['macOS']),
  item('SleepToggle', 'macOS utility', 'tools', 'A small utility for controlling whether a Mac goes to sleep.', ['macOS']),
  item('Meltdown', 'Idle game', 'games', 'A heat-management idle game featuring upgrades, automation and mini-games.', ['Godot']),
  item('PC Strong', 'System', 'systems', 'A planned PGDevHouse software system.'),
  item('DiamondFlow', 'System', 'systems', 'A planned PGDevHouse software system.'),
  item('Lumen Grove', 'Novel', 'books', 'A fiction manuscript undergoing final publication preparation.'),
  item('Method Over Magic', 'Book & workbook', 'books', 'A practical, secular recovery workbook that translates 12-step ideas into concrete reflection, behavior change and repeatable methods without requiring religious belief.'),
  item('Station Four', 'Novel', 'books', 'A solitary emergency relay operator receives impossible distress calls from a town destroyed in 1984 during a devastating ice storm.'),
  item('No Clean Hands', 'Novel', 'books', 'Five years after the collapse, the infected regain their minds but not their bodies. A father searches for his daughter in fortified New Haven.'),
  item('No Fixed Address', 'Novel', 'books', 'A thriller about a driver drawn into a dangerous conspiracy involving technology, deception and corporate fraud.'),
];
export const normalizeList = value => Array.isArray(value) ? value.filter(Boolean) : typeof value === 'string' ? value.split(/[;,]/).map(v => v.trim()).filter(Boolean) : [];
export const brandText = value => typeof value === 'string' ? value.replace(/patgrady64/gi, 'PGDevHouse') : value;
const titleKey = title => String(title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
export function projectCategory(project) {
  if (CATEGORIES.some(c => c.id === project._category)) return project._category;
  const known = LOCAL_PROJECTS.find(p => titleKey(p.title) === titleKey(project.title));
  if (known) return known._category;
  const source = [project.project_type, ...normalizeList(project.architecture_tags), ...normalizeList(project.tech_stack)].join(' ').toLowerCase();
  if (/book|novel|writing|workbook|memoir|fiction|nonfiction|author/.test(source)) return 'books';
  if (/game|unity|gaming|interactive/.test(source)) return 'games';
  if (/system|product|suite|platform|coach|workflow/.test(source)) return 'systems';
  if (/utility|tool|extension|launcher|tweak/.test(source)) return 'tools';
  return 'software';
}
export function mergeProjects(remote = [], local = LOCAL_PROJECTS) {
  const merged = new Map(local.map(p => [titleKey(p.title), p]));
  for (const p of remote) {
    if (!p || !p.title) continue;
    const key = titleKey(p.title);
    // Keep API records authoritative. Do not carry over draft labels onto published records.
    merged.set(key, { ...p, _category: projectCategory(p) });
  }
  return [...merged.values()];
}
export function matchesProject(project, query) {
  return [project.title, project.description, project.project_type, ...normalizeList(project.tech_stack), ...normalizeList(project.architecture_tags)].join(' ').toLowerCase().includes(query.trim().toLowerCase());
}
export function youtubeId(value = '') {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    const host = url.hostname.toLowerCase();
    const id = host === 'youtu.be' ? url.pathname.split('/')[1] : ['youtube.com','www.youtube.com','m.youtube.com'].includes(host) ? url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] : '';
    return /^[\w-]{11}$/.test(id || '') ? id : '';
  } catch { return ''; }
}
export function safeHttpUrl(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
