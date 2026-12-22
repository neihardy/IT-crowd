import { CHARACTERS, CHARACTER_ORDER } from './data';
import { addAwareness, addMessage, getTask, isTaskDone, updateWin } from './core';
import type { CharacterId, ChannelId, GameState } from './types';

interface TeamPost {
  sender: CharacterId;
  text: string;
}

function pick<T>(items: T[], random: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

function firstName(id: CharacterId): string {
  return CHARACTERS[id].firstName;
}

/* ------------------------------------------------------------------ */
/* Teams Chat: all-day chatter, social links and crazy stuff          */
/* ------------------------------------------------------------------ */

export const TEAMS_THREADS: TeamPost[][] = [
  [
    { sender: 'jonah', text: 'STOP EVERYTHING. https://vidloop.example/s/llama-on-a-forklift — a llama is driving a forklift. This is the best day of my life.' },
    { sender: 'klaus', text: 'That is a health and safety violation. I have watched it four times.' },
    { sender: 'nadia', text: 'Is the llama wearing a hi-vis vest? Because if yes, it is legally a colleague.' },
  ],
  [
    { sender: 'maya', text: 'Who put a picture of the printer on the printer with the caption "hang in there"? https://social.example/p/printer-motivation' },
    { sender: 'jonah', text: 'It looked sad. I was being supportive.' },
    { sender: 'rosemary', text: 'The printer is now on the agenda for Thursday. So is Jonah.' },
  ],
  [
    { sender: 'bruno', text: 'Night report: a fox sat in the car park for twenty minutes. https://chirper.example/trending/fox-returns-to-office' },
    { sender: 'nadia', text: 'Was it wearing a badge?' },
    { sender: 'bruno', text: 'No badge. I told it to sign in. It did not.' },
  ],
  [
    { sender: 'klaus', text: 'A colleague has sent me this. https://linkdrop.example/8-ways-to-sort-a-stapler I have already tried all eight.' },
    { sender: 'maya', text: 'Klaus, it is 9:04 in the morning.' },
    { sender: 'klaus', text: 'And the staplers are sorted. You are welcome.' },
  ],
  [
    { sender: 'nadia', text: 'A man tried to sign in with a library card and a photo of a passport. https://social.example/p/rise-of-the-guest-book' },
    { sender: 'bruno', text: 'Did you let him in?' },
    { sender: 'nadia', text: 'He wrote his name in the guest book twice. I am still deciding.' },
  ],
  [
    { sender: 'jonah', text: 'Unrelated: https://vidloop.example/s/robot-vacuum-vs-pigeon is the funniest thing on the internet.' },
    { sender: 'rosemary', text: 'Jonah. The payroll spreadsheet.' },
    { sender: 'jonah', text: 'The pigeon is winning, Rosemary. WATCH.' },
  ],
  [
    { sender: 'maya', text: 'Reminder: the kettle is not a network device. Somebody tried to give it an IP address. https://chirper.example/trending/smart-kettle' },
    { sender: 'jonah', text: 'It asked for one!' },
    { sender: 'klaus', text: 'It did not ask. You asked it.' },
  ],
  [
    { sender: 'rosemary', text: 'I see a rumour going round that the office fridge has its own weather system. https://linkdrop.example/fridge-weather-system' },
    { sender: 'nadia', text: 'It rained yoghurt on Tuesday.' },
    { sender: 'bruno', text: 'I can confirm. I did the forecourt report.' },
  ],
  [
    { sender: 'klaus', text: 'This article says a spreadsheet can be haunted. https://chirper.example/trending/haunted-spreadsheet I have audited ours. It is not haunted. It is merely rude.' },
    { sender: 'jonah', text: 'The #REF! errors are a ghost. A very specific ghost.' },
    { sender: 'maya', text: 'The ghost is called Carol from Finance. She inserted a column.' },
  ],
  [
    { sender: 'bruno', text: 'Someone left a mannequin in the lift lobby. https://social.example/p/mannequin-takes-the-lift' },
    { sender: 'nadia', text: 'I signed her in. She is very quiet.' },
    { sender: 'rosemary', text: 'Please sign her back out.' },
  ],
  [
    { sender: 'jonah', text: 'BREAKING: https://vidloop.example/s/cat-wins-chair-race. Our office cat has beaten Maya round the floor. Again.' },
    { sender: 'maya', text: 'The cat takes the corners inside. It is basically cheating.' },
    { sender: 'bruno', text: 'The cat also has no badge. I am building a case.' },
  ],
  [
    { sender: 'nadia', text: 'Who started the rumour that the site manager is a robot? https://chirper.example/trending/site-manager-watch' },
    { sender: 'jonah', text: 'He shouted about crumbs for four minutes without breathing. I have questions.' },
    { sender: 'klaus', text: 'He is not a robot. He is a man with a very clear vision for this floor.' },
  ],
  [
    { sender: 'rosemary', text: 'The quarterly highlights deck is due. https://social.example/p/rise-of-the-office-cat' },
    { sender: 'jonah', text: 'Can I add the llama video as a slide?' },
    { sender: 'rosemary', text: 'No.' },
    { sender: 'jonah', text: 'Can I add it as the background?' },
  ],
  [
    { sender: 'maya', text: 'The printer has been nominated for Employee of the Month. https://linkdrop.example/employee-of-the-month-printer' },
    { sender: 'klaus', text: 'It jams. It does not even attend the meetings.' },
    { sender: 'nadia', text: 'That is more than most of us.' },
  ],
  [
    { sender: 'bruno', text: 'I have found a second kettle in the stationery cupboard. https://vidloop.example/s/kettle-hidden-in-cupboard' },
    { sender: 'klaus', text: 'That cupboard is for stationery. Ordnung!' },
    { sender: 'maya', text: 'So that is where the kettle went.' },
  ],
];

export const TEAMS_BANTER: Record<CharacterId, string[]> = {
  maya: [
    "I have fixed the printer, the Wi-Fi, and my faith in this team. Two out of three are stable.",
    "Someone has put googly eyes on the server rack. I am not saying I approve. I am saying I understand.",
    "Hot take: the kettle should be on the org chart. It does more work than half of us.",
  ],
  jonah: [
    "Just saw a pigeon with a visitor badge. https://vidloop.example/s/pigeon-in-the-lift — no thoughts. Just vibes.",
    "I have found a website that can tell you your password's star sign. https://chirper.example/trending/password-horoscope Mine is 'vulnerable'.",
    "Petition to replace the ticket board with a leaderboard and a snack for first place.",
  ],
  rosemary: [
    "I see the Teams chat is very busy and the ticket board is not. Noted.",
    "Whoever keeps posting llama videos: I can see the timestamps. I can see all the timestamps.",
    "I am not saying no to the office ping-pong tournament. I am saying it is after the quarter closes.",
  ],
  klaus: [
    "I have colour-coded the Teams chat in my head. It is mostly orange.",
    "Someone moved my stapler three centimetres. I have started an investigation. https://social.example/p/stapler-gate",
    "In Germany we have a word for a chat like this: laut. Loud. Also a word for tidy: I am the only one using it.",
  ],
  bruno: [
    "A pigeon got into the server room. I escorted it out. It did not have a badge.",
    "There is a llama video going around. I have not watched it. I have watched it twice.",
    "Somebody has borrowed the night-shift torch. I am keeping a list. The list is long.",
  ],
  nadia: [
    "The biscuits at the front desk are for visitors. The visitors are not fast enough. https://social.example/p/biscuit-economy",
    "I just signed in a courier, a mannequin and a very confident pigeon. Only one of them had the right paperwork.",
    "Who keeps ordering pizza to the wrong floor? I am not complaining. I am asking for a friend.",
  ],
};

/* ------------------------------------------------------------------ */
/* Electrical problems                                                */
/* ------------------------------------------------------------------ */

const ELECTRICAL_ISSUES: { id: string; title: string; detail: string }[] = [
  {
    id: 'lights',
    title: 'The lights on Floor 3 are flickering',
    detail: 'The ceiling panels are buzzing and going dark one by one above the desks.',
  },
  {
    id: 'socket',
    title: 'The kitchen socket is sparking',
    detail: 'Someone plugged the kettle, the toaster and a desk fan into the same socket. Again.',
  },
  {
    id: 'fuse',
    title: 'The fuse box just tripped',
    detail: 'Half the floor is dark and the coffee machine is making a sad noise.',
  },
  {
    id: 'coffee',
    title: 'The coffee machine blew a fuse',
    detail: 'There was a pop, a puff of smoke and now nobody has coffee. This is an emergency.',
  },
  {
    id: 'monitors',
    title: 'The monitor bank is flickering and buzzing',
    detail: 'Jonah\'s screens are flashing like a disco and the tower is making a noise it should not make.',
  },
  {
    id: 'power',
    title: 'A power cut hit the east side of the floor',
    detail: 'Two desks are dark, the printer is dead and the lift lobby emergency lights are on.',
  },
  {
    id: 'cable',
    title: 'A scorched extension cable is smoking by the desks',
    detail: 'There is a burnt smell and a tangle of cables that Klaus has already labelled "not efficient".',
  },
  {
    id: 'emergency',
    title: 'The emergency lights came on for no reason',
    detail: 'The alarm panel is beeping and the whole floor is glowing green.',
  },
];

const ELECTRICAL_REACTIONS: TeamPost[] = [
  { sender: 'jonah', text: 'Uh. Is the ceiling supposed to be doing that? It is doing a thing.' },
  { sender: 'maya', text: 'Nobody touch anything. Especially not the fuse box.' },
  { sender: 'klaus', text: 'Nein, nein, nein. That is not in the maintenance plan.' },
  { sender: 'nadia', text: 'I am switching off the kettle. The kettle is not to be trusted.' },
  { sender: 'bruno', text: 'I have checked the plug. The plug is warm. This is bad.' },
  { sender: 'rosemary', text: 'Right. Everyone away from the wall. Maya, get on it, please.' },
];

const ELECTRICAL_REMINDERS: string[] = [
  'Is anyone going to fix this, or are we all just going to stare at it?',
  'Reminder: the electrics are still broken. Somebody type "fix the electrics" before the whole floor goes dark.',
  'The smell is getting worse. I am not saying it is a fire. I am saying it is trying.',
];

const ELECTRICAL_FIX: Record<CharacterId, string[]> = {
  maya: [
    'Fuse box reset, cables checked, kettle banned from that socket. The lights are back on. You are welcome.',
    'Found the bad fuse and replaced it. Also explained to the team that a kettle is not a space heater. All fixed.',
  ],
  jonah: [
    'Flipped the breaker, unplugged the toaster, and the screens are back! I am basically an electrician now.',
    'Reset the fuse box and gave the extension cable a stern talking-to. It is all working again.',
  ],
  rosemary: [
    'Fuse reset and facilities called. The power is back and the floor is safe. Let us keep it that way.',
    'I have sorted the electrics. If anyone plugs three appliances into one socket again, there will be a meeting.',
  ],
  klaus: [
    'Fuse replaced, cable replaced, socket labelled "DO NOT". Ordnung. The electricity is efficient again.',
    'The breaker is reset and the kettle has been formally warned. Alles in Ordnung.',
  ],
  bruno: [
    'I have isolated the faulty socket and reset the breaker. Area secure, power on. I logged it.',
    'Found the smoking cable, unplugged it and reset the fuse box. I will escort the next kettle myself.',
  ],
  nadia: [
    'I unplugged everything, reset the fuse and put the kettle on a timeout. All fixed!',
    'The socket is safe and the power is back. The biscuits survived. It is a good day.',
  ],
};

/* ------------------------------------------------------------------ */
/* Games the team plays instead of working                            */
/* ------------------------------------------------------------------ */

const GAMES: { id: string; title: string; start: string; end: (winner: string) => string }[] = [
  {
    id: 'chairs',
    title: 'Chair Football',
    start: 'Chair Football is ON! The wastepaper bin is the goal and the fire exit is definitely not.',
    end: (winner) => `Chair Football is over. ${winner} wins. The bin has been retired with honours.`,
  },
  {
    id: 'hide',
    title: 'Hide and Seek',
    start: 'Hide and Seek! Everyone on the floor is hiding. Klaus has made a map. That is cheating.',
    end: (winner) => `Hide and Seek is over. ${winner} found everyone. Klaus claims he was never hiding, he was auditing.`,
  },
  {
    id: 'mugs',
    title: 'Mug Curling',
    start: 'Mug Curling! Slide a mug across the desks and land it in the stapler box. Empty mugs only. Mostly.',
    end: (winner) => `Mug Curling is over. ${winner} takes the title. One mug did not survive. We will not speak of it.`,
  },
  {
    id: 'planes',
    title: 'Paper Plane Grand Prix',
    start: 'Paper Plane Grand Prix! The course runs from the window to the printer. The printer has been warned.',
    end: (winner) => `Paper Plane Grand Prix is over. ${winner} wins. Jonah is still arguing about wind conditions.`,
  },
  {
    id: 'fridge',
    title: 'Fridge Raid Relay',
    start: 'Fridge Raid Relay! Run to the kitchen, touch the fridge, and run back. Nobody tell the Site Manager.',
    end: (winner) => `Fridge Raid Relay is over. ${winner} wins. The fridge has filed a complaint.`,
  },
  {
    id: 'tug',
    title: 'Cable Tug-of-War',
    start: 'Cable Tug-of-War! Old network cables only. Do NOT use a live one. I am looking at you, Jonah.',
    end: (winner) => `Cable Tug-of-War is over. ${winner} wins. Several cables are now shorter, and slightly sad.`,
  },
  {
    id: 'limbo',
    title: 'Lift Lobby Limbo',
    start: 'Lift Lobby Limbo! How low can you go before the lift doors open?',
    end: (winner) => `Lift Lobby Limbo is over. ${winner} wins. A visitor watched the whole thing and joined in.`,
  },
  {
    id: 'biscuits',
    title: 'Biscuit Heist',
    start: 'Biscuit Heist! Sneak a biscuit from the security desk without Nadia seeing. Spoiler: she sees everything.',
    end: (winner) => `Biscuit Heist is over. ${winner} wins. Nadia let them. She always lets them.`,
  },
];

/* ------------------------------------------------------------------ */
/* Tickets closed with the wrong information                          */
/* ------------------------------------------------------------------ */

const WRONG_CLOSE_LINES: Record<CharacterId, (short: string) => string> = {
  maya: (short) => `Just closed "${short}". I used the notes from an old ticket. Same thing, right?`,
  jonah: (short) => `Closed "${short}"! I followed the instructions for a completely different printer. It is fine. Probably.`,
  rosemary: (short) => `I closed "${short}" earlier. I have just noticed the notes were for the wrong floor. Minor detail.`,
  klaus: (short) => `"${short}" is closed. I filed it under a different ticket's details. Do not tell anyone I said that.`,
  bruno: (short) => `I closed "${short}" using the night log. The night log is for a different building. Hm.`,
  nadia: (short) => `"${short}" is closed! Or... the sign-in sheet says it is a different ticket. Oops.`,
};

const WRONG_REACTIONS: ((short: string) => string)[] = [
  (short) => `Wait. "${short}"? That was the wrong ticket. Who gave you those notes?`,
  (short) => `That is not right. "${short}" is not fixed. Someone used the wrong information.`,
  () => 'I am reading the closure notes and I understand nothing. Those are not the right details.',
  (short) => `Hold on. "${short}" was closed from an old ticket. We need to re-open that before Rosemary sees it.`,
];

const WRONG_SYSTEM = (code: string, title: string) =>
  `⚠ ${code} · ${title} was closed with the wrong information. Tell someone to fix it, and the ticket will be re-opened and closed properly.`;

/* ------------------------------------------------------------------ */
/* Helpers used by the engine                                         */
/* ------------------------------------------------------------------ */

export function teamsReply(speaker: CharacterId, seed: number): string {
  const lines = TEAMS_BANTER[speaker];
  return lines[Math.abs(seed) % lines.length];
}

export function electricalFixLine(speaker: CharacterId): string {
  return ELECTRICAL_FIX[speaker][Math.floor(Math.random() * ELECTRICAL_FIX[speaker].length)];
}

/** Fix the active electrical problem. Returns true when there was one to fix. */
export function resolveElectrical(
  state: GameState,
  responder: CharacterId,
  channel: ChannelId,
  auto = false,
): boolean {
  if (!state.incident) return false;
  const title = state.incident.title;
  state.incident = null;
  addMessage(state, channel, 'system', 'system', `⚡ Electrical problem fixed: ${title}.`);
  const line = auto
    ? 'Facilities finally turned up and reset everything. The power is back. Please stop plugging kettles into extension leads.'
    : electricalFixLine(responder);
  addMessage(state, channel, responder, 'chat', line);
  addAwareness(state, responder, auto ? 0 : 4);
  return true;
}

/* ------------------------------------------------------------------ */
/* Random office events                                               */
/* ------------------------------------------------------------------ */

function postThread(state: GameState, thread: TeamPost[]): void {
  for (const post of thread) {
    addMessage(state, 'teams', post.sender, 'chat', post.text);
  }
}

function startGame(state: GameState, now: number, random: () => number): void {
  const def = pick(GAMES, random);
  const pool = [...CHARACTER_ORDER];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const players = pool.slice(0, 3 + Math.floor(random() * 3));
  state.game = { id: def.id, title: def.title, players, startedAt: now };
  const names = players.map(firstName);
  const nameList = names.length <= 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  addMessage(state, 'teams', 'system', 'system', `🎮 Game on: ${def.title}. ${nameList} are running around the floor.`);
  addMessage(state, 'teams', players[0], 'chat', def.start);
  addMessage(
    state,
    'teams',
    players[1] ?? players[0],
    'chat',
    pick(
      [
        'I am not playing. I am merely winning.',
        'Nobody tell the Site Manager. He is due back any minute.',
        'If Rosemary asks, we are doing a team-building exercise.',
        'This is the most productive I have felt all day.',
      ],
      random,
    ),
  );
}

function endGame(state: GameState, random: () => number): void {
  if (!state.game) return;
  const game = state.game;
  const winner = game.players[Math.floor(random() * game.players.length)];
  const def = GAMES.find((item) => item.id === game.id) ?? GAMES[0];
  addMessage(state, 'teams', winner, 'chat', def.end(firstName(winner)));
  addMessage(state, 'teams', 'system', 'system', `🎮 Game over: ${game.title}. Back to the desks. Some of them.`);
  state.game = null;
}

function startElectrical(state: GameState, now: number, random: () => number): void {
  const issue = pick(ELECTRICAL_ISSUES, random);
  state.incident = { ...issue, since: now };
  const reactors = [...ELECTRICAL_REACTIONS];
  for (let i = reactors.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [reactors[i], reactors[j]] = [reactors[j], reactors[i]];
  }
  for (const reaction of reactors.slice(0, 2)) {
    addMessage(state, 'teams', reaction.sender, 'chat', reaction.text);
  }
  addMessage(
    state,
    'teams',
    'system',
    'system',
    `⚡ Electrical problem: ${issue.title}. ${issue.detail} Type "fix the electrics" in any chat to get it fixed.`,
  );
}

function closeWithWrongInfo(state: GameState, random: () => number): boolean {
  const candidates = state.tasks.filter(isTaskDone);
  if (candidates.length === 0) return false;
  const task = getTask(state, pick(candidates, random).id);
  task.wrongInfo = true;

  const closer: CharacterId = task.assignee ?? pick(CHARACTER_ORDER, random);
  addMessage(state, 'teams', closer, 'chat', WRONG_CLOSE_LINES[closer](task.shortTitle));

  const others = CHARACTER_ORDER.filter((id) => id !== closer);
  const reactor = pick(others, random);
  const reaction = pick(WRONG_REACTIONS, random);
  addMessage(state, 'teams', reactor, 'chat', reaction(task.shortTitle));
  addMessage(state, 'teams', 'system', 'system', WRONG_SYSTEM(task.code, task.title));
  updateWin(state);
  return true;
}

/**
 * Advance the random office activity by one tick.
 * Can post Teams chatter, start or end a game, create an electrical problem,
 * or flag a closed ticket as closed with the wrong information.
 */
export function tickOffice(
  prev: GameState,
  now: number = Date.now(),
  random: () => number = Math.random,
): GameState {
  // A long-running electrical problem gets sorted by Facilities.
  if (prev.incident && now - prev.incident.since > 95000) {
    const state = structuredClone(prev);
    resolveElectrical(state, 'maya', 'teams', true);
    return state;
  }

  // End a game that has been going on for a while.
  if (prev.game && now - prev.game.startedAt > 32000 && random() < 0.65) {
    const state = structuredClone(prev);
    endGame(state, random);
    return state;
  }

  const roll = random();

  if (roll < 0.4) {
    const state = structuredClone(prev);
    const thread = pick(TEAMS_THREADS, random);
    postThread(state, thread);
    return state;
  }

  if (roll < 0.56) {
    const state = structuredClone(prev);
    if (state.game) {
      endGame(state, random);
    } else {
      startGame(state, now, random);
      addMessage(state, 'teams', 'system', 'system', 'Tickets can wait. The game cannot.');
    }
    return state;
  }

  if (roll < 0.7) {
    const state = structuredClone(prev);
    if (!state.incident) {
      startElectrical(state, now, random);
    } else {
      const speaker = pick(CHARACTER_ORDER, random);
      addMessage(state, 'teams', speaker, 'chat', pick(ELECTRICAL_REMINDERS, random));
    }
    return state;
  }

  if (roll < 0.83) {
    const state = structuredClone(prev);
    if (closeWithWrongInfo(state, random)) return state;
  }

  if (roll < 0.94) {
    const state = structuredClone(prev);
    const speaker = pick(CHARACTER_ORDER, random);
    addMessage(state, 'teams', speaker, 'chat', teamsReply(speaker, Math.floor(random() * 97)));
    return state;
  }

  return prev;
}
