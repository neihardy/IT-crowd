import { CHARACTERS, coreOrder } from './data';
import { addAwareness, addMessage, getTask, isTaskDone, updateWin } from './core';
import type { CharacterId, ChannelId, GameState, IssueKind, OfficeIssue } from './types';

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
/* Random office issues: electrical, leaks, doors, deliveries, guests */
/* ------------------------------------------------------------------ */

interface IssueDef {
  id: string;
  kind: IssueKind;
  title: string;
  detail: string;
  keywords: string[];
}

const ISSUES: IssueDef[] = [
  // Electrical
  {
    id: 'lights',
    kind: 'electrical',
    title: 'The lights on Floor 3 are flickering',
    detail: 'The ceiling panels are buzzing and going dark one by one above the desks.',
    keywords: ['lights', 'lighting', 'flicker', 'flickering', 'bulb', 'lamp', 'electrics', 'electrical'],
  },
  {
    id: 'socket',
    kind: 'electrical',
    title: 'The kitchen socket is sparking',
    detail: 'Someone plugged the kettle, the toaster and a desk fan into the same socket. Again.',
    keywords: ['socket', 'spark', 'sparks', 'sparking', 'plug', 'kettle', 'electrics', 'electrical'],
  },
  {
    id: 'fuse',
    kind: 'electrical',
    title: 'The fuse box just tripped',
    detail: 'Half the floor is dark and the coffee machine is making a sad noise.',
    keywords: ['fuse', 'fuse box', 'power', 'blackout', 'breaker', 'electrics', 'electrical'],
  },
  {
    id: 'coffee',
    kind: 'electrical',
    title: 'The coffee machine blew a fuse',
    detail: 'There was a pop, a puff of smoke and now nobody has coffee. This is an emergency.',
    keywords: ['coffee', 'coffee machine', 'fuse', 'electrics', 'electrical'],
  },
  {
    id: 'monitors',
    kind: 'electrical',
    title: 'The monitor bank is flickering and buzzing',
    detail: 'Jonah\'s screens are flashing like a disco and the tower is making a noise it should not make.',
    keywords: ['monitor', 'monitors', 'screens', 'flicker', 'flickering', 'electrics', 'electrical'],
  },
  {
    id: 'power',
    kind: 'electrical',
    title: 'A power cut hit the east side of the floor',
    detail: 'Two desks are dark, the printer is dead and the lift lobby emergency lights are on.',
    keywords: ['power', 'power cut', 'lights', 'electricity', 'electrics', 'electrical'],
  },
  {
    id: 'cable',
    kind: 'electrical',
    title: 'A scorched extension cable is smoking by the desks',
    detail: 'There is a burnt smell and a tangle of cables that Klaus has already labelled "not efficient".',
    keywords: ['cable', 'extension cable', 'smoke', 'smoking', 'wire', 'wires', 'electrics', 'electrical'],
  },
  {
    id: 'emergency',
    kind: 'electrical',
    title: 'The emergency lights came on for no reason',
    detail: 'The alarm panel is beeping and the whole floor is glowing green.',
    keywords: ['emergency lights', 'alarm', 'alarm panel', 'lights', 'electrics', 'electrical'],
  },

  // Leaks
  {
    id: 'ceiling-leak',
    kind: 'leak',
    title: 'Water is leaking through the ceiling',
    detail: 'A steady drip is coming through the ceiling tiles above the desks. There is already a bucket.',
    keywords: ['leak', 'leaking', 'drip', 'dripping', 'water', 'ceiling', 'pipe', 'bucket'],
  },
  {
    id: 'sink-leak',
    kind: 'leak',
    title: 'A pipe burst under the kitchen sink',
    detail: 'Water is spreading across the kitchen floor and the tea towels are losing.',
    keywords: ['leak', 'leaking', 'pipe', 'water', 'flood', 'flooding', 'sink', 'burst'],
  },
  {
    id: 'cooler-leak',
    kind: 'leak',
    title: 'The water cooler is leaking and flooding the carpet',
    detail: 'There is a small lake around the water cooler and a very worried rug.',
    keywords: ['leak', 'leaking', 'water cooler', 'water', 'flood', 'flooding', 'carpet'],
  },
  {
    id: 'radiator-leak',
    kind: 'leak',
    title: 'The radiator is leaking down the wall',
    detail: 'Water is running down the paintwork and pooling behind Klaus\'s filing cabinet.',
    keywords: ['leak', 'leaking', 'radiator', 'water', 'wall', 'pipe'],
  },
  {
    id: 'dishwasher-leak',
    kind: 'leak',
    title: 'The dishwasher is flooding the kitchen',
    detail: 'Soapy water is creeping towards the biscuit cupboard. This is now everyone\'s problem.',
    keywords: ['leak', 'leaking', 'dishwasher', 'flood', 'flooding', 'water', 'kitchen'],
  },

  // Broken doors
  {
    id: 'front-door',
    kind: 'door',
    title: 'The front door is stuck shut',
    detail: 'Nobody can get in or out. Nadia is waving at people through the glass.',
    keywords: ['door', 'front door', 'stuck', 'lock', 'locked'],
  },
  {
    id: 'badge-reader',
    kind: 'door',
    title: 'The badge reader on the lift lobby door is dead',
    detail: 'The little light is off and the door will not open for anyone\'s badge.',
    keywords: ['door', 'badge', 'badge reader', 'reader', 'lock', 'lift lobby'],
  },
  {
    id: 'server-door',
    kind: 'door',
    title: 'The server room door will not lock',
    detail: 'It swings open at the slightest breeze. Bruno is standing in front of it looking serious.',
    keywords: ['door', 'lock', 'server room', 'server', 'broken door'],
  },
  {
    id: 'auto-door',
    kind: 'door',
    title: 'The automatic door keeps opening and closing on its own',
    detail: 'It is letting a cold draught in every four seconds and nobody can concentrate.',
    keywords: ['door', 'automatic door', 'sensor', 'draft', 'draught'],
  },
  {
    id: 'back-door',
    kind: 'door',
    title: 'The back door has jammed open and the wind is howling in',
    detail: 'Loose papers are flying across the floor and the bin bags are making a break for it.',
    keywords: ['door', 'back door', 'wind', 'jam', 'jammed'],
  },

  // Lost deliveries
  {
    id: 'signed-delivery',
    kind: 'delivery',
    title: 'A signed-for delivery has gone missing',
    detail: 'The tracking says it was signed for on Floor 3. Nobody on Floor 3 has seen it.',
    keywords: ['delivery', 'deliveries', 'parcel', 'package', 'missing', 'courier', 'lost'],
  },
  {
    id: 'lobby-boxes',
    kind: 'delivery',
    title: 'The courier left twelve boxes in the lift lobby',
    detail: 'They are stacked by the lifts with no labels, no note and no courier in sight.',
    keywords: ['delivery', 'courier', 'boxes', 'parcel', 'package', 'lift lobby'],
  },
  {
    id: 'wrong-floor',
    kind: 'delivery',
    title: 'A parcel for Finance was delivered to Floor 2',
    detail: 'Finance is calling every ten minutes. The parcel is apparently two floors below us, guarded by a printer.',
    keywords: ['parcel', 'delivery', 'package', 'finance', 'wrong floor'],
  },
  {
    id: 'laptop-delivery',
    kind: 'delivery',
    title: 'The new laptop delivery never arrived',
    detail: 'Three laptops were due this morning. The courier says they were delivered. Somebody is lying.',
    keywords: ['delivery', 'laptops', 'laptop', 'order', 'courier', 'boxes'],
  },
  {
    id: 'rain-crate',
    kind: 'delivery',
    title: 'A crate of monitors is sitting outside in the rain',
    detail: 'It is beside the loading bay, getting wet, and the delivery note is turning to mush.',
    keywords: ['delivery', 'crate', 'monitors', 'boxes', 'loading bay', 'parcel'],
  },

  // Surprise visitors
  {
    id: 'tour',
    kind: 'visitor',
    title: 'A surprise tour of visitors is waiting in reception',
    detail: 'Eight people in matching lanyards want to see the office. They have already taken a biscuit each.',
    keywords: ['visitor', 'visitors', 'tour', 'reception', 'guests', 'guest'],
  },
  {
    id: 'reporter',
    kind: 'visitor',
    title: 'A reporter is in the lobby asking about the printer',
    detail: 'They have a notepad and a camera. They keep saying "so it jams every day?"',
    keywords: ['visitor', 'reporter', 'journalist', 'press', 'lobby', 'printer'],
  },
  {
    id: 'interview',
    kind: 'visitor',
    title: 'A job candidate has arrived an hour early for their interview',
    detail: 'They are sitting in reception, very nervous, and nobody knows which manager booked them.',
    keywords: ['visitor', 'candidate', 'interview', 'reception', 'guest'],
  },
  {
    id: 'inspector',
    kind: 'visitor',
    title: 'A fire inspector has turned up for a surprise check',
    detail: 'They are checking every door, cable and fire extinguisher on the floor. Start smiling.',
    keywords: ['visitor', 'inspector', 'inspection', 'fire', 'check', 'lobby'],
  },
  {
    id: 'llama',
    kind: 'visitor',
    title: 'Someone has brought a llama to work and it is waiting in the lobby',
    detail: 'It is wearing a visitor badge. Nobody knows who signed it in. It is eating a plant.',
    keywords: ['visitor', 'llama', 'guest', 'lobby', 'animal'],
  },
];

