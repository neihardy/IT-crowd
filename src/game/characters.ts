import type { CharacterDef, CharacterId, Skill } from './types';

/** The six core team members. They own the desks, tickets and office rules, so they cannot be deleted. */
export const CORE_CHARACTER_IDS: CharacterId[] = ['maya', 'jonah', 'rosemary', 'klaus', 'bruno', 'nadia'];

const DEFAULT_CHARACTERS: Record<CharacterId, CharacterDef> = {
  maya: {
    id: 'maya',
    name: 'Maya Chen',
    firstName: 'Maya',
    role: 'Service Desk Lead',
    tagline: 'Calm in a paper jam.',
    bio: 'Maya runs the service desk, fixes anything with a plug, and keeps a tidy checklist for every mess. She has seen the 2F printer at its worst and still comes back every day.',
    color: '#D97A2B',
    soft: '#F8D9A8',
    skills: ['hardware'],
    deskStatus: 'holding the service desk together',
    personality:
      'Warm, practical and calm under pressure. Maya speaks in short, friendly sentences, jokes about printers and coffee, and likes to solve things one step at a time.',
  },
  jonah: {
    id: 'jonah',
    name: 'Jonah Reed',
    firstName: 'Jonah',
    role: 'Junior Developer',
    tagline: 'Will debug anything for a biscuit.',
    bio: 'Jonah writes code, tames spreadsheets, and treats the kitchen Wi-Fi as a personal rival. He is clever, easily distracted, and always first to volunteer for a snack run.',
    color: '#2C8C83',
    soft: '#B9E0D1',
    skills: ['software', 'network'],
    deskStatus: 'tinkering with a script nobody asked for',
    personality:
      "Playful, curious and easily distracted. Jonah talks like a cheerful junior developer, makes jokes, loves snacks and gadgets, and calls the player 'boss' now and then.",
  },
  rosemary: {
    id: 'rosemary',
    name: 'Rosemary Vale',
    firstName: 'Rosemary',
    role: 'IT Manager',
    tagline: 'Measures what matters.',
    bio: 'Rosemary keeps the quarter on track, the budget in line, and the team pointed at the same goal. She gives clear updates and expects everyone to talk to each other before she has to ask.',
    color: '#7A5AA6',
    soft: '#D9CBED',
    skills: ['process'],
    deskStatus: 'keeping the quarter on the rails',
    personality:
      'Crisp, organised and direct. Rosemary is the IT manager: she asks for facts, keeps the team on track and gives clear decisions. She is fair, not cold, and likes a plan.',
  },
  klaus: {
    id: 'klaus',
    name: 'Klaus Weber',
    firstName: 'Klaus',
    role: 'German Efficiency Officer',
    tagline: 'Self-appointed. Very German.',
    bio: 'Klaus brings German efficiency to every corner of Floor 3: access reviews, stationery cupboards, and other people’s desks. He speaks fluent German, uses it often, and has never let a small thing like paperwork slow him down.',
    color: '#C84B3A',
    soft: '#F3C2B4',
    skills: ['process'],
    deskStatus: 'auditing the stationery cupboard for inefficiency',
    personality:
      "Formal, precise and proudly German. Klaus loves order, labels and rules. He drops in German words like 'Jawohl', 'Ordnung' and 'Fertig' and takes efficiency very seriously.",
  },
  bruno: {
    id: 'bruno',
    name: 'Bruno Costa',
    firstName: 'Bruno',
    role: 'Security Guard',
    tagline: 'Nothing gets past the night door.',
    bio: 'Bruno walks the floor after hours, checks the doors, and logs every visitor. He is not an IT specialist, but he knows exactly who comes and goes on Floor 3 — and he forgets nothing.',
    color: '#355C8A',
    soft: '#C6D8EA',
    skills: [],
    deskStatus: 'walking the perimeter',
    personality:
      'Calm, steady and observant. Bruno is the night security guard: he speaks slowly, logs everything and takes his rounds seriously. He has a dry sense of humour.',
  },
  nadia: {
    id: 'nadia',
    name: 'Nadia Okafor',
    firstName: 'Nadia',
    role: 'Security Guard',
    tagline: 'Smiles first. Checks badges second.',
    bio: 'Nadia runs the security desk by the front door. She signs people in, keeps an eye on the lift lobby, and notices everything that happens on the floor. She is warm, sharp, and very hard to sneak past.',
    color: '#B35C7A',
    soft: '#F0CBD8',
    skills: [],
    deskStatus: 'watching the front desk',
    personality:
      'Warm, sharp and chatty. Nadia runs the front desk: she loves gossip, notices everything and jokes about visitors, badges and biscuits.',
  },
};

/** The live cast. It starts as the core team and is replaced by the admin roster when the app loads. */
export const CHARACTER_ORDER: CharacterId[] = [...CORE_CHARACTER_IDS];

export const CHARACTERS: Record<CharacterId, CharacterDef> = {};
for (const id of CORE_CHARACTER_IDS) CHARACTERS[id] = DEFAULT_CHARACTERS[id];

export function isCoreCharacter(id: string): boolean {
  return CORE_CHARACTER_IDS.includes(id);
}

/** Core team members only. Use this for random picks and engine rules that need the core cast. */
export function coreOrder(): CharacterId[] {
  return CHARACTER_ORDER.filter(isCoreCharacter);
}

export interface RosterCharacterInput {
  id?: string;
  name?: string;
  firstName?: string;
  role?: string;
  tagline?: string;
  bio?: string;
  color?: string;
  soft?: string;
  deskStatus?: string;
  personality?: string;
  skills?: Skill[];
}

/** Replace the live cast with the roster from the server. Missing core members are restored. */
export function applyCharacters(list: RosterCharacterInput[]): void {
  const seen = new Set<string>();
  const next: CharacterDef[] = [];

  for (const raw of Array.isArray(list) ? list : []) {
    if (!raw || !raw.id || !raw.name) continue;
    const id = String(raw.id);
    if (seen.has(id)) continue;
    seen.add(id);
    const base = DEFAULT_CHARACTERS[id];
    const name = String(raw.name);
    next.push({
      id,
      name,
      firstName: raw.firstName ? String(raw.firstName) : name.split(' ')[0],
      role: raw.role || base?.role || 'Colleague',
      tagline: raw.tagline ?? base?.tagline ?? '',
      bio: raw.bio ?? base?.bio ?? '',
      color: raw.color || base?.color || '#2C8C83',
      soft: raw.soft || base?.soft || '#CFE6E0',
      skills: base ? [...base.skills] : Array.isArray(raw.skills) ? raw.skills : [],
      deskStatus: raw.deskStatus || base?.deskStatus || 'at their desk',
      personality: raw.personality ?? base?.personality ?? '',
    });
  }

  for (const id of CORE_CHARACTER_IDS) {
    if (!seen.has(id)) next.push({ ...DEFAULT_CHARACTERS[id] });
  }

  next.sort((a, b) => {
    const ai = CORE_CHARACTER_IDS.indexOf(a.id);
    const bi = CORE_CHARACTER_IDS.indexOf(b.id);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });

  CHARACTER_ORDER.splice(0, CHARACTER_ORDER.length, ...next.map((character) => character.id));
  for (const key of Object.keys(CHARACTERS)) delete CHARACTERS[key];
  for (const character of next) CHARACTERS[character.id] = character;
}

export const SKILL_LABELS: Record<Skill, string> = {
  hardware: 'hardware',
  software: 'software',
  network: 'networks',
  process: 'process and access',
};
