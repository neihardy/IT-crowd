import { AWARENESS_GOAL, CHARACTERS, CHARACTER_ORDER } from './data';
import {
  addAwareness,
  addMessage,
  applyWorkStep,
  focusFirstPerson,
  getActiveTask,
  getLastDoneTask,
  getMetrics,
  getTask,
  isTaskDone,
  joinNames,
  learnTask,
  learnTeammate,
  notifyManager,
  statusLine,
  strongAt,
  strongOwners,
  taskPercent,
  type WorkResult,
} from './core';
import type { CharacterId, ExchangeMeta, GameState, TaskState } from './types';

const PAIR_GAIN = [8, 8, 8, 5, 4, 3, 2, 2, 1];
const STANDUP_GAIN = [10, 8, 6, 4, 3, 2, 2, 1];

interface ExchangeLine {
  sender: CharacterId;
  text: string;
}

function snapshotTask(task: TaskState): TaskState {
  return { ...task };
}

/** A task the teacher knows and the learner does not. */
function pickShareTask(state: GameState, learner: CharacterId, teacher: CharacterId): TaskState | null {
  return (
    state.tasks.find(
      (task) =>
        state.team[teacher].knownTasks.includes(task.id) &&
        !state.team[learner].knownTasks.includes(task.id),
    ) ?? null
  );
}

/* ------------------------------------------------------------------ */
/* Character-to-character sync                                        */
/* ------------------------------------------------------------------ */

export function runExchange(
  state: GameState,
  initiator: CharacterId,
  target: CharacterId,
  topicId: string | null,
): void {
  const topic = topicId ? getTask(state, topicId) : null;
  const before = topic ? snapshotTask(topic) : null;
  const a = state.team[initiator];
  const b = state.team[target];

  const aKnew = topic ? a.knownTasks.includes(topic.id) : false;
  const bKnew = topic ? b.knownTasks.includes(topic.id) : false;
  const aKnewFocus = a.knownTeammates.includes(target);
  const bKnewFocus = b.knownTeammates.includes(initiator);

  let newA = 0;
  let newB = 0;
  if (learnTeammate(a, target)) newA++;
  if (learnTeammate(b, initiator)) newB++;

  let sharedByA: TaskState | null = null;
  let sharedByB: TaskState | null = null;

  if (topic) {
    if (learnTask(a, topic.id)) newA++;
    if (learnTask(b, topic.id)) newB++;
  } else {
    // sharedByA: a fact the initiator knows and the target will learn.
    sharedByA = pickShareTask(state, target, initiator);
    if (sharedByA) sharedByA = { ...sharedByA };
    if (sharedByA && learnTask(b, sharedByA.id)) newB++;
    // sharedByB: a fact the target knows and the initiator will learn.
    sharedByB = pickShareTask(state, initiator, target);
    if (sharedByB) sharedByB = { ...sharedByB };
    if (sharedByB && learnTask(a, sharedByB.id)) newA++;
  }

  // Talking about a ticket can move it along when one of the two is a specialist.
  let helper: CharacterId | null = null;
  let workRes: WorkResult | null = null;
  if (topic && !isTaskDone(topic) && !state.game) {
    if (strongAt(target, topic.skill)) helper = target;
    else if (strongAt(initiator, topic.skill)) helper = initiator;
    if (helper) workRes = applyWorkStep(state, helper, topic, 1);
  }

  const pairKey = [initiator, target].sort().join('|');
  const count = state.pairCounts[pairKey] ?? 0;
  state.pairCounts[pairKey] = count + 1;
  const base = PAIR_GAIN[Math.min(count, PAIR_GAIN.length - 1)];

  const gains: Partial<Record<CharacterId, number>> = {};
  addAwareness(state, initiator, base + newA * 2, gains);
  addAwareness(state, target, base + newB * 2, gains);

  const lines =
    topic && before
      ? topicLines(initiator, target, topic, before, workRes, helper, aKnew, bKnew)
      : generalLines(state, initiator, target, aKnewFocus, bKnewFocus, sharedByA, sharedByB);

  const meta: ExchangeMeta = {
    exchangeId: `e${state.nextId}`,
    pair: [initiator, target],
    gains,
    label: topic ? 'Desk-side sync' : 'Watercooler check-in',
  };
  if (topic) meta.topic = topic.shortTitle;

  for (const line of lines) {
    addMessage(state, initiator, line.sender, 'exchange', line.text, meta);
  }

  if (topic && workRes?.justCompleted && helper && initiator !== 'rosemary' && target !== 'rosemary') {
    notifyManager(state, [topic], helper);
  }
}

