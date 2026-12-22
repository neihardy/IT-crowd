import {
  AWARENESS_GOAL,
  CHARACTERS,
  CHARACTER_ORDER,
  INITIAL_AWARENESS,
  INITIAL_KNOWLEDGE,
  TASKS,
} from './data';
import type {
  ChannelId,
  CharacterId,
  CharacterState,
  ExchangeMeta,
  GameState,
  Message,
  MessageKind,
  Metrics,
  SenderId,
  Skill,
  TaskState,
} from './types';

export const STATE_VERSION = 6;

export function channelOrder(): ChannelId[] {
  return ['team', 'teams', ...CHARACTER_ORDER];
}

export const CHANNEL_META: Record<ChannelId, { name: string; sub: string }> = {
  team: { name: 'The Huddle', sub: 'Team stand-ups' },
  teams: { name: 'Teams Chat', sub: 'All-day group chat' },
  maya: { name: 'Maya Chen', sub: 'Service Desk Lead' },
  jonah: { name: 'Jonah Reed', sub: 'Junior Developer' },
  rosemary: { name: 'Rosemary Vale', sub: 'IT Manager' },
  klaus: { name: 'Klaus Weber', sub: 'German Efficiency Officer' },
  bruno: { name: 'Bruno Costa', sub: 'Security Guard' },
  nadia: { name: 'Nadia Okafor', sub: 'Security Guard' },
};

const NAME_ALIASES: Record<CharacterId, string[]> = {
  maya: ['maya', 'chen'],
  jonah: ['jonah', 'reed', 'junior developer', 'developer', 'junior dev', 'dev'],
  rosemary: ['rosemary', 'vale', 'the manager', 'our manager', 'manager'],
  klaus: ['klaus', 'weber', 'herr weber', 'the german', 'german guy', 'the german guy', 'german efficiency officer'],
  bruno: ['bruno', 'costa', 'the security guard', 'security guard', 'the night guard', 'night guard', 'the guard'],
  nadia: ['nadia', 'okafor', 'the front desk guard', 'front desk guard', 'day guard', 'the other guard'],
};

/* ------------------------------------------------------------------ */
/* Seeds                                                              */
/* ------------------------------------------------------------------ */

