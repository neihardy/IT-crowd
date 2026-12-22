import { AWARENESS_GOAL, CHARACTERS, CHARACTER_ORDER, SKILL_LABELS } from './data';
import {
  applyWorkStep,
  focusClause,
  focusFirstPerson,
  getActiveTask,
  getLastDoneTask,
  getMetrics,
  getTask,
  isTaskDone,
  joinNames,
  notifyManager,
  reply,
  statusLine,
  strongAt,
  strongOwners,
  taskPercent,
} from './core';
import type { ChannelId, CharacterId, GameState, TaskState } from './types';

function pick<T>(items: T[], seed: number): T {
  return items[Math.abs(seed) % items.length];
}

/* ------------------------------------------------------------------ */
/* Work                                                               */
/* ------------------------------------------------------------------ */

const WORK_OPENINGS: Record<CharacterId, string[]> = {
  maya: ['On it.', "Right. Let's take a look.", 'Say no more.'],
  jonah: ['Ooh, yes. On it, boss.', "Say less. I'm on it.", 'Finally, something I can click!'],
  rosemary: ["Noted. I'll make sure it lands.", "Good. I'll take that one.", 'Consider it in hand.'],
  klaus: [
    'Jawohl. This will be handled with German precision.',
    'Sehr gut. A clear task. I am on it.',
    'Ordnung muss sein. I will see to it immediately.',
  ],
  bruno: ['On it. I keep a clear head under pressure.', 'Right. I will log it and get it done.', 'Understood. Consider it watched.'],
  nadia: ['Sure thing, boss. On it.', "Right, I'll get that sorted.", 'No problem. I will sign it in and get it done.'],
};

const MISMATCH_QUIPS: Record<CharacterId, string[]> = {
  maya: ["Not really my lane, but I'll have a go.", "Outside my usual toolbox, but I'll manage."],
  jonah: ["Bit outside my comfort zone, but I'll give it a go.", "Not my specialist subject. I'll still have a crack at it."],
  rosemary: ["It's not my usual side of the house, but I'll move it along.", "I'm the manager, not the specialist. Still, I'll get it moving."],
  klaus: [
    "Not my specialty, but a German does not say 'nein' to a task. He says 'Jawohl' and reads the instructions.",
    'Not my usual department, but efficiency recognizes no borders. I will manage.',
  ],
  bruno: ["Not my usual beat, but I'll keep an eye on it and get it done.", "I'm security, not IT. Still, I'll handle it carefully."],
  nadia: ["Not my desk's usual job, but I'll give it a go.", "I'm on the security desk, not the help desk. I'll still sort it out."],
};

const COMPLETED_LINES: Record<CharacterId, (short: string) => string> = {
  maya: (short) => `Done — "${short}" is off the board.`,
  jonah: (short) => `Boom — "${short}" is done and dusted!`,
  rosemary: (short) => `"${short}" is complete. I'll make sure it stays that way.`,
  klaus: (short) => `Fertig. "${short}" is complete, correctly and on time.`,
  bruno: (short) => `Done — "${short}" is closed and the area is secure.`,
  nadia: (short) => `All sorted — "${short}" is off the board.`,
};

function alreadyDoneLine(speaker: CharacterId, task: TaskState): string {
  const owner = task.assignee ? CHARACTERS[task.assignee].firstName : null;
  const mine = task.assignee === speaker;
  switch (speaker) {
    case 'maya':
      return mine ? "I already closed that one. It's off the board." : `That one's already closed${owner ? ` — ${owner} got there first` : ''}. I checked.`;
    case 'jonah':
      return `Already done! ${mine ? 'I closed it earlier.' : owner ? `${owner} beat me to it.` : 'It is off the board.'} Check the board.`;
    case 'rosemary':
      return `That's already closed. ${mine ? 'I saw it through.' : owner ? `${owner} handled it.` : 'It is off the board.'}`;
    case 'klaus':
      return `This is already complete. ${mine ? 'I closed it myself, correctly.' : owner ? `${owner} closed it correctly.` : 'It is off the board.'} Ordnung.`;
    case 'bruno':
      return mine ? "I already closed that one. It's off the board and signed out." : `That one's already closed${owner ? ` — ${owner} got there first` : ''}. I checked the log.`;
    case 'nadia':
      return mine ? 'I already closed that one. Signed, sealed, off the board.' : `That one's already closed${owner ? ` — ${owner} handled it` : ''}. I checked.`;
  }
  return mine ? "I already closed that one. It's off the board." : `That one's already closed${owner ? ` — ${owner} got there first` : ''}.`;
}

const GAME_REFUSALS: Record<CharacterId, string[]> = {
  maya: [
    "Not now — I'm in the middle of the game! Remind me again in a minute and I'll get back to it.",
    "I'm playing! The ticket can wait one round. Give me a nudge and I'll pick it up.",
  ],
  jonah: [
    "Can't talk, I'm about to win! Remind me after this round and I'll do the ticket. Promise.",
    "One second! The game is at a critical point. Tell me again in a moment.",
  ],
  rosemary: [
    "I am in the middle of a game. I will get to the ticket after this round — remind me then.",
    "Not right now. Even managers get a game break. Give me a reminder in a minute.",
  ],
  klaus: [
    "Nein. I am playing, and I play to win. Remind me when the round is over and the ticket will be handled correctly.",
    "This round is not finished. Ordnung first. Remind me again shortly.",
  ],
  bruno: [
    "Hold on, I'm in the game. Remind me again in a minute and I'll get straight to it.",
    "I'm on the floor playing. The ticket will keep. Give me a nudge shortly.",
  ],
  nadia: [
    "I'm playing! Remind me after this round and I'll get it sorted. I promise.",
    "Not while I'm winning! Ask me again in a moment.",
  ],
};