function topicLines(
  a: CharacterId,
  b: CharacterId,
  topic: TaskState,
  before: TaskState,
  workRes: WorkResult | null,
  helper: CharacterId | null,
  aKnew: boolean,
  bKnew: boolean,
): ExchangeLine[] {
  const short = before.shortTitle;
  const fB = CHARACTERS[b].firstName;
  const doneBefore = isTaskDone(before);
  const lines: ExchangeLine[] = [];

  // 1. The initiator opens the conversation.
  let opening: string;
  if (doneBefore) opening = DONE_OPEN[a](fB, short);
  else if (aKnew) opening = KNOWN_OPEN[a](fB, short);
  else opening = UNKNOWN_OPEN[a](fB, short);
  lines.push({ sender: a, text: opening });

  // 2. The target answers, and may move the ticket forward.
  const targetWorked = helper === b && workRes !== null && workRes.action !== null;
  let answer: string;
  if (targetWorked && workRes) {
    answer = targetWorkLine(b, short, workRes.nextAction, workRes.justCompleted, workRes.action);
  } else if (!bKnew) {
    answer = newsToMeLine(b, short, doneBefore);
  } else if (doneBefore) {
    answer = doneAnswerLine(b, before);
  } else if (before.status === 'open') {
    answer = openAnswerLine(b, short);
  } else {
    answer = progressAnswerLine(b, before);
  }
  lines.push({ sender: b, text: answer });

  // 3. The initiator reacts, helps, or points to the right specialist.
  const initiatorWorked = helper === a && workRes !== null && workRes.action !== null;
  let reaction: string;
  if (initiatorWorked && workRes) {
    reaction = helperWorkLine(a, short, workRes.nextAction, workRes.justCompleted, workRes.action);
  } else if (doneBefore) {
    reaction = DONE_REACTION[a](topic.tip);
  } else if (helper === b && workRes) {
    reaction = ACK_LINE[a](workRes.justCompleted);
  } else {
    reaction = LANE_LINE[a](joinNames(strongOwners(before.skill)));
  }
  lines.push({ sender: a, text: reaction });

  // 4. The target closes the exchange.
  let closing: 'completed' | 'working' | 'thanks' | 'closed' | 'leave';
  if (workRes?.justCompleted) closing = 'completed';
  else if (helper === b && workRes) closing = 'working';
  else if (helper === a && workRes) closing = 'thanks';
  else if (doneBefore) closing = 'closed';
  else closing = 'leave';
  lines.push({ sender: b, text: CLOSING[b][closing] });

  return lines;
}

function generalLines(
  state: GameState,
  a: CharacterId,
  b: CharacterId,
  aKnewFocus: boolean,
  bKnewFocus: boolean,
  sharedByA: TaskState | null,
  sharedByB: TaskState | null,
): ExchangeLine[] {
  const fB = CHARACTERS[b].firstName;
  const opening = CHECKIN_OPEN[a](fB);

  let bText = `${CHECKIN_GREET[b]} ${focusFirstPerson(state, b)}`;
  if (sharedByB) bText += ` Also, ${sharedByB.shortTitle} — ${statusLine(sharedByB)}`;

  let aText = `${CHECKIN_REACT[a]} ${focusFirstPerson(state, a)}`;
  if (sharedByA) aText += ` Also, ${sharedByA.shortTitle} — ${statusLine(sharedByA)}`;

  let closing: string;
  if (sharedByA) closing = SHARE_ACK[b](sharedByA.shortTitle);
  else if (aKnewFocus && bKnewFocus) closing = FAMILIAR_CLOSE[b];
  else closing = DEFAULT_CLOSE[b];

  return [
    { sender: a, text: opening },
    { sender: b, text: bText },
    { sender: a, text: aText },
    { sender: b, text: closing },
  ];
}

/* ------------------------------------------------------------------ */
/* Sync dialogue pieces                                               */
/* ------------------------------------------------------------------ */

type Fn = (first: string, short: string) => string;