const REACTIONS_BY_KIND: Record<IssueKind, TeamPost[]> = {
  electrical: [
    { sender: 'jonah', text: 'Uh. Is the ceiling supposed to be doing that? It is doing a thing.' },
    { sender: 'maya', text: 'Nobody touch anything. Especially not the fuse box.' },
    { sender: 'klaus', text: 'Nein, nein, nein. That is not in the maintenance plan.' },
    { sender: 'nadia', text: 'I am switching off the kettle. The kettle is not to be trusted.' },
    { sender: 'bruno', text: 'I have checked the plug. The plug is warm. This is bad.' },
    { sender: 'rosemary', text: 'Right. Everyone away from the wall. Maya, get on it, please.' },
  ],
  leak: [
    { sender: 'jonah', text: 'The ceiling is dripping on my keyboard. It is NOT a feature.' },
    { sender: 'maya', text: 'Grab towels and call Facilities. And somebody move the server rack!' },
    { sender: 'klaus', text: 'Water belongs in pipes. This is not ordentlich.' },
    { sender: 'nadia', text: 'I have put a sign on it. The sign is getting wet.' },
    { sender: 'bruno', text: 'I have cordoned off the wet floor. Nobody crosses the tape.' },
    { sender: 'rosemary', text: 'A leak? Right. Fix it before it reaches the electrics.' },
  ],
  door: [
    { sender: 'bruno', text: 'The door is stuck. I have tried the handle, the shoulder and the look.' },
    { sender: 'nadia', text: 'I am signing people through the window. It is not ideal.' },
    { sender: 'rosemary', text: 'If that door stays broken, nobody can get to the quarter review. Fix it.' },
    { sender: 'klaus', text: 'A door that does not lock is not a door. It is a suggestion.' },
    { sender: 'jonah', text: 'I have kicked it. That usually works. It did not work.' },
    { sender: 'maya', text: 'Has anyone tried the door? Yes? Right. Then somebody call Facilities.' },
  ],
  delivery: [
    { sender: 'nadia', text: 'A courier left twelve boxes in the lift lobby and ran. They are not labelled.' },
    { sender: 'rosemary', text: 'Somewhere on this floor is a delivery with our name on it. Find it.' },
    { sender: 'bruno', text: 'I saw a van. I did not see a delivery. I have questions.' },
    { sender: 'jonah', text: 'If the missing boxes are snacks, I am not saying I hid them. But I might have.' },
    { sender: 'maya', text: 'We cannot image laptops we do not have. Find the delivery.' },
    { sender: 'klaus', text: 'A delivery without a label is just a box of chaos.' },
  ],
  visitor: [
    { sender: 'nadia', text: 'There is a visitor in reception asking for the manager. They have been waiting a while.' },
    { sender: 'rosemary', text: 'A surprise visitor? Right. Somebody give them a badge and a coffee.' },
    { sender: 'bruno', text: 'I have a visitor in the lobby. They say they are expected. Nobody expects them.' },
    { sender: 'klaus', text: 'An unplanned visitor is an unplanned meeting. This is a serious inefficiency.' },
    { sender: 'jonah', text: 'Is this the llama? Tell the llama I am a big fan.' },
    { sender: 'maya', text: 'Somebody look after the visitor before they start fixing things themselves.' },
  ],
};

