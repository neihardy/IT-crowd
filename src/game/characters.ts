import type { CharacterDef, CharacterId, Skill } from './types';

export const CHARACTER_ORDER: CharacterId[] = ['maya', 'jonah', 'rosemary', 'klaus'];

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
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
  },
};

export const SKILL_LABELS: Record<Skill, string> = {
  hardware: 'hardware',
  software: 'software',
  network: 'networks',
  process: 'process and access',
};