const DONE_OPEN: Record<CharacterId, Fn> = {
  maya: (f, s) => `${f}, I hear "${s}" is done. Any loose ends?`,
  jonah: (f, s) => `${f}! Did you hear? "${s}" is finally done.`,
  rosemary: (f, s) => `Quick sync on "${s}", ${f}. I hear it's closed — anything I should know?`,
  klaus: (f, s) => `${f}, eine kurze Frage: "${s}" is done, ja? Any loose ends?`,
  bruno: (f, s) => `${f}, I hear "${s}" is closed. Anything left on the log?`,
  nadia: (f, s) => `Hey ${f}, quick check on "${s}". I heard it's done?`,
};

const KNOWN_OPEN: Record<CharacterId, Fn> = {
  maya: (f, s) => `${f}, let's talk about "${s}". Where are we?`,
  jonah: (f, s) => `Hey ${f}, quick one about "${s}". How's it looking?`,
  rosemary: (f, s) => `${f}, give me the short version on "${s}".`,
  klaus: (f, s) => `Kurze Abstimmung, ${f}: "${s}". What is the stand?`,
  bruno: (f, s) => `${f}, let's talk about "${s}". What's the status?`,
  nadia: (f, s) => `${f}, quick one about "${s}". Where are we?`,
};

const UNKNOWN_OPEN: Record<CharacterId, Fn> = {
  maya: (f, s) => `${f}, what's the story with "${s}"? I'm out of the loop.`,
  jonah: (f, s) => `Hey ${f}, what's happening with "${s}"? Nobody tells me anything.`,
  rosemary: (f, s) => `${f}, I need the picture on "${s}". What do you know?`,
  klaus: (f, s) => `${f}, ich brauche Ordnung on "${s}". What is the stand?`,
  bruno: (f, s) => `${f}, what's the story with "${s}"? I'm out of the loop.`,
  nadia: (f, s) => `Hey ${f}, what's happening with "${s}"? I haven't heard a thing.`,
};

function targetWorkLine(
  id: CharacterId,
  short: string,
  next: string | null,
  justCompleted: boolean,
  action: string | null,
): string {
  const tail = justCompleted ? `That's "${short}" finished.` : `Next up: ${next}`;
  switch (id) {
    case 'maya':
      return `On it. ${action} ${tail}`;
    case 'jonah':
      return `Funny you should ask — I just jumped on it. ${action} ${justCompleted ? `Boom. "${short}" is done.` : `Still to do: ${next}`}`;
    case 'rosemary':
      return `I've just moved it along. ${action} ${justCompleted ? `"${short}" is now closed.` : `Next up: ${next}`}`;
    case 'klaus':
      return `Jawohl. ${action} ${justCompleted ? `Fertig. "${short}" is complete.` : `Next step: ${next}`}`;
    case 'bruno':
      return `Right, I'm on it. ${action} ${tail}`;
    case 'nadia':
      return `Leave it with me. ${action} ${tail}`;
  }
  return `On it. ${action} ${tail}`;
}

function helperWorkLine(
  id: CharacterId,
  short: string,
  next: string | null,
  justCompleted: boolean,
  action: string | null,
): string {
  const tail = justCompleted ? `That's "${short}" off the board.` : `Next up: ${next}`;
  switch (id) {
    case 'maya':
      return `Then let me take a look. ${action} ${tail}`;
    case 'jonah':
      return `Let me poke at it. ${action} ${justCompleted ? `Boom — "${short}" is sorted.` : `Next up: ${next}`}`;
    case 'rosemary':
      return `Then I'll move it forward myself. ${action} ${justCompleted ? `"${short}" is complete.` : `Next up: ${next}`}`;
    case 'klaus':
      return `Dann mache ich das. ${action} ${justCompleted ? `Fertig. "${short}" is complete.` : `Next step: ${next}`}`;
    case 'bruno':
      return `Then I'll take a look. ${action} ${tail}`;
    case 'nadia':
      return `Let me help with that. ${action} ${tail}`;
  }
  return `Let me help with that. ${action} ${tail}`;
}