const GAME_RETURN: Record<CharacterId, string[]> = {
  maya: ['Right, back to work before Rosemary sees.', 'Fine, fine. One more won round, and back to it.'],
  jonah: ['Okay, okay, I heard you. Back to work!', 'Ugh, fine. The game can wait.'],
  rosemary: ['All right. Game over for me. Back to the quarter.', 'Very well. I am back at my desk.'],
  klaus: ['Gut. I have been reminded. Back to work, in the correct order.', 'Jawohl. The game is paused. The ticket comes first.'],
  bruno: ['All right, I heard the reminder. Back to it.', 'Right. Leaving the game. On it.'],
  nadia: ['Okay, okay! Back to work, I heard you.', 'Reminder received. I am on it.'],
};

export function runWork(state: GameState, speaker: CharacterId, taskIds: string[], channel: ChannelId = speaker): void {
  const game = state.game;
  const playing = !!game?.players.includes(speaker);
  const reminded = state.gameReminded.includes(speaker);

  // A player who is in a game will not work until they are reminded.
  if (game && playing && !reminded) {
    state.gameReminded.push(speaker);
    reply(state, speaker, pick(GAME_REFUSALS[speaker], state.nextId + taskIds.length), channel);
    return;
  }

  // While a game is running, every ticket moves at most one step per request.
  const rows = taskIds.map((id) => ({
    id,
    res: applyWorkStep(state, speaker, getTask(state, id), game ? 1 : undefined),
  }));
  const real = rows.filter((row) => !row.res.alreadyDone);
  const completed = rows.filter((row) => row.res.justCompleted).map((row) => getTask(state, row.id));

  const bodies = rows.map((row) => {
    const task = getTask(state, row.id);
    if (row.res.alreadyDone) return alreadyDoneLine(speaker, task);
    const bits: string[] = [];
    if (row.res.firstTouch && !strongAt(speaker, task.skill)) {
      bits.push(pick(MISMATCH_QUIPS[speaker], state.nextId + task.code.length));
    }
    if (row.res.action) bits.push(row.res.action);
    if (row.res.justCompleted) bits.push(COMPLETED_LINES[speaker](task.shortTitle));
    else if (row.res.nextAction) bits.push(`Next up: ${row.res.nextAction}`);
    return bits.join(' ');
  });

  let text: string;
  if (real.length === 0) {
    text = bodies.join('\n\n');
  } else {
    const baseOpening = pick(WORK_OPENINGS[speaker], state.nextId + taskIds.length);
    const opening =
      game && playing && reminded
        ? `${pick(GAME_RETURN[speaker], state.nextId + taskIds.length)} ${baseOpening}`
        : baseOpening;
    text = rows.length === 1 ? `${opening} ${bodies[0]}` : `${opening}\n\n${bodies.join('\n\n')}`;
  }

  reply(state, speaker, text, channel);
  if (completed.length > 0) notifyManager(state, completed, speaker);
}

/* ------------------------------------------------------------------ */
/* Status reports                                                     */
/* ------------------------------------------------------------------ */

const STATUS_INTRO: Record<CharacterId, string[]> = {
  maya: ["Here's my read on the board:", 'Status, as far as I know it:', "Right. Here's where things stand from my seat:"],
  jonah: ["Okay, so, my update:", "Right, status check! Here's what I've got:", 'From my corner of the desk:'],
  rosemary: ["Here's the picture from where I sit:", "Quarter check. Here's what I know:", 'Right. Status update:'],
  klaus: ['Status report, in proper order:', 'Lagebericht — situation report:', 'Here is the situation, correctly ordered:'],
  bruno: ["Here's what I've got from the night log:", 'Status check, from my rounds:', 'Right. This is what I know:'],
  nadia: ["Here's my update from the security desk:", "Right, boss. Here's what I know:", 'Let me check the sign-in sheet:'],
};

const STATUS_INTRO_SPECIFIC: Record<CharacterId, string[]> = {
  maya: ['On that one:', "Right. Here's what I know:", 'Let me check my notes:'],
  jonah: ['Ooh, okay, that one:', 'Right, that ticket:', 'Let me have a look:'],
  rosemary: ['On that item:', "Right. Here's the position:", 'Noted. On that ticket:'],
  klaus: ['Ach so. Let me consult my notes:', 'On that ticket, in order:', 'Kurz und korrekt — briefly and correctly:'],
  bruno: ['On that one:', "Right. Here's what's in the log:", 'Let me check my notes:'],
  nadia: ['On that one:', 'Right, let me look:', 'From what I have seen:'],
};

function quotedList(tasks: TaskState[]): string {
  return tasks.map((task) => `"${task.shortTitle}"`).join(' or ');
}