export function newState(): GameState {
  const now = Date.now();
  const chats: Record<ChannelId, Message[]> = { team: [], teams: [] };
  for (const id of CHARACTER_ORDER) chats[id] = [];
  let nextId = 1;

  const add = (channel: ChannelId, sender: SenderId, kind: MessageKind, text: string) => {
    chats[channel].push({
      id: `m${nextId++}`,
      sender,
      kind,
      text,
      timestamp: now - 90000 + nextId * 4200,
    });
  };

  add(
    'team',
    'system',
    'system',
    "Welcome to The Huddle. This is where the team comes together for a stand-up. Everyone shares what they are working on, and everyone learns what everyone knows. Call a stand-up whenever you like. More talking means more awareness.",
  );

  add(
    'teams',
    'system',
    'system',
    'Floor 3 Teams Chat. Everyone on the floor posts here all day: links, gossip, games and general chaos. Say anything you like.',
  );
  add(
    'teams',
    'jonah',
    'chat',
    'Has everyone seen this? https://vidloop.example/s/office-cat-vs-robot-vacuum — the cat wins. I have never been prouder.',
  );
  add(
    'teams',
    'klaus',
    'chat',
    '@Jonah. That link is not efficient. I have added it to my Important Folder. https://linkdrop.example/8-ways-to-sort-a-stapler',
  );
  add(
    'teams',
    'nadia',
    'chat',
    'A man just tried to sign in with a library card and a photo of a passport. I let him sign the guest book twice.',
  );
  add(
    'teams',
    'maya',
    'chat',
    'New rule: nobody touches the fuse box. I am looking at you, Jonah. https://social.example/trending/floor3-fridge',
  );

  add(
    'maya',
    'maya',
    'chat',
    "Morning, boss. Maya here — keeper of the help desk and the only person who knows how the 2F printer likes to be asked. The printer is jammed, the new starter laptops need imaging, and I'm ready. Tell me what to do, ask how work is going, or tell me to talk to someone.",
  );

  add(
    'jonah',
    'jonah',
    'chat',
    "Hey, boss! Jonah, junior developer, snack enthusiast. The Wi-Fi near the kitchen is being dramatic and the payroll sheet is throwing #REF! errors. I can fix both. Probably. Ask me for an update, give me a job, or tell me to go talk to someone. Talking is how we all get smarter around here.",
  );

  add(
    'rosemary',
    'rosemary',
    'chat',
    "Welcome to the team. I'm Rosemary, IT Manager. I keep the quarter on track. My read this morning: the printer and Wi-Fi are urgent, the access review needs an owner, and the team knows less about each other's work than I'd like. Ask me how work is going whenever you need the picture. If you want someone else to take something on, tell me — I'll have a word with them.",
  );

  add(
    'klaus',
    'klaus',
    'chat',
    "Guten Morgen. Klaus Weber, German Efficiency Officer. Self-appointed — standards matter. My processes are ordentlich, in good order. My knowledge of the team is currently... überschaubar. Limited. Give me a ticket and I will deliver results. Or make us talk, so everyone knows what is happening. In Germany we call this 'Abstimmung' — a quick sync. I recommend it.",
  );

  add(
    'bruno',
    'bruno',
    'chat',
    "Evening, boss. Bruno Costa, security. I walk the floor, check the doors, and log every visitor. I am not an IT specialist, but I know who comes and goes on Floor 3. Tell me what to do, ask how work is going, or tell me to talk to someone. I will keep an eye on it.",
  );

  add(
    'nadia',
    'nadia',
    'chat',
    "Hi, boss. Nadia Okafor, on the security desk by the front door. I sign people in and out, and I notice more than people think. Ask me for an update, give me a job, or tell me to sync with someone. I am happy to help.",
  );

  const team = {} as Record<CharacterId, CharacterState>;
  for (const id of CHARACTER_ORDER) {
    const knowledge = INITIAL_KNOWLEDGE[id];
    team[id] = {
      awareness: INITIAL_AWARENESS[id] ?? 25,
      knownTasks: knowledge ? [...knowledge.tasks] : [],
      knownTeammates: knowledge ? [...knowledge.teammates] : [],
    };
  }

  const unread: Record<ChannelId, number> = { team: 0, teams: 0 };
  for (const id of CHARACTER_ORDER) unread[id] = 0;

  return {
    version: STATE_VERSION,
    activeChannel: 'maya',
    chats,
    unread,
    tasks: TASKS.map((task) => ({ ...task, status: 'open', assignee: null, stepsDone: 0 })),
    team,
    pairCounts: {},
    standupCount: 0,
    incident: null,
    game: null,
    gameReminded: [],
    nextId,
    won: false,
    justWon: false,
  };
}

/** Add channels and team data for new characters, and drop channels for deleted ones. */
export function syncRoster(prev: GameState): GameState {
  const channels: ChannelId[] = ['team', 'teams', ...CHARACTER_ORDER];
  const state = structuredClone(prev);
  let changed = false;

  for (const channel of channels) {
    if (!Array.isArray(state.chats[channel])) {
      state.chats[channel] = [];
      changed = true;
    }
    if (typeof state.unread[channel] !== 'number') {
      state.unread[channel] = 0;
      changed = true;
    }
  }
  for (const key of Object.keys(state.chats)) {
    if (!channels.includes(key)) {
      delete state.chats[key];
      changed = true;
    }
  }
  for (const key of Object.keys(state.unread)) {
    if (!channels.includes(key)) {
      delete state.unread[key];
      changed = true;
    }
  }

  for (const id of CHARACTER_ORDER) {
    if (!state.team[id]) {
      const knowledge = INITIAL_KNOWLEDGE[id];
      state.team[id] = {
        awareness: INITIAL_AWARENESS[id] ?? 25,
        knownTasks: knowledge ? [...knowledge.tasks] : [],
        knownTeammates: knowledge ? [...knowledge.teammates] : [],
      };
      changed = true;
    }
  }
  for (const key of Object.keys(state.team)) {
    if (!CHARACTER_ORDER.includes(key)) {
      delete state.team[key];
      changed = true;
    }
  }

  if (!channels.includes(state.activeChannel)) {
    state.activeChannel = 'maya';
    changed = true;
  }
  if (state.game) {
    const players = state.game.players.filter((id) => CHARACTER_ORDER.includes(id));
    if (players.length === 0) {
      state.game = null;
      changed = true;
    } else if (players.length !== state.game.players.length) {
      state.game.players = players;
      changed = true;
    }
  }
  if (state.gameReminded.some((id) => !CHARACTER_ORDER.includes(id))) {
    state.gameReminded = state.gameReminded.filter((id) => CHARACTER_ORDER.includes(id));
    changed = true;
  }

  return changed ? state : prev;
}