function newsToMeLine(id: CharacterId, short: string, doneBefore: boolean): string {
  if (doneBefore) {
    switch (id) {
      case 'maya':
        return `"${short}"? That's news to me — but if you say it's done, I believe you.`;
      case 'jonah':
        return `Wait, "${short}" is done? That's the first I've heard. Good news, though.`;
      case 'rosemary':
        return `"${short}" is news to me. I don't like being the last to know — but good.`;
      case 'klaus':
        return `"${short}" is done? Das ist mir neu. News to me. But a closed ticket is always welcome.`;
      case 'bruno':
        return `"${short}" is done? That's news to me. But good news.`;
      case 'nadia':
        return `"${short}" is done? I didn't have that on my sheet. Good, though.`;
    }
  }
  switch (id) {
    case 'maya':
      return `"${short}"? That's news to me. I can't give you a proper update until someone fills me in.`;
    case 'jonah':
      return `"${short}"? Honestly, that's the first I've heard of it. What's the story?`;
    case 'rosemary':
      return `"${short}" is news to me. I don't like being the last to know.`;
    case 'klaus':
      return `"${short}"? Das ist mir neu — news to me. I cannot give an orderly update on what I have not been told.`;
    case 'bruno':
      return `"${short}"? That's news to me. I can't give you an update until someone fills me in.`;
    case 'nadia':
      return `"${short}"? That's the first I've heard of it. I can't tell you what I don't know.`;
  }
  return `"${short}"? That's news to me. I can't give you a proper update until someone fills me in.`;
}

function doneAnswerLine(id: CharacterId, before: TaskState): string {
  const short = before.shortTitle;
  const owner = before.assignee ? CHARACTERS[before.assignee].firstName : null;
  switch (id) {
    case 'maya':
      return `"${short}" is done${owner ? ` — ${owner} closed it` : ''}. It's behaving... for now.`;
    case 'jonah':
      return `"${short}"? Already done${owner ? ` — ${owner} got it over the line` : ''}. I checked.`;
    case 'rosemary':
      return `"${short}" is closed${owner ? `, ${owner} saw it through` : ''}. Clean.`;
    case 'klaus':
      return `"${short}" is complete${owner ? ` — ${owner} closed it` : ''}. Ordnung.`;
    case 'bruno':
      return `"${short}" is done${owner ? ` — ${owner} closed it` : ''}. It's in the log.`;
    case 'nadia':
      return `"${short}" is already closed${owner ? ` — ${owner} handled it` : ''}. I checked the sheet.`;
  }
  return `"${short}" is done${owner ? ` — ${owner} closed it` : ''}.`;
}

function openAnswerLine(id: CharacterId, short: string): string {
  switch (id) {
    case 'maya':
      return `"${short}"? Nobody has started it yet. It's sitting at the top of the pile, looking at me.`;
    case 'jonah':
      return `"${short}"? Nobody has touched it yet. I've been meaning to look.`;
    case 'rosemary':
      return `"${short}" is still open. Nobody has picked it up yet.`;
    case 'klaus':
      return `"${short}" is open. Unstarted. This is not efficient, but it is the truth.`;
    case 'bruno':
      return `"${short}"? Nobody has started it yet. I would have noticed.`;
    case 'nadia':
      return `"${short}"? Still open. Nobody has picked it up yet.`;
  }
  return `"${short}"? Still open. Nobody has picked it up yet.`;
}

function progressAnswerLine(id: CharacterId, before: TaskState): string {
  const short = before.shortTitle;
  const who = before.assignee ? CHARACTERS[before.assignee].firstName : null;
  const percent = taskPercent(before);
  const next = before.stepsDone < before.actions.length ? before.actions[before.stepsDone] : '';
  switch (id) {
    case 'maya':
      return `Last I checked, "${short}" was ${percent}% there${who ? `, with ${who} on it` : ''}. Next up: ${next}`;
    case 'jonah':
      return `It's about ${percent}% done${who ? ` — ${who} is on it` : ''}. Still to do: ${next}`;
    case 'rosemary':
      return `It's moving: ${before.stepsDone} of ${before.steps} steps on "${short}"${who ? `, ${who} on it` : ''}. Next up: ${next}`;
    case 'klaus':
      return `"${short}" is in progress. ${percent}% complete${who ? `, ${who} responsible` : ''}. Next step: ${next}`;
    case 'bruno':
      return `Last I checked, "${short}" was ${percent}% there${who ? `, with ${who} on it` : ''}. Next up: ${next}`;
    case 'nadia':
      return `It's about ${percent}% done${who ? ` — ${who} is on it` : ''}. Still to do: ${next}`;
  }
  return `It's about ${percent}% done${who ? ` — ${who} is on it` : ''}. Still to do: ${next}`;
}

const DONE_REACTION: Record<CharacterId, (tip: string) => string> = {
  maya: (tip) => `Good. ${tip}`,
  jonah: (tip) => `Nice one! ${tip}`,
  rosemary: (tip) => `Good. I'll take the win. For the record: ${tip}`,
  klaus: (tip) => `Sehr gut. A closed ticket is a beautiful thing. ${tip}`,
  bruno: (tip) => `Good. ${tip}`,
  nadia: (tip) => `Nice one! ${tip}`,
};