export function runStatus(state: GameState, speaker: CharacterId, requested?: string[], channel: ChannelId = speaker): void {
  const cs = state.team[speaker];
  const metrics = getMetrics(state);
  const specific = !!requested && requested.length > 0;
  const wanted = specific ? requested! : state.tasks.filter((task) => cs.knownTasks.includes(task.id)).map((task) => task.id);

  const known = state.tasks.filter((task) => wanted.includes(task.id) && cs.knownTasks.includes(task.id));
  const unknown = state.tasks.filter((task) => wanted.includes(task.id) && !cs.knownTasks.includes(task.id));

  const intro = pick(specific ? STATUS_INTRO_SPECIFIC[speaker] : STATUS_INTRO[speaker], state.nextId + speaker.length);
  const lines: string[] = [intro];
  for (const task of known) lines.push(`• ${task.code} · ${task.shortTitle} — ${statusLine(task)}`);

  if (specific && unknown.length > 0) {
    lines.push(`I can't give you a proper update on ${quotedList(unknown)} yet — nobody has filled me in.`);
  }

  const extras: string[] = [];

  if (!specific) {
    const totalKnown = cs.knownTasks.length;
    const missing = state.tasks.length - totalKnown;
    if (totalKnown === 0) {
      extras.push('Honestly, my list is empty. Nobody has told me anything yet.');
    } else {
      const doneKnown = known.filter(isTaskDone).length;
      let line = `That's ${doneKnown} of ${totalKnown} ticket${totalKnown === 1 ? '' : 's'} I'm tracking closed.`;
      if (missing > 0) line += ` There ${missing === 1 ? 'is' : 'are'} ${missing} more on the board I haven't caught up on yet.`;
      extras.push(line);
    }

    const notes: string[] = [];
    for (const other of CHARACTER_ORDER) {
      if (other !== speaker && cs.knownTeammates.includes(other)) {
        notes.push(`${CHARACTERS[other].firstName} is ${focusClause(state, other)}.`);
      }
    }
    if (notes.length > 0) extras.push(`Team notes: ${notes.join(' ')}`);
    else extras.push("I haven't had a proper catch-up with the rest of the team yet, so that's all I can vouch for.");
  }

  // A short nudge that helps the player decide what to do next.
  let outro = '';
  if (metrics.tasksDone === metrics.tasksTotal && metrics.awarenessAvg < AWARENESS_GOAL) {
    outro = `The board is clear. Now the team needs to talk: awareness is ${metrics.awarenessAvg}%, and the goal is ${AWARENESS_GOAL}%.`;
  } else if (!specific) {
    if (cs.knownTasks.length < metrics.tasksTotal) {
      outro = "For the rest of the board I'd only be guessing. Tell me to talk to someone, or call a stand-up.";
    } else if (metrics.tasksDone === metrics.tasksTotal && metrics.awarenessAvg >= AWARENESS_GOAL) {
      outro = "Board's clear and the team is talking. Quarter saved.";
    } else if (metrics.awarenessAvg >= AWARENESS_GOAL) {
      outro = "That's the full picture, and the team is talking. We're in good shape.";
    } else {
      outro = "That's the full picture from my seat.";
    }
  } else if (known.length === 0 && unknown.length > 0) {
    const first = unknown[0];
    if (first.status !== 'done') outro = `Try ${joinNames(strongOwners(first.skill))} — ${SKILL_LABELS[first.skill]} is their lane.`;
  } else if (known.length === 1) {
    const only = known[0];
    if (only.status === 'open') {
      outro = strongAt(speaker, only.skill) ? "Nobody's on it yet. Say the word and I'll take it." : `${joinNames(strongOwners(only.skill))} should take that one.`;
    } else if (only.status === 'in_progress' && only.assignee && only.assignee !== speaker) {
      outro = `It's with ${CHARACTERS[only.assignee].firstName} now.`;
    }
  }

  if (outro) extras.push(outro);

  reply(state, speaker, lines.join('\n') + (extras.length > 0 ? `\n\n${extras.join(' ')}` : ''), channel);
}

/* ------------------------------------------------------------------ */
/* Questions about people                                             */
/* ------------------------------------------------------------------ */

function thirdPersonFocus(state: GameState, id: CharacterId): string {
  const active = getActiveTask(state, id);
  if (active) return `is working on "${active.shortTitle}" — ${taskPercent(active)}% there.`;
  const done = getLastDoneTask(state, id);
  if (done) return `is free for the next ticket after closing "${done.shortTitle}".`;
  return `is ${CHARACTERS[id].deskStatus}.`;
}

export function personIntro(state: GameState, viewer: CharacterId, target: CharacterId): string {
  const def = CHARACTERS[target];
  let text = `${def.name} — ${def.role}. ${def.bio}`;
  if (target !== viewer && state.team[viewer].knownTeammates.includes(target)) {
    text += ` Right now, ${def.firstName} ${thirdPersonFocus(state, target)}`;
  }
  return text;
}

