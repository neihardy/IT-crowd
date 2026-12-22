import { AWARENESS_GOAL, CHARACTERS, coreOrder, isCoreCharacter } from './data';
import {
  addMessage,
  containsPhrase,
  findPeople,
  getMetrics,
  isStandupRequest,
  isTaskDone,
  matchTasks,
  normalize,
  strongAt,
  updateWin,
} from './core';
import { resolveIncident, teamsReply } from './events';
import { replyOwnFocus, replyPerson, runSmallTalk, runStatus, runWho, runWork } from './replies';
import { runExchange, runStandup } from './talk';
import type { ChannelId, CharacterId, GameState, OfficeIssue, Suggestion } from './types';

/* ------------------------------------------------------------------ */
/* Language cues                                                      */
/* ------------------------------------------------------------------ */

const TALK_PHRASES = [
  'talk to',
  'talk with',
  'speak to',
  'speak with',
  'chat with',
  'chat to',
  'sync with',
  'sync up with',
  'check in with',
  'catch up with',
  'coordinate with',
  'connect with',
  'go see',
  'go and see',
  'walk over to',
  'have a word with',
];

const DIRECTIVE_RE = /\b(ask|tell|get|send)\s+(?!me\b|us\b)/;
const HAVE_PERSON_RE = /\bhave\s+(the security guard|security guard|the night guard|night guard|the front desk guard|front desk guard|day guard|the guard|guard|bruno|costa|nadia|okafor|maya|jonah|rosemary|klaus|the german guy|german guy|the german|the manager|manager)\b/;

const ACTION_RE = /\b(fix|repair|do|handle|work on|finish|sort out|sort|take|start|continue|keep going|complete|resolve|deal with|clear|knock out|wrap up|push|own|help|check|inspect|image|run|execute|look at|look into|expedite|move|drive|tackle|attack|finish up|solve|reopen|re-open|recheck|re-check|redo|re-do|verify|re-verify)\b/;

function mentionsIncident(issue: OfficeIssue, norm: string): boolean {
  return issue.keywords.some((word) => containsPhrase(norm, word));
}
const GET_DONE_RE = /\bget\b.*\bdone\b/;

const DONE_QUESTION_RE = /\b(did|have|has|is|are|was|were)\b.*\b(done|fixed|finished|sorted|resolved|completed|cleared|closed|working)\b|\b(done|finished|fixed|sorted|resolved|completed|cleared|closed)\s+yet\b/;

const QUESTION_START_RE = /^(what|how|where|when|who|why|which|is|are|was|were|do|does|did|can|could|would|should|have|has|will|any|tell me)\b/;
const PERSON_QUESTION_START_RE = /^(what|how|where|is|are|does|did|has|have|any news|tell me|update on|status of|what about|how about)\b/;

const EXPLICIT_STATUS_RE = new RegExp(
  [
    String.raw`\b(status|update|updates|progress|report|latest|overview|summary|recap|where are we|where do we stand|on track|any news|what'?s happening|whats happening|what is happening|what'?s going on|whats going on|what do you know|what'?s new|whats new)\b`,
    String.raw`\bhow('s| is| are)? (work|things|everything|the quarter|the board|the team|tickets|ticket board|tasks|it|the day)\b`,
    String.raw`\bhow (work|things|everything|the quarter|the board|the team|tickets|it) (is|are) (going|looking|doing)\b`,
    String.raw`\bhow('s| is| are)? .* (going|looking|coming along)\b`,
  ].join('|'),
);

const HOW_ARE_YOU_RE = /\bhow are you\b|\bhow're you\b|\bhow('s| is) your (day|morning|afternoon|evening|week|weekend|shift)\b|\bhow are things with you\b|\bhow do you feel\b|\byou (ok|okay|alright)\b/;