const ACK_LINE: Record<CharacterId, (justCompleted: boolean) => string> = {
  maya: (done) => (done ? "And it's done. Efficient conversation." : 'Good. Keep me posted.'),
  jonah: (done) => (done ? 'Wait, that actually finished it? Teamwork!' : 'Nice. Carry on.'),
  rosemary: (done) => (done ? "Good. That's one less thing on the board." : 'Good. Keep me posted.'),
  klaus: (done) =>
    done
      ? 'Wunderbar. A problem solved by talking. Almost German.'
      : 'Gut. Keep me informed. I like to be informed.',
  bruno: (done) => (done ? "And it's done. Clean work." : 'Good. Keep me posted.'),
  nadia: (done) => (done ? "And it's closed. Great teamwork!" : 'Lovely. Keep me posted.'),
};

const LANE_LINE: Record<CharacterId, (owners: string) => string> = {
  maya: (owners) => `That's not really our lane. ${owners} should take a look.`,
  jonah: (owners) => `Yeah, that's above our pay grade. ${owners} know that stuff.`,
  rosemary: (owners) => `That belongs with ${owners}. Let's get them on it.`,
  klaus: (owners) => `Das ist nicht unser Fachgebiet. ${owners} should take this. It is only efficient.`,
  bruno: (owners) => `That's not really my lane. ${owners} should take a look.`,
  nadia: (owners) => `That's above my pay grade. ${owners} know that stuff.`,
};

const CLOSING: Record<CharacterId, Record<'completed' | 'working' | 'thanks' | 'closed' | 'leave', string>> = {
  maya: {
    completed: "It's off the board. You're welcome.",
    working: "Will do. I'll ping you when it's off the board.",
    thanks: "Thanks, that helps. I'll keep an eye on it.",
    closed: "Nothing loose. It's behaving... for now.",
    leave: "Fine by me. I'll flag it if I hear anything.",
  },
  jonah: {
    completed: "Sorted! I'll update the board before anyone notices.",
    working: "On it. I'll shout when it's done.",
    thanks: "Lifesaver. I'll stay on it.",
    closed: "All quiet. I'm as surprised as you are.",
    leave: "Cool, cool. I'll pretend I know more than I do.",
  },
  rosemary: {
    completed: "Noted. I'll close it out properly.",
    working: "I'll keep at it and update you.",
    thanks: "Thank you. That moves things along.",
    closed: "Clean close. Good work, everyone.",
    leave: "Agreed. I'll chase it up.",
  },
  klaus: {
    completed: 'Fertig. Correctly closed, in the correct folder.',
    working: 'I will finish it in the correct order. Danke.',
    thanks: 'Danke. That is most helpful.',
    closed: 'Alles in Ordnung. We are finished here.',
    leave: 'Ja. I will make a note. Notes are important.',
  },
  bruno: {
    completed: "Closed and logged. You're welcome.",
    working: "I'll keep at it and let you know.",
    thanks: 'Thanks. That helps.',
    closed: 'Nothing loose. Logged and closed.',
    leave: "Fine by me. I'll flag it if I hear anything.",
  },
  nadia: {
    completed: "Sorted! I'll update the board before anyone notices.",
    working: "On it. I'll shout when it's done.",
    thanks: 'Lifesaver. I will stay on it.',
    closed: "All quiet. I'm as surprised as you are.",
    leave: "Okay. I'll keep an eye on it.",
  },
};

/* ------------------------------------------------------------------ */
/* Watercooler check-in pieces                                        */
/* ------------------------------------------------------------------ */

const CHECKIN_OPEN: Record<CharacterId, (f: string) => string> = {
  maya: (f) => `Hey ${f}, got a minute? What are you up to today?`,
  jonah: (f) => `Yo ${f}! Quick one — what's on your plate?`,
  rosemary: (f) => `${f}, quick check-in. What are you working on?`,
  klaus: (f) => `${f}, eine kurze Frage: what are you working on? I like to know where everyone stands.`,
  bruno: (f) => `Evening ${f}. Quick word — what are you working on?`,
  nadia: (f) => `Hey ${f}! Quick one — what's on your plate?`,
};