const ISSUE_REMINDERS: string[] = [
  'Is anyone going to sort this, or are we all just going to stare at it?',
  'Reminder: this problem is still not fixed. Somebody say something in a chat before it gets worse.',
  'It is still happening. I am not saying it is a disaster. I am saying it is trying.',
];

const ISSUE_FIX_LINES: Record<IssueKind, string[]> = {
  electrical: [
    'Fuse box reset, cables checked, and the socket is safe again. Power is back on.',
    'Found the bad fuse and replaced it. The lights are back on. Nobody touch the kettle socket.',
    'Isolated the faulty cable, reset the breaker and logged it. All working again.',
    'Sorted the electrics, labelled the socket "DO NOT" and reset everything. Alles in Ordnung.',
  ],
  leak: [
    'Leak stopped, pipe tightened and the floor mopped. The bucket is back in the cupboard.',
    'Found the leak, shut off the water and called Facilities. The carpet is drying.',
    'Pipe wrapped, water off and a wet-floor sign up. No more drips.',
    'Leak fixed, ceiling tile replaced and the electronics are dry. Phew.',
  ],
  door: [
    'Door fixed, lock checked and badge reader rebooted. It opens and closes properly now.',
    'Unjammed the door, oiled the hinge and tested the lock twice. All good.',
    'Got the door working again. Badge in, door opens. Very advanced.',
    'Door repaired, sensor reset and a sign taken down. It behaves now.',
  ],
  delivery: [
    'Found the delivery, signed for it and moved the boxes to the right floor.',
    'Tracked down the missing parcel in the lift lobby and brought it up. It is on the desk.',
    'Delivery found, counted and labelled. Nothing is missing. The courier has been told.',
    'Sorted the boxes, signed the sheet and delivered everything to the right desks.',
  ],
  visitor: [
    'Visitor signed in, badge issued and escorted to the right room. Crisis over.',
    'Got the visitor a coffee and found who they were here to see. They are happy now.',
    'Sorted the visitor out and gave them a badge. They are on their way.',
    'Visitor checked in and looked after. I even found them a chair that is not on fire.',
  ],
};