export function openChannel(prev: GameState, channel: ChannelId): GameState {
  if (prev.activeChannel === channel && prev.unread[channel] === 0) return prev;
  const state = structuredClone(prev);
  state.activeChannel = channel;
  state.unread[channel] = 0;
  return state;
}

export function ackWin(prev: GameState): GameState {
  if (!prev.justWon) return prev;
  const state = structuredClone(prev);
  state.justWon = false;
  return state;
}

export function postUserMessage(prev: GameState, channel: ChannelId, rawText: string): GameState {
  const text = rawText.trim();
  if (!text) return prev;
  const state = structuredClone(prev);
  state.activeChannel = channel;
  state.unread[channel] = 0;
  addMessage(state, channel, 'user', 'user', text);
  return state;
}

/* ------------------------------------------------------------------ */
/* Text helpers                                                       */
/* ------------------------------------------------------------------ */

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function isWordChar(ch: string | undefined): boolean {
  return !!ch && /[a-z0-9]/.test(ch);
}

export function findPhraseIndex(text: string, phrase: string): number {
  const needle = phrase.toLowerCase();
  let from = 0;
  while (from <= text.length) {
    const i = text.indexOf(needle, from);
    if (i === -1) return -1;
    if (!isWordChar(text[i - 1]) && !isWordChar(text[i + needle.length])) return i;
    from = i + 1;
  }
  return -1;
}

export function containsPhrase(text: string, phrase: string): boolean {
  return findPhraseIndex(text, phrase) >= 0;
}

export function matchTasks(norm: string): string[] {
  const hits: { id: string; pos: number }[] = [];
  for (const task of TASKS) {
    let pos = Infinity;
    for (const keyword of task.keywords) {
      const i = findPhraseIndex(norm, keyword);
      if (i >= 0) pos = Math.min(pos, i);
    }
    if (pos < Infinity) hits.push({ id: task.id, pos });
  }
  return hits.sort((a, b) => a.pos - b.pos).map((hit) => hit.id);
}

/** People named in the text, in the order they are mentioned. */
export function findPeople(norm: string): CharacterId[] {
  const hits: { id: CharacterId; pos: number }[] = [];
  for (const id of CHARACTER_ORDER) {
    const person = CHARACTERS[id];
    const aliases =
      NAME_ALIASES[id] ??
      [id, person?.name, person?.firstName, person?.role]
        .filter(Boolean)
        .map((alias) => String(alias).toLowerCase());
    let pos = Infinity;
    for (const alias of aliases) {
      const i = findPhraseIndex(norm, alias);
      if (i >= 0) pos = Math.min(pos, i);
    }
    if (pos < Infinity) hits.push({ id, pos });
  }
  return hits.sort((a, b) => a.pos - b.pos).map((hit) => hit.id);
}