const CHECKIN_GREET: Record<CharacterId, string> = {
  maya: 'Hey.',
  jonah: 'Hey!',
  rosemary: 'Right.',
  klaus: 'Guten Tag.',
  bruno: 'Evening.',
  nadia: 'Hi!',
};

const CHECKIN_REACT: Record<CharacterId, string> = {
  maya: 'Fair enough.',
  jonah: 'Cool, cool.',
  rosemary: 'Good.',
  klaus: 'Sehr gut.',
  bruno: 'Fair enough.',
  nadia: 'Lovely.',
};

const SHARE_ACK: Record<CharacterId, (short: string) => string> = {
  maya: (s) => `Good to know. I didn't have "${s}" on my radar. I'll remember that.`,
  jonah: (s) => `Oh nice, I didn't know that about "${s}". Thanks for the update.`,
  rosemary: (s) => `Noted. I didn't have that update on "${s}". Good to know.`,
  klaus: (s) => `Danke. I did not have "${s}" in my file. Now I do. Ordnung.`,
  bruno: (s) => `Good to know. I didn't have "${s}" in the log. Now I do.`,
  nadia: (s) => `Oh nice, I didn't know that about "${s}". Thanks!`,
};

const FAMILIAR_CLOSE: Record<CharacterId, string> = {
  maya: "Good chat. Now I know what you're up to.",
  jonah: 'Good chat! I feel more informed already.',
  rosemary: 'Good. Keep me posted.',
  klaus: 'Sehr gut. Now we are both better informed. This is how an office should work.',
  bruno: "Good chat. Now I know what you're up to.",
  nadia: 'Good chat! I feel more informed already.',
};

const DEFAULT_CLOSE: Record<CharacterId, string> = {
  maya: 'Noted. Keep me in the loop.',
  jonah: "Sweet. I'll shout if anything changes.",
  rosemary: "Thanks. That's helpful.",
  klaus: 'Gut. I will update my notes.',
  bruno: 'Noted. Keep me in the loop.',
  nadia: "Thanks. That's helpful.",
};

/* ------------------------------------------------------------------ */
/* Stand-up                                                           */
/* ------------------------------------------------------------------ */

function standupOwnLine(state: GameState, id: CharacterId): string {
  const active = getActiveTask(state, id);
  const done = getLastDoneTask(state, id);
  let line: string;

  if (active) {
    const next = active.actions[active.stepsDone] ?? '';
    if (id === 'maya') line = `Right. I'm on "${active.shortTitle}" — ${active.stepsDone} of ${active.steps} steps done. Next up: ${next}`;
    else if (id === 'jonah') line = `Okay, so: I'm on "${active.shortTitle}" — ${active.stepsDone} of ${active.steps} steps done. Next up: ${next}`;
    else if (id === 'klaus') line = `Ordnung first: "${active.shortTitle}" is ${active.stepsDone} of ${active.steps} steps complete. Next step: ${next}`;
    else if (id === 'bruno') line = `Evening, all. I'm on "${active.shortTitle}" — ${active.stepsDone} of ${active.steps} steps done. Next up: ${next}`;
    else line = `Hi, all. I'm on "${active.shortTitle}" — ${active.stepsDone} of ${active.steps} steps done. Next up: ${next}`;
  } else if (done) {
    if (id === 'maya') line = `Good news: "${done.shortTitle}" is done and off my plate. I'm free for the next ticket.`;
    else if (id === 'jonah') line = `Good news! "${done.shortTitle}" is off my plate. I'm free for the next thing.`;
    else if (id === 'klaus') line = `Sehr gut. "${done.shortTitle}" is complete and off my plate. I am free for the next ticket.`;
    else if (id === 'bruno') line = `Good news: "${done.shortTitle}" is done and off my list. I'm free for the next ticket.`;
    else line = `Good news! "${done.shortTitle}" is off my list. I'm free for the next thing.`;
  } else {
    if (id === 'maya') line = `Right. My board is clear, so I'm ${CHARACTERS[id].deskStatus}.`;
    else if (id === 'jonah') line = `Okay, so: my board is clear. I'm ${CHARACTERS[id].deskStatus}.`;
    else if (id === 'klaus') line = `Ordnung first: my board is clear. I am ${CHARACTERS[id].deskStatus}.`;
    else if (id === 'bruno') line = `Evening, all. My board is clear, so I'm ${CHARACTERS[id].deskStatus}.`;
    else line = `Hi, all. My board is clear, so I'm ${CHARACTERS[id].deskStatus}.`;
  }

  const extra = state.tasks.find(
    (task) =>
      state.team[id].knownTasks.includes(task.id) &&
      task.assignee !== id &&
      task.status !== 'open',
  );
  if (extra) {
    const who = extra.assignee ? CHARACTERS[extra.assignee].firstName : null;
    if (isTaskDone(extra)) {
      line += ` Also, "${extra.shortTitle}" is closed.`;
    } else if (who) {
      line += ` Also, "${extra.shortTitle}" is at ${taskPercent(extra)}%, with ${who} on it.`;
    }
  }
  return line;
}