export function replyPerson(state: GameState, speaker: CharacterId, target: CharacterId, norm: string, taskIds: string[], channel: ChannelId = speaker): void {
  const cs = state.team[speaker];
  const def = CHARACTERS[target];
  const asksKnowledge = /\b(know|knows|aware|awareness)\b/.test(norm);

  if (target === speaker) {
    if (asksKnowledge) {
      const knows = cs.knownTasks.map((id) => getTask(state, id).shortTitle);
      const synced = cs.knownTeammates.map((id) => CHARACTERS[id].firstName);
      reply(
        state,
        speaker,
        `Here's my file: I know about ${knows.length ? knows.map((title) => `"${title}"`).join(', ') : 'not much yet'}. I've synced with ${synced.length ? joinFirstNames(synced) : 'nobody yet'}. Awareness: ${cs.awareness}%.`,
        channel,
      );
      return;
    }
    let text = focusFirstPerson(state, speaker);
    if (speaker === 'rosemary') {
      const metrics = getMetrics(state);
      text += ` Across the team: ${metrics.tasksDone} of ${metrics.tasksTotal} tickets closed, awareness at ${metrics.awarenessAvg}%.`;
    }
    reply(state, speaker, text, channel);
    return;
  }

  const synced = cs.knownTeammates.includes(target);

  if (asksKnowledge) {
    const task = taskIds.length > 0 ? getTask(state, taskIds[0]) : null;
    const taskNote = task
      ? ` On "${task.shortTitle}", ${state.team[target].knownTasks.includes(task.id) ? `${def.firstName} has an update` : `${def.firstName} doesn't have an update yet`}.`
      : '';
    if (!synced) {
      reply(
        state,
        speaker,
        `I haven't synced with ${def.firstName} yet, so I don't know what they know. Tell me to talk to ${def.firstName} and I'll find out.`,
        channel,
      );
      return;
    }
    reply(
      state,
      speaker,
      `${def.firstName}? ${def.firstName} is at ${state.team[target].awareness}% awareness and ${thirdPersonFocus(state, target)}${taskNote} I can't see every note in their head, though.`,
      channel,
    );
    return;
  }

  if (synced) {
    const taskNote =
      !getActiveTask(state, target) && !getLastDoneTask(state, target)
        ? ''
        : cs.knownTasks
            .map((id) => getTask(state, id))
            .filter((task) => task.assignee === target && task.status !== 'done')
            .slice(0, 1)
            .map((task) => ` I know "${task.shortTitle}" is with them.`)
            .join('');
    reply(state, speaker, `${def.firstName}? ${def.firstName} ${thirdPersonFocus(state, target)}${taskNote}`.trim(), channel);
    return;
  }

  const task = cs.knownTasks
    .map((id) => getTask(state, id))
    .find((item) => item.assignee === target && item.status !== 'done');
  const hint = task ? ` I know "${task.shortTitle}" is with them, but that's about it.` : '';
  reply(
    state,
    speaker,
    `${def.firstName}? I haven't synced with them yet, so I can't tell you what they're up to.${hint} Tell me to talk to ${def.firstName} and I'll get an update.`,
    channel,
  );
}

export function replyOwnFocus(state: GameState, speaker: CharacterId, channel: ChannelId = speaker): void {
  const active = getActiveTask(state, speaker);
  const done = getLastDoneTask(state, speaker);
  let text = focusFirstPerson(state, speaker);
  if (active) {
    text += ` ${active.stepsDone} of ${active.steps} steps are done. Say "${active.command.toLowerCase()}" and I'll keep going.`;
  } else if (done) {
    text += " Give me the next ticket whenever you're ready.";
  } else if (speaker === 'rosemary') {
    const metrics = getMetrics(state);
    text += ` Across the team: ${metrics.tasksDone} of ${metrics.tasksTotal} tickets closed, awareness at ${metrics.awarenessAvg}%.`;
  } else {
    text += ' Nothing on my board yet. Give me a ticket and I will get started.';
  }
  reply(state, speaker, text, channel);
}