export function isStandupRequest(norm: string): boolean {
  const mentions = /\b(stand[- ]?up|standup|huddle|team sync|team meeting|all[- ]hands|full team|everyone together|sync everyone|sync the team|team catch[- ]?up)\b/.test(norm);
  if (!mentions) return false;
  if (/\b(no|not|don't|dont|cancel|stop|skip)\b/.test(norm)) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* State helpers                                                      */
/* ------------------------------------------------------------------ */

/** A ticket counts as done only when it was closed correctly. */
export function isTaskDone(task: TaskState): boolean {
  return task.status === 'done' && !task.wrongInfo;
}

export function getMetrics(state: GameState): Metrics {
  const tasksDone = state.tasks.filter(isTaskDone).length;
  const tasksTotal = state.tasks.length;
  const total = CHARACTER_ORDER.reduce((sum, id) => sum + (state.team[id]?.awareness ?? 0), 0);
  const awarenessAvg = Math.round(total / CHARACTER_ORDER.length);
  return { tasksDone, tasksTotal, awarenessAvg, goalsMet: tasksDone === tasksTotal && awarenessAvg >= AWARENESS_GOAL };
}

export function getTask(state: GameState, id: string): TaskState {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) throw new Error(`Unknown task: ${id}`);
  return task;
}

export function taskPercent(task: Pick<TaskState, 'steps' | 'stepsDone'>): number {
  return Math.round((task.stepsDone / task.steps) * 100);
}

export function strongAt(id: CharacterId, skill: Skill): boolean {
  return CHARACTERS[id].skills.includes(skill);
}

export function strongOwners(skill: Skill): CharacterId[] {
  return CHARACTER_ORDER.filter((id) => strongAt(id, skill));
}

export function joinNames(ids: CharacterId[]): string {
  const names = ids.map((id) => CHARACTERS[id].firstName);
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} or ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
}

export function getActiveTask(state: GameState, id: CharacterId): TaskState | undefined {
  return state.tasks.find((task) => task.status === 'in_progress' && task.assignee === id);
}

export function getLastDoneTask(state: GameState, id: CharacterId): TaskState | undefined {
  return [...state.tasks].reverse().find((task) => isTaskDone(task) && task.assignee === id);
}

export function focusClause(state: GameState, id: CharacterId): string {
  const active = getActiveTask(state, id);
  if (active) return `working on "${active.shortTitle}" — ${taskPercent(active)}% there`;
  const done = getLastDoneTask(state, id);
  if (done) return `free for the next ticket after closing "${done.shortTitle}"`;
  return CHARACTERS[id].deskStatus;
}

export function focusFirstPerson(state: GameState, id: CharacterId): string {
  const active = getActiveTask(state, id);
  if (active) return `I'm working on "${active.shortTitle}" — ${taskPercent(active)}% there.`;
  const done = getLastDoneTask(state, id);
  if (done) return `"${done.shortTitle}" is off my plate, so I'm free for the next thing.`;
  return `I'm ${CHARACTERS[id].deskStatus}.`;
}

export function getFocusLabel(state: GameState, id: CharacterId): string {
  const active = getActiveTask(state, id);
  if (active) return `On ${active.shortTitle} · ${taskPercent(active)}%`;
  const done = getLastDoneTask(state, id);
  if (done) return `Free after closing ${done.shortTitle}`;
  return `Currently ${CHARACTERS[id].deskStatus}`;
}

export function statusLine(task: TaskState): string {
  const who = task.assignee ? CHARACTERS[task.assignee].firstName : null;
  if (task.wrongInfo) {
    return `closed with the wrong information${who ? ` by ${who}` : ''} — it needs a re-check and a proper close.`;
  }
  if (task.status === 'done') return who ? `done — ${who} closed it.` : 'done.';
  if (task.status === 'open') return 'not started — nobody has picked it up yet.';
  let line = `${taskPercent(task)}% there (${task.stepsDone}/${task.steps} steps)${who ? `, ${who} on it` : ''}.`;
  if (task.stepsDone < task.actions.length) line += ` Next up: ${task.actions[task.stepsDone]}`;
  return line;
}

export function addMessage(
  state: GameState,
  channel: ChannelId,
  sender: SenderId,
  kind: MessageKind,
  text: string,
  meta?: ExchangeMeta,
): Message {
  const message: Message = { id: `m${state.nextId++}`, sender, kind, text, timestamp: Date.now() };
  if (meta) message.meta = meta;
  state.chats[channel].push(message);
  if (channel !== state.activeChannel) state.unread[channel] = (state.unread[channel] ?? 0) + 1;
  return message;
}

export function reply(state: GameState, speaker: CharacterId, text: string, channel: ChannelId = speaker): void {
  addMessage(state, channel, speaker, 'chat', text);
}

export function learnTask(character: CharacterState, taskId: string): boolean {
  if (character.knownTasks.includes(taskId)) return false;
  character.knownTasks.push(taskId);
  return true;
}

export function learnTeammate(character: CharacterState, teammate: CharacterId): boolean {
  if (character.knownTeammates.includes(teammate)) return false;
  character.knownTeammates.push(teammate);
  return true;
}

export function addAwareness(
  state: GameState,
  id: CharacterId,
  delta: number,
  gains?: Partial<Record<CharacterId, number>>,
): number {
  const before = state.team[id].awareness;
  const after = Math.max(0, Math.min(100, before + delta));
  state.team[id].awareness = after;
  const applied = after - before;
  if (gains && applied > 0) gains[id] = (gains[id] ?? 0) + applied;
  return applied;
}

export function updateWin(state: GameState): void {
  const metrics = getMetrics(state);
  if (metrics.goalsMet && !state.won) {
    state.won = true;
    state.justWon = true;
    addMessage(
      state,
      state.activeChannel,
      'system',
      'system',
      'Quarter saved! Every ticket is closed and the team is talking. The office is running like clockwork.',
    );
  } else if (!metrics.goalsMet) {
    state.won = false;
  }
}

/* ------------------------------------------------------------------ */
/* Work                                                               */
/* ------------------------------------------------------------------ */

export interface WorkResult {
  alreadyDone: boolean;
  justCompleted: boolean;
  firstTouch: boolean;
  action: string | null;
  nextAction: string | null;
  gained: number;
}

export function applyWorkStep(
  state: GameState,
  worker: CharacterId,
  task: TaskState,
  gainOverride?: number,
): WorkResult {
  if (task.status === 'done' && !task.wrongInfo) {
    learnTask(state.team[worker], task.id);
    return { alreadyDone: true, justCompleted: false, firstTouch: false, action: null, nextAction: null, gained: 0 };
  }

  // A ticket closed with the wrong information is re-opened and closed again properly.
  if (task.status === 'done' && task.wrongInfo) {
    task.wrongInfo = false;
    const gained = Math.max(1, Math.min(gainOverride ?? (strongAt(worker, task.skill) ? 2 : 1), task.steps - task.stepsDone));
    task.stepsDone = task.steps;
    task.assignee = worker;
    task.status = 'done';
    learnTask(state.team[worker], task.id);
    learnTask(state.team.rosemary, task.id);
    const action = `Re-opened "${task.shortTitle}" with the right details and checked it properly. ${task.actions[task.steps - 1]}`;
    return { alreadyDone: false, justCompleted: true, firstTouch: false, action, nextAction: null, gained };
  }

  const wasOpen = task.status === 'open';
  const strong = strongAt(worker, task.skill);
  const wanted = gainOverride ?? (strong ? 2 : 1);
  const gained = Math.max(1, Math.min(wanted, task.steps - task.stepsDone));
  const start = task.stepsDone;
  task.stepsDone = Math.min(task.steps, task.stepsDone + gained);
  task.assignee = worker;
  task.status = task.stepsDone >= task.steps ? 'done' : 'in_progress';

  const action = task.actions.slice(start, task.stepsDone).join(' ');
  const justCompleted = task.status === 'done';
  const nextAction = justCompleted ? null : task.actions[task.stepsDone];

  learnTask(state.team[worker], task.id);
  if (justCompleted) learnTask(state.team.rosemary, task.id);

  return { alreadyDone: false, justCompleted, firstTouch: wasOpen, action, nextAction, gained };
}

export function notifyManager(state: GameState, completed: TaskState[], worker: CharacterId): void {
  if (completed.length === 0 || worker === 'rosemary') return;
  const titles = completed.map((task) => `"${task.shortTitle}"`).join(' and ');
  let text = `Board note: ${titles} just closed. Good work, ${CHARACTERS[worker].firstName}.`;
  const metrics = getMetrics(state);
  if (metrics.tasksDone === metrics.tasksTotal) {
    if (metrics.awarenessAvg < AWARENESS_GOAL) {
      text += ` That's every ticket cleared. Now let's get this team talking — awareness is ${metrics.awarenessAvg}%, and I want ${AWARENESS_GOAL}%.`;
    } else {
      text += " That's the board clear and the team talking. Quarter saved.";
    }
  } else if (metrics.tasksDone === metrics.tasksTotal - 1) {
    text += ' One ticket left on the board.';
  }
  addMessage(state, 'rosemary', 'rosemary', 'chat', text);
}