const PERSONAL_STATUS_RE = /^(what are you (working on|doing|up to)|what('s| is) your (status|focus)|where are you (at|up to)|what have you been (doing|working on))\b/;

const PERSONAL_WORK_WORDS_RE = /\b(work|everything|things|the team|the board|the quarter|the tickets|ticket board|tasks)\b/;

const INTRO_RE = /^(who('s| is)|tell me about)\s+(the security guard|security guard|the night guard|night guard|the front desk guard|front desk guard|day guard|the guard|guard|bruno|costa|nadia|okafor|maya|jonah|rosemary|klaus|the german guy|german guy|the german|herr weber|the manager|our manager)\b|^who('s| is) (the |our )?manager\b|^who('s| is) in charge\b/;

const PERSON_KNOWLEDGE_RE = /^(what|how much|how aware|how informed)\b.*\b(knows?|aware|awareness|informed)\b/;

function hasAction(norm: string): boolean {
  return ACTION_RE.test(norm) || GET_DONE_RE.test(norm);
}

function isQuestion(norm: string): boolean {
  return norm.includes('?') || QUESTION_START_RE.test(norm);
}

function isTalkRequest(norm: string): boolean {
  return (
    TALK_PHRASES.some((phrase) => containsPhrase(norm, phrase)) ||
    DIRECTIVE_RE.test(norm) ||
    HAVE_PERSON_RE.test(norm)
  );
}

function isWhoQuery(norm: string, taskIds: string[]): boolean {
  if (!/\bwho\b/.test(norm)) return false;
  if (taskIds.length > 0) return true;
  return /\b(knows?|has the widest|should i ask|should i talk to|is working|owns|is on)\b/.test(norm) || /\bwho can (fix|handle|do|take|help)\b/.test(norm);
}

/* ------------------------------------------------------------------ */
/* Direct messages                                                    */
/* ------------------------------------------------------------------ */

function respondDirect(state: GameState, speaker: CharacterId, rawText: string): void {
  const norm = normalize(rawText);
  const taskIds = matchTasks(norm);
  const people = findPeople(norm);
  const partner = people.find((id) => id !== speaker) ?? null;

  // 1. Call a stand-up from anywhere.
  if (isStandupRequest(norm)) {
    addMessage(state, speaker, 'system', 'system', 'You call a stand-up. Everyone heads to The Huddle.');
    runStandup(state);
    return;
  }

  // 1b. Fix an active office issue (leak, door, delivery, visitor, electrics).
  if (state.incident && taskIds.length === 0 && mentionsIncident(state.incident, norm)) {
    resolveIncident(state, speaker, speaker);
    return;
  }

  // 2. Ask two characters to talk to each other.
  if (partner && isTalkRequest(norm)) {
    if (isCoreCharacter(partner)) {
      runExchange(state, speaker, partner, taskIds[0] ?? null);
    } else {
      addMessage(state, speaker, speaker, 'chat', `I will catch up with ${CHARACTERS[partner].firstName} when I get a minute.`);
    }
    return;
  }

  // 3. Questions about who can do or knows something.
  if (isWhoQuery(norm, taskIds)) {
    runWho(state, speaker, norm, taskIds);
    return;
  }

  // 4. "What does Klaus know about the printer?" is about a person, not a status report.
  if (partner && PERSON_KNOWLEDGE_RE.test(norm)) {
    replyPerson(state, speaker, partner, norm, taskIds);
    return;
  }

  // 5. Feelings check, so "How are you?" is not read as a work status request.
  if (taskIds.length === 0 && HOW_ARE_YOU_RE.test(norm)) {
    runSmallTalk(state, speaker, norm);
    return;
  }

  // 6. Messages that name a ticket: work or status.
  if (taskIds.length > 0) {
    const doneQuestion = DONE_QUESTION_RE.test(norm);
    const explicitStatus = EXPLICIT_STATUS_RE.test(norm);
    const action = hasAction(norm);
    const question = isQuestion(norm);
    if (doneQuestion || explicitStatus || (question && !action)) {
      runStatus(state, speaker, taskIds);
    } else {
      runWork(state, speaker, taskIds);
    }
    return;
  }

  // 7. Introductions and "who is..." questions are small talk, not status checks.
  if (INTRO_RE.test(norm)) {
    runSmallTalk(state, speaker, norm);
    return;
  }

  // 8. "How is Maya doing?" before the wider "How is work going?".
  const otherPerson = people.find((id) => id !== speaker) ?? null;
  if (otherPerson && PERSON_QUESTION_START_RE.test(norm) && !PERSONAL_WORK_WORDS_RE.test(norm)) {
    replyPerson(state, speaker, otherPerson, norm, taskIds);
    return;
  }

  // 9. General work status.
  if (EXPLICIT_STATUS_RE.test(norm)) {
    runStatus(state, speaker);
    return;
  }

  // 10. "What are you working on?"
  if (PERSONAL_STATUS_RE.test(norm)) {
    replyOwnFocus(state, speaker);
    return;
  }

  // 11. Other questions that name a person.
  if (people.length > 0 && isQuestion(norm)) {
    const target = people.find((id) => id !== speaker) ?? speaker;
    replyPerson(state, speaker, target, norm, taskIds);
    return;
  }

  // 12. Greetings, thanks, jokes, help, and everything else.
  runSmallTalk(state, speaker, norm);
}

/* ------------------------------------------------------------------ */
/* The Huddle                                                         */
/* ------------------------------------------------------------------ */

function respondInTeam(state: GameState, rawText: string): void {
  const norm = normalize(rawText);
  if (isStandupRequest(norm)) {
    runStandup(state);
    return;
  }
  addMessage(
    state,
    'team',
    'system',
    'system',
    'This room is for stand-ups. Type "stand-up" to call one, or open a direct chat to give someone a task.',
  );
}

const CUSTOM_LOCAL_LINES = [
  'Hello! I am still settling in at Floor 3. Ask me again in a moment.',
  'Hm. I am not sure what to say to that yet — tell me more.',
  'Interesting. Let me think about that for a second.',
];

/** A light local reply for a character that has no local rules (LLM mode replaces it with a full reply). */
function customCharacterLine(state: GameState): string {
  return CUSTOM_LOCAL_LINES[state.nextId % CUSTOM_LOCAL_LINES.length];
}

function respondCustom(state: GameState, speaker: CharacterId, _norm: string): void {
  addMessage(state, speaker, speaker, 'chat', customCharacterLine(state));
}

function respondInTeams(state: GameState, rawText: string): void {
  const norm = normalize(rawText);

  if (state.incident && mentionsIncident(state.incident, norm)) {
    resolveIncident(state, 'maya', 'teams');
    return;
  }

  if (isStandupRequest(norm)) {
    addMessage(state, 'teams', 'system', 'system', 'Stand-ups happen in The Huddle. This chat is for links, gossip and chaos.');
    return;
  }

  const taskIds = matchTasks(norm);
  const people = findPeople(norm).slice(0, 2);
  const core = coreOrder();
  const start = state.nextId % core.length;
  const rotated = core.map((_, i) => core[(start + i) % core.length]);
  const lead = people[0] ?? rotated[0];

  // A character created in the admin panel has no local rules: give a light line (the LLM replaces it).
  if (lead && !isCoreCharacter(lead)) {
    addMessage(state, 'teams', lead, 'chat', customCharacterLine(state));
    if (taskIds.length > 0) {
      const task = state.tasks.find((item) => item.id === taskIds[0]);
      if (task) runStatus(state, rotated[0], taskIds, 'teams');
    }
    return;
  }
  const action = hasAction(norm);

  // Questions about who can fix or knows something.
  if (isWhoQuery(norm, taskIds)) {
    runWho(state, lead, norm, taskIds, 'teams');
    return;
  }

  // A ticket is named: the team works on it, or reports on it.
  if (taskIds.length > 0) {
    if (action) {
      runWork(state, lead, taskIds, 'teams');
    } else {
      runStatus(state, lead, taskIds, 'teams');
    }
    return;
  }

  // A person is named: that person answers in the chat.
  if (people.length > 0) {
    if (EXPLICIT_STATUS_RE.test(norm)) {
      runStatus(state, lead, undefined, 'teams');
    } else if (PERSONAL_STATUS_RE.test(norm)) {
      replyOwnFocus(state, lead, 'teams');
    } else {
      runSmallTalk(state, lead, norm, 'teams');
    }
    return;
  }

  // No ticket and no name: answer the question or react to the message.
  if (EXPLICIT_STATUS_RE.test(norm) && taskIds.length === 0) {
    runStatus(state, rotated[0], undefined, 'teams');
    return;
  }
  if (PERSONAL_STATUS_RE.test(norm)) {
    replyOwnFocus(state, rotated[0], 'teams');
    return;
  }

  const recognised = runSmallTalk(state, rotated[0], norm, 'teams');
  if (!recognised) {
    // A second teammate chips in so the chat still feels alive.
    const other = rotated[1] ?? rotated[0];
    addMessage(state, 'teams', other, 'chat', teamsReply(other, state.nextId + 5));
  }
}

/* ------------------------------------------------------------------ */
/* Public actions                                                     */
/* ------------------------------------------------------------------ */

/** Add the reply (or replies) for a user message that is already in the chat. */
export function respondToMessage(prev: GameState, channel: ChannelId, rawText: string): GameState {
  const text = rawText.trim();
  if (!text) return prev;
  const state = structuredClone(prev);
  if (channel === 'team') respondInTeam(state, text);
  else if (channel === 'teams') respondInTeams(state, text);
  else if (!isCoreCharacter(channel)) respondCustom(state, channel, normalize(text));
  else respondDirect(state, channel, text);
  updateWin(state);
  return state;
}

/** Run a team stand-up from the button in The Huddle. */
export function callStandup(prev: GameState): GameState {
  const state = structuredClone(prev);
  runStandup(state);
  updateWin(state);
  return state;
}

/* ------------------------------------------------------------------ */
/* Quick suggestions                                                  */
/* ------------------------------------------------------------------ */

function pairKey(a: CharacterId, b: CharacterId): string {
  return [a, b].sort().join('|');
}

export function getSuggestions(state: GameState, channel: ChannelId): Suggestion[] {
  if (channel === 'team' || channel === 'teams') return [];
  const speaker = channel;
  const cs = state.team[speaker];
  const out: Suggestion[] = [];

  const rank = (task: GameState['tasks'][number]) => {
    if (task.assignee === speaker) return 0;
    if (task.status === 'open') return 1;
    return 2;
  };
  const suited = state.tasks
    .filter((task) => !isTaskDone(task) && strongAt(speaker, task.skill))
    .sort((a, b) => rank(a) - rank(b) || Number(b.priority === 'High') - Number(a.priority === 'High'))[0];

  if (suited) {
    const distracted = !!state.game?.players.includes(speaker) && !state.gameReminded.includes(speaker);
    const verb = distracted ? 'Remind' : suited.wrongInfo ? 'Re-check' : suited.status === 'open' ? 'Take' : 'Finish';
    out.push({
      label: `${verb} ${suited.shortTitle}`,
      text: suited.command,
    });
  }

  out.push({ label: "How's work going?", text: "How's work going?" });

  const others = coreOrder()
    .filter((id) => id !== speaker)
    .sort(
    (a, b) => (state.pairCounts[pairKey(speaker, a)] ?? 0) - (state.pairCounts[pairKey(speaker, b)] ?? 0),
  );
  const other = others[0];
  if (other) {
    const topic =
      state.tasks.find(
        (task) =>
          state.team[other].knownTasks.includes(task.id) &&
          !cs.knownTasks.includes(task.id) &&
          task.status !== 'done',
      ) ??
      state.tasks.find((task) => task.status !== 'done' && strongAt(other, task.skill)) ??
      state.tasks.find((task) => task.status !== 'done');

    const firstName = CHARACTERS[other].firstName;
    if (topic) {
      out.push({
        label: `Talk to ${firstName} about ${topic.shortTitle}`,
        text: `Talk to ${firstName} about ${topic.shortTitle}`,
      });
    } else {
      out.push({ label: `Catch up with ${firstName}`, text: `Catch up with ${firstName}` });
    }
  }

  const metrics = getMetrics(state);
  if (out.length < 3 && metrics.awarenessAvg < AWARENESS_GOAL) {
    out.push({ label: 'Call a stand-up', text: 'Call a stand-up' });
  }

  return out.slice(0, 3);
}