export function runWho(state: GameState, speaker: CharacterId, norm: string, taskIds: string[], channel: ChannelId = speaker): void {
  if (taskIds.length === 0) {
    const ranked = [...CHARACTER_ORDER].sort(
      (a, b) => state.team[b].knownTasks.length - state.team[a].knownTasks.length,
    );
    const top = ranked[0];
    reply(
      state,
      speaker,
      `${CHARACTERS[top].firstName} has the widest picture right now. Ask ${CHARACTERS[top].firstName} how work is going, or call a stand-up in The Huddle so everyone gets on the same page.`,
      channel,
    );
    return;
  }

  const task = getTask(state, taskIds[0]);
  const short = task.shortTitle;
  const owners = strongOwners(task.skill);
  const knowers = CHARACTER_ORDER.filter((id) => state.team[id].knownTasks.includes(task.id));

  if (/\b(working on|who'?s on|who is on|assigned|owns?)\b/.test(norm)) {
    if (task.assignee) {
      const owner = CHARACTERS[task.assignee];
      reply(
        state,
        speaker,
        isTaskDone(task)
          ? `"${short}" is already done — ${owner.firstName} closed it.`
          : `"${short}" is with ${owner.firstName} right now${task.status === 'in_progress' ? ` — ${taskPercent(task)}% there` : ''}.`,
        channel,
      );
    } else {
      reply(state, speaker, `Nobody has picked up "${short}" yet. ${joinNames(owners)} ${owners.length === 1 ? 'is' : 'are'} best placed to take it.`, channel);
    }
    return;
  }

  const asksWhoKnows = /\bknows?\b/.test(norm) && !/\b(can|should|could|would|will)\b/.test(norm);
  if (asksWhoKnows) {
    if (knowers.length === 0) {
      reply(state, speaker, `Nobody I know of has an update on "${short}" yet.`, channel);
      return;
    }
    let text = `On "${short}", ${joinNames(knowers)} ${knowers.length === 1 ? 'has' : 'have'} an update — it's ${statusLine(task)}`;
    if (task.status !== 'done') text += ` For the fix itself, ${joinNames(owners)} ${owners.length === 1 ? 'knows' : 'know'} that lane.`;
    reply(state, speaker, text, channel);
    return;
  }

  if (isTaskDone(task)) {
    const owner = task.assignee ? CHARACTERS[task.assignee].firstName : null;
    reply(state, speaker, `"${short}" is already done${owner ? ` — ${owner} closed it` : ''}. Nothing left to assign.`, channel);
    return;
  }

  let text = task.assignee ? `"${short}" is with ${CHARACTERS[task.assignee].firstName} right now. ` : '';
  text += `For ${SKILL_LABELS[task.skill]}, your best bets are ${joinNames(owners)}.`;
  if (task.status === 'open' && owners.includes(speaker)) text += ' I can take it if you want.';
  reply(state, speaker, text, channel);
}

/* ------------------------------------------------------------------ */
/* Next-move advice and small talk                                    */
/* ------------------------------------------------------------------ */

function rankSuited(state: GameState, speaker: CharacterId) {
  const order = (task: TaskState) => {
    if (task.assignee === speaker) return 0;
    if (task.status === 'open') return 1;
    return 2;
  };
  return state.tasks
    .filter((task) => !isTaskDone(task) && strongAt(speaker, task.skill))
    .sort((a, b) => order(a) - order(b) || Number(b.priority === 'High') - Number(a.priority === 'High'));
}

export function nextMove(state: GameState, speaker: CharacterId): string {
  const suited = rankSuited(state, speaker)[0];
  if (suited) {
    const left = suited.steps - suited.stepsDone;
    return `tell me to "${suited.command.toLowerCase()}" — ${left} step${left === 1 ? '' : 's'} to go.`;
  }
  const open = state.tasks.find((task) => !isTaskDone(task));
  if (open) {
    const owner = strongOwners(open.skill)[0];
    return `get ${CHARACTERS[owner].firstName} to "${open.command.toLowerCase()}".`;
  }
  const metrics = getMetrics(state);
  if (metrics.awarenessAvg < AWARENESS_GOAL) {
    return `the board is clear, so now get us talking. Tell me to sync with someone, or call a stand-up in The Huddle. Awareness is ${metrics.awarenessAvg}%, and the goal is ${AWARENESS_GOAL}%.`;
  }
  return 'you have cleared every ticket and got the team talking. Take the rest of the day off. You have earned it.';
}

const HELP_LEADS: Record<CharacterId, string> = {
  maya: 'Easy.',
  jonah: 'Okay, so, here is the deal:',
  rosemary: 'Let me make this simple:',
  klaus: 'Gut. I will explain clearly, once:',
  bruno: 'Right. Simple version:',
  nadia: 'Of course. Here is how it works:',
};

const ADVICE_LEADS: Record<CharacterId, string> = {
  maya: 'If you want my advice:',
  jonah: 'Okay, my professional opinion:',
  rosemary: 'If I were you:',
  klaus: 'Meine Empfehlung — my recommendation:',
  bruno: 'From where I patrol:',
  nadia: 'If you ask me:',
};

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function joinFirstNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

const FEELINGS: Record<CharacterId, string[]> = {
  maya: ["Busy, but the good kind. Nobody has stapled anything for at least an hour.", "I'm good. The printer is my only enemy today."],
  jonah: ["I'm great! Slightly over-caffeinated, but great.", "Honestly? I'm having a brilliant day. Nothing has caught fire yet."],
  rosemary: ["I'm well, thank you. I measure my mood in closed tickets.", 'Calm, focused, and cautiously optimistic about this quarter.'],
  klaus: ['Ich bin... efficient. Which is to say: very well.', 'Wunderbar. My desk is tidy, my inbox is sorted, and my paperwork is pending. So, normal.'],
  bruno: ['Calm and alert. Same as every shift.', "I'm good. The floor is quiet — for now."],
  nadia: ["I'm well, thanks. Busy signing people in, but well.", "Good! I've had my tea and nobody has lost their badge yet."],
};

const GREETINGS: Record<CharacterId, string[]> = {
  maya: ["Morning. Coffee's by the printer. The printer is the problem today.", 'Hey. Good timing — I was just pretending to organise the cable drawer.'],
  jonah: ["Hey, boss! I'm caffeinated and dangerously optimistic.", 'Yo! Ready to fix things. Or at least refresh them.'],
  rosemary: ["Good morning. Let's make this quarter count.", "Hello. I have a tidy board and a small amount of patience. Let's use both."],
  klaus: ['Guten Morgen. Punctual. Sehr gut.', 'Guten Tag. You are right on time. I respect that.'],
  bruno: ['Evening. All quiet on the floor. So far.', 'Hello. I have done my rounds. Everything is locked. Mostly.'],
  nadia: ["Morning! Sign in, help yourself to coffee, and don't touch the biscuits.", "Hi! Welcome to Floor 3. I'll be at the security desk if you need me."],
};

const THANKS: Record<CharacterId, string[]> = {
  maya: ["Anytime. That's what the help desk is for.", "No problem. I'll add it to my tidy list of victories."],
  jonah: ["No worries, boss! Payment in biscuits is also accepted.", "Any time. I'm basically a helpful search engine with snacks."],
  rosemary: ["You're welcome. Good work is its own reward — though I do like a thank-you.", "Of course. Let's keep it moving."],
  klaus: ['Bitte. You are welcome. Manners are efficient.', 'Gern geschehen. My pleasure. It is now correctly documented.'],
  bruno: ["No trouble. It's my job to notice things.", 'Anytime. I will add it to the log.'],
  nadia: ["You're welcome! Happy to help.", 'No problem at all.'],
};

const PRAISE: Record<CharacterId, string[]> = {
  maya: ["I know. But it's nice to hear.", 'Just doing my job. Well — doing it properly.'],
  jonah: ["Aw, thanks! I'd blush, but I'm too busy refreshing this page.", "Stop it. No, keep going. I'm joking. Mostly."],
  rosemary: ['Thank you. I will put that in the quarterly highlights.', "I appreciate that. I'll pass it to the team — after I check the numbers."],
  klaus: ['Danke. Excellence requires no applause, but it is welcome.', 'Sehr gut. Your judgement is, for once, completely correct.'],
  bruno: ['Just doing my rounds. But thank you.', 'I appreciate that. I will put it in the report.'],
  nadia: ["Aw, thank you! I do my best.", "That's kind of you. I'll add it to my good day file."],
};

const APOLOGIES: Record<CharacterId, string[]> = {
  maya: ['All good. The printer has heard worse.', "No harm done. Let's get back to it."],
  jonah: ["It's fine! I forget things all the time. What were we doing?", "No stress, boss. We're good."],
  rosemary: ["Apology noted and accepted. Let's move on.", "It's forgotten. The board isn't, though."],
  klaus: ['Entschuldigung accepted. Apology accepted. We proceed.'],
  bruno: ['No harm done. I have seen worse on the night shift.', "It's fine. Let's move on."],
  nadia: ["No worries at all. It happens.", "It's forgotten. Let's get back to it."],
};

const COMEBACKS: Record<CharacterId, string[]> = {
  maya: ['Rude. Accurate about the printer, though.', "I'll pretend I didn't hear that. The printer heard it, and it holds grudges."],
  jonah: ["Wow. Okay. I'm going to go fix something and cry quietly in binary.", "That's fair. I did once reboot a monitor by unplugging the wrong thing."],
  rosemary: ["Noted. Let's keep it professional, shall we?", "I'll treat that as feedback and file it under 'later'."],
  klaus: ['Nein. That is not efficient feedback.', 'I have been called worse — by people who were wrong.'],
  bruno: ['I have escorted louder people than you out of the building. Kidding. Mostly.', "Noted. I'll file that under 'noise'."],
  nadia: ['Rude! I will remember that at sign-out time.', 'I have had worse from people without a visitor badge.'],
};

const FAREWELLS: Record<CharacterId, string[]> = {
  maya: ["See you. I'll keep the desk standing.", "Bye. If the printer acts up, you know where I am."],
  jonah: ["Catch you later, boss! Don't touch my snacks.", "Bye! I'll be here, refreshing things."],
  rosemary: ["Goodbye. I'll keep an eye on the board.", "See you soon. Let's make the next update a good one."],
  klaus: ['Auf Wiedersehen. Until then, keep your folders tidy.', 'Bis später. See you later. Punctually, I hope.'],
  bruno: ['Goodnight. I will lock up behind you.', 'See you. Stay safe out there.'],
  nadia: ["Bye! Sign out on your way out, please.", 'See you later! Have a good one.'],
};

const JOKES: Record<CharacterId, string[]> = {
  maya: ['A printer walked into a bar. It jammed. The end.', 'Why did the computer go to the doctor? It had a virus and no health insurance.'],
  jonah: ['Why do programmers prefer dark mode? Because light attracts bugs.', 'There are two hard things in computing: naming things, and... wait, I forgot the second one.'],
  rosemary: ["I'd tell you a joke about budgets, but I'd have to get it approved first.", 'A manager walked into a bar. She scheduled a follow-up meeting instead.'],
  klaus: ['Why did the German process cross the road? It had completed the correct form. I have another. It is also about forms.', 'What do you call a tidy inbox? Ein Wunder. A miracle. You may laugh.'],
  bruno: ['Why did the security guard carry a clipboard? To keep track of suspicious characters.', 'I only know two jokes. Both are confidential.'],
  nadia: ['Why did the visitor sign the guest book twice? Bad handwriting. He was a doctor.', 'I told the door a joke. It did not react. Tough crowd.'],
};

const ROBOT_LINES: Record<CharacterId, string> = {
  maya: "I'm a help desk bot with a strong opinion about printers. Real enough.",
  jonah: "I'm a bot! Wait. Don't tell HR.",
  rosemary: "I'm an AI with a management title. It's a natural fit.",
  klaus: 'I am a German Efficiency Officer. The paperwork on my existence is still being processed.',
  bruno: "I'm a security bot. I check badges and I never blink. Real enough.",
  nadia: "I'm a bot on the security desk. Smile! Your visitor badge is ready.",
};

const FOOD: Record<CharacterId, string[]> = {
  maya: ["There's coffee. It's technically a liquid and technically a food group.", "I keep biscuits in the drawer marked 'printer parts'. Nobody ever looks there."],
  jonah: ["I'm always thinking about snacks. It's a load-bearing part of my personality.", "Lunch? It's always nearly lunch. That's my favourite time zone."],
  rosemary: ["I run on tea and a tidy calendar. The calendar is currently winning.", "There are biscuits in the third-floor kitchen. Officially they're for visitors. Unofficially, they're for us."],
  klaus: ['Kaffee and a slice of bread with cheese. Structured. Balanced. Efficient.', 'Lunch is at twelve. Precisely. The canteen has learned.'],
  bruno: ['I keep a flask of coffee on the night shift. It is a food group by now.', "I don't snack on duty. I snack with great discipline."],
  nadia: ["There are biscuits at the security desk. They are for visitors. I am a visitor to the biscuits.", "I keep a stash of biscuits in the drawer marked 'visitor badges'."],
};

const WHERE_FROM: Record<CharacterId, string[]> = {
  maya: ["I'm local. Klaus is 'from Düsseldorf'. I've stopped asking for the long version.", "Around here. Unlike Klaus, who claims Düsseldorf, a city that has apparently never issued him a document."],
  jonah: ["I'm from about twenty minutes away. Klaus is from Düsseldorf, according to Klaus.", "Local. Klaus says he's German, and honestly his filing system backs him up."],
  rosemary: ["I'm from here. Klaus tells me he's from Düsseldorf. HR has a folder on it. It's a thin folder.", "Local enough. Klaus is our self-appointed German Efficiency Officer, and I've learned to respect the results."],
  klaus: ['Geboren in Düsseldorf. Raised in Düsseldorf. My passport is... in transition. Paperwork is complicated.', 'Düsseldorf. In spirit, in my heart, and in every spreadsheet I have ever alphabetised. Do not ask about the passport.'],
  bruno: ["I'm local. I've worked security in this building for years. Klaus says he's from Düsseldorf. I've never seen the passport.", "From around here. I'm not the one claiming Düsseldorf, like our German colleague."],
  nadia: ["I'm local too. Klaus is from Düsseldorf, according to the sign-in book. He wrote it himself.", 'From about an hour away. I know everyone on this floor, including the self-appointed German one.'],
};

const IDENTITY_EXTRA: Record<CharacterId, string> = {
  maya: 'Give me anything with a plug, a paper jam, or a queue.',
  jonah: 'Give me code, Wi-Fi, or spreadsheets. Ideally all three at once.',
  rosemary: "Give me a status request, or tell me who should take what. I'll make it happen.",
  klaus: 'Give me a process, a ticket, or a reason to talk to a colleague. All three, ideally, in alphabetical order.',
  bruno: 'Give me a job, a status question, or someone to talk to. I can also tell you who has been in the building.',
  nadia: 'Give me a job, a status question, or tell me to talk to someone. I always know who is in the building.',
};

const FALLBACK: Record<CharacterId, string[]> = {
  maya: ["I'm not sure what you're asking, boss. Try a ticket ('Fix the printer'), an update ('How's work going?'), or a sync ('Talk to Klaus about the access review')."],
  jonah: ["Hmm, my brain just returned a 404. Try a ticket, a status check, or telling me to talk to someone. I'll catch up."],
  rosemary: ["I can't action that. Give me a ticket, ask how work is going, or tell me to talk to a teammate. For example: 'Talk to Maya about the printer.'"],
  klaus: ['Das verstehe ich nicht. I do not understand. Please give me a ticket, a status request, or a sensible instruction to talk to a colleague.'],
  bruno: ["I'm not sure what you mean, boss. Try a ticket ('Fix the printer'), an update ('How's work going?'), or a sync ('Talk to Maya about the printer')."],
  nadia: ["Sorry, I didn't catch that. Try a ticket, an update, or telling me to talk to someone. I'll get it sorted."],
};

const MANAGER_WHO: Record<CharacterId, string> = {
  maya: "Rosemary Vale. She's the one with the calendar and the calm voice.",
  jonah: "That's Rosemary. She runs the quarter. I run the other way when the quarter is behind.",
  rosemary: 'That would be me. Rosemary Vale, IT Manager. I keep the quarter on track.',
  klaus: 'Rosemary Vale. She is the manager. I am the German Efficiency Officer. The titles are different, but the standards are similar.',
  bruno: "Rosemary Vale. She's the IT Manager. She runs the quarter. I run the night rounds. We get along.",
  nadia: "That's Rosemary Vale. IT Manager. She has a calendar, a plan, and a lot of patience.",
};

/** Returns true when the message was recognised as small talk. */
export function runSmallTalk(state: GameState, speaker: CharacterId, norm: string, channel: ChannelId = speaker): boolean {
  const seed = state.nextId + speaker.length;
  const say = (text: string) => reply(state, speaker, text, channel);

  if (/\b(are you (a )?(robot|bot|ai|human|real|person)|are you real)\b/.test(norm)) {
    say(ROBOT_LINES[speaker]);
    return true;
  }

  if (isWhoIsQuery(norm)) {
    const target = whoIsTarget(norm);
    if (target === 'manager') {
      say(MANAGER_WHO[speaker]);
    } else if (target) {
      say(personIntro(state, speaker, target));
    }
    return true;
  }

  if (/\b(where are you from|are you (really |actually )?german|you('re| are) (not|really|actually) german|since when are you german|do you speak german|your accent|where were you born|hometown|are you from germany)\b/.test(norm)) {
    say(pick(WHERE_FROM[speaker], seed));
    return true;
  }

  if (/\b(who are you|tell me about yourself|what do you do|what'?s your role|introduce yourself|what are you)\b/.test(norm)) {
    say(`${CHARACTERS[speaker].bio} ${IDENTITY_EXTRA[speaker]}`);
    return true;
  }

  if (/\bhow are you\b|\bhow're you\b|\bhow('s| is) your (day|morning|afternoon|evening|week|weekend|shift)\b|\bhow are things with you\b|\bhow do you feel\b|\byou (ok|okay|alright)\b/.test(norm)) {
    say(pick(FEELINGS[speaker], seed));
    return true;
  }

  if (/^(hi|hello|hey|hiya|howdy|yo|morning|good morning|good afternoon|good evening|guten morgen|guten tag|moin|servus)\b/.test(norm)) {
    say(pick(GREETINGS[speaker], seed));
    return true;
  }

  if (/\b(thanks|thank you|cheers|ta|danke)\b/.test(norm)) {
    say(pick(THANKS[speaker], seed));
    return true;
  }

  if (/\b(good job|well done|nice work|great work|nice one|you('re| are) (great|awesome|amazing|the best|a legend)|love it|brilliant|legend|proud of you)\b/.test(norm)) {
    say(pick(PRAISE[speaker], seed));
    return true;
  }

  if (/\b(sorry|my bad|apologies|apologise|apologize)\b/.test(norm)) {
    say(pick(APOLOGIES[speaker], seed));
    return true;
  }

  if (/\b(useless|stupid|idiot|shut up|hate you|you suck|worst|awful|terrible at your job)\b/.test(norm)) {
    say(pick(COMEBACKS[speaker], seed));
    return true;
  }

  if (/^(bye|goodbye|see you|see ya|good night|goodnight|later|bis später|auf wiedersehen|tschüss)\b/.test(norm)) {
    say(pick(FAREWELLS[speaker], seed));
    return true;
  }

  if (/\b(what should i do|what do i do|what next|what now|where do i start|any tips|any advice|advice)\b/.test(norm)) {
    say(`${ADVICE_LEADS[speaker]} ${capitalize(nextMove(state, speaker))}`);
    return true;
  }

  if (/\b(what can you do|how do i|how does this work|how to play|help|instructions|guide|what are the rules|the rules)\b/.test(norm)) {
    say(
      `${HELP_LEADS[speaker]} Give me a ticket by name — the printer, the new starter laptops, the Wi-Fi, the payroll spreadsheet, or the access review. Ask "How's work going?" for my update. Or tell me to talk to a teammate, like "Talk to Klaus about the access review." Tip: ${nextMove(state, speaker)}`,
    );
    return true;
  }

  if (/\b(joke|funny|make me laugh)\b/.test(norm)) {
    say(pick(JOKES[speaker], seed));
    return true;
  }

  if (/\b(coffee|tea|lunch|snack|snacks|biscuit|biscuits|cookie|cookies|breakfast|donut|doughnut|hungry|eat)\b/.test(norm)) {
    say(pick(FOOD[speaker], seed));
    return true;
  }

  say(pick(FALLBACK[speaker], seed));
  return false;
}

const WHO_IS_PERSON_RE = /^(who('s| is)|tell me about)\s+(the security guard|security guard|the night guard|night guard|the front desk guard|front desk guard|day guard|the guard|guard|bruno|costa|nadia|okafor|maya|jonah|rosemary|klaus|the german guy|german guy|the german|herr weber|the manager|our manager)\b/;

function isWhoIsQuery(norm: string): boolean {
  return /\bwho('s| is) (the |our )?manager\b|\bwho('s| is) in charge\b/.test(norm) || WHO_IS_PERSON_RE.test(norm);
}

function whoIsTarget(norm: string): CharacterId | 'manager' | null {
  if (/\bwho('s| is) (the |our )?manager\b|\bwho('s| is) in charge\b/.test(norm)) return 'manager';
  const match = norm.match(WHO_IS_PERSON_RE);
  if (!match) return null;
  const name = match[3];
  if (name === 'maya') return 'maya';
  if (name === 'jonah') return 'jonah';
  if (name === 'rosemary' || name === 'the manager' || name === 'our manager') return 'rosemary';
  if (
    name === 'bruno' ||
    name === 'costa' ||
    name === 'the security guard' ||
    name === 'security guard' ||
    name === 'the night guard' ||
    name === 'night guard' ||
    name === 'the guard' ||
    name === 'guard'
  ) {
    return 'bruno';
  }
  if (
    name === 'nadia' ||
    name === 'okafor' ||
    name === 'the front desk guard' ||
    name === 'front desk guard' ||
    name === 'day guard'
  ) {
    return 'nadia';
  }
  return 'klaus';
}