export function runStandup(state: GameState): void {
  state.activeChannel = 'team';
  state.unread.team = 0;
  state.standupCount += 1;
  const n = state.standupCount;

  const unionIds = state.tasks
    .filter((task) => CHARACTER_ORDER.some((id) => state.team[id].knownTasks.includes(task.id)))
    .map((task) => task.id);

  const closing = managerSummary(state);

  // Everyone pools their facts and learns what the others are working on.
  for (const id of CHARACTER_ORDER) {
    for (const taskId of unionIds) learnTask(state.team[id], taskId);
    for (const other of CHARACTER_ORDER) {
      if (other !== id) learnTeammate(state.team[id], other);
    }
  }

  const gain = STANDUP_GAIN[Math.min(n - 1, STANDUP_GAIN.length - 1)];
  const gains: Partial<Record<CharacterId, number>> = {};
  for (const id of CHARACTER_ORDER) addAwareness(state, id, gain, gains);

  const avg = getMetrics(state).awarenessAvg;
  const summary = closing(avg);
  const bonus = `Awareness: ${CHARACTER_ORDER.map((id) => `${CHARACTERS[id].firstName} +${gains[id] ?? 0}`).join(' · ')}. Team average is now ${avg}% (goal ${AWARENESS_GOAL}%).`;

  addMessage(
    state,
    'team',
    'system',
    'system',
    n === 1
      ? 'Stand-up #1 — mugs filled, updates ready. Everyone pools what they know.'
      : `Stand-up #${n} — everyone grabs a coffee and pools what they know.`,
  );
  addMessage(
    state,
    'team',
    'rosemary',
    'standup',
    n === 1
      ? 'Morning, all. Two minutes, three bullets maximum. Maya, go.'
      : "Right, let's sync again. What's moving, what's stuck, what do we know? Maya.",
  );
  addMessage(state, 'team', 'maya', 'standup', standupOwnLine(state, 'maya'));
  addMessage(state, 'team', 'jonah', 'standup', standupOwnLine(state, 'jonah'));
  addMessage(state, 'team', 'klaus', 'standup', standupOwnLine(state, 'klaus'));
  addMessage(state, 'team', 'bruno', 'standup', standupOwnLine(state, 'bruno'));
  addMessage(state, 'team', 'nadia', 'standup', standupOwnLine(state, 'nadia'));
  addMessage(state, 'team', 'rosemary', 'standup', summary);
  addMessage(state, 'team', 'system', 'system', bonus);
}

function managerSummary(state: GameState): (avg: number) => string {
  const done = state.tasks.filter(isTaskDone);
  const moving = state.tasks.filter((task) => task.status === 'in_progress');
  const open = state.tasks.filter((task) => task.status === 'open');

  let summary = `So: ${done.length ? `${done.length} closed` : 'nothing closed yet'}`;
  if (moving.length) summary += `, ${moving.length} moving (${moving.map((task) => task.shortTitle).join(', ')})`;
  if (open.length) summary += `, ${open.length} still untouched (${open.map((task) => task.shortTitle).join(', ')})`;
  summary += '.';

  return (avg: number) => {
    if (avg < AWARENESS_GOAL) {
      if (moving.length + open.length === 0) {
        return `${summary} The board is clear. Now keep talking — awareness is ${avg}%, and I want ${AWARENESS_GOAL}%.`;
      }
      return `${summary} Good round. Keep talking between tickets: awareness is ${avg}%, and I want ${AWARENESS_GOAL}%.`;
    }
    if (done.length === state.tasks.length) {
      return `${summary} Board clear and awareness at ${avg}%. That is the quarter. Drinks are on the company card.`;
    }
    return `${summary} Awareness is at ${avg}%, which is where I want it. Now let's clear the board.`;
  };
}