export const ISSUE_META: Record<IssueKind, { label: string; hint: string; emoji: string }> = {
  electrical: { label: 'Electrical problem', hint: 'fix the electrics', emoji: '⚡' },
  leak: { label: 'Leak', hint: 'fix the leak', emoji: '💧' },
  door: { label: 'Broken door', hint: 'fix the door', emoji: '🚪' },
  delivery: { label: 'Lost delivery', hint: 'find the delivery', emoji: '📦' },
  visitor: { label: 'Surprise visitor', hint: 'help the visitor', emoji: '👋' },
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

/** Fix the active office issue. Returns true when there was one to fix. */
export function resolveIncident(
  state: GameState,
  responder: CharacterId,
  channel: ChannelId,
  auto = false,
): boolean {
  if (!state.incident) return false;
  const issue: OfficeIssue = state.incident;
  state.incident = null;
  const meta = ISSUE_META[issue.kind];
  addMessage(state, channel, 'system', 'system', `${meta.emoji} ${meta.label} fixed: ${issue.title}.`);
  const lines = ISSUE_FIX_LINES[issue.kind];
  const line = auto
    ? `Facilities finally turned up and sorted it: ${issue.title.toLowerCase()}.`
    : lines[Math.floor(Math.random() * lines.length)];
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
  const pool = [...coreOrder()];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const players = pool.slice(0, 3 + Math.floor(random() * 3));
  state.game = { id: def.id, title: def.title, players, startedAt: now };
  state.gameReminded = [];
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
  state.gameReminded = [];
}

function startIssue(state: GameState, now: number, random: () => number): void {
  const issue = pick(ISSUES, random);
  state.incident = { ...issue, keywords: [...issue.keywords], since: now };
  const reactors = [...REACTIONS_BY_KIND[issue.kind]];
  for (let i = reactors.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [reactors[i], reactors[j]] = [reactors[j], reactors[i]];
  }
  for (const reaction of reactors.slice(0, 2)) {
    addMessage(state, 'teams', reaction.sender, 'chat', reaction.text);
  }
  const meta = ISSUE_META[issue.kind];
  addMessage(
    state,
    'teams',
    'system',
    'system',
    `${meta.emoji} ${meta.label}: ${issue.title}. ${issue.detail} Type "${meta.hint}" in any chat to get it sorted.`,
  );
}

function closeWithWrongInfo(state: GameState, random: () => number): boolean {
  const candidates = state.tasks.filter(isTaskDone);
  if (candidates.length === 0) return false;
  const task = getTask(state, pick(candidates, random).id);
  task.wrongInfo = true;

  const closer: CharacterId = task.assignee && CHARACTERS[task.assignee] ? task.assignee : pick(coreOrder(), random);
  addMessage(state, 'teams', closer, 'chat', WRONG_CLOSE_LINES[closer](task.shortTitle));

  const others = coreOrder().filter((id) => id !== closer);
  const reactor = pick(others, random);
  const reaction = pick(WRONG_REACTIONS, random);
  addMessage(state, 'teams', reactor, 'chat', reaction(task.shortTitle));
  addMessage(state, 'teams', 'system', 'system', WRONG_SYSTEM(task.code, task.title));
  updateWin(state);
  return true;
}

/**
 * Advance the random office activity by one tick.
 * Can post Teams chatter, start or end a game, create an office issue
 * (electrical, leak, door, delivery or visitor), or flag a closed ticket
 * as closed with the wrong information.
 */
export function tickOffice(
  prev: GameState,
  now: number = Date.now(),
  random: () => number = Math.random,
): GameState {
  // A long-running office issue gets sorted by Facilities.
  if (prev.incident && now - prev.incident.since > 95000) {
    const state = structuredClone(prev);
    resolveIncident(state, 'maya', 'teams', true);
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
      startIssue(state, now, random);
    } else {
      const speaker = pick(coreOrder(), random);
      addMessage(state, 'teams', speaker, 'chat', pick(ISSUE_REMINDERS, random));
    }
    return state;
  }

  if (roll < 0.83) {
    const state = structuredClone(prev);
    if (closeWithWrongInfo(state, random)) return state;
  }

  if (roll < 0.94) {
    const state = structuredClone(prev);
    const speaker = pick(coreOrder(), random);
    addMessage(state, 'teams', speaker, 'chat', teamsReply(speaker, Math.floor(random() * 97)));
    return state;
  }

  return prev;
}
