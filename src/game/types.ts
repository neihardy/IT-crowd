export type CharacterId = string;

export type ChannelId = CharacterId | 'team' | 'teams';

export type Skill = 'hardware' | 'software' | 'network' | 'process';

export type TaskStatus = 'open' | 'in_progress' | 'done';

export type SenderId = CharacterId | 'user' | 'system';

export type MessageKind = 'user' | 'chat' | 'exchange' | 'system' | 'standup';

export interface CharacterDef {
  id: CharacterId;
  name: string;
  firstName: string;
  role: string;
  tagline: string;
  bio: string;
  /** Main colour used for accents. */
  color: string;
  /** Pale colour used behind the avatar and in tints. */
  soft: string;
  skills: Skill[];
  /** What this person is doing when no ticket is in progress. */
  deskStatus: string;
  /** How this person talks and behaves, used by the LLM roleplay prompt. */
  personality: string;
}

export interface TaskDef {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  skill: Skill;
  priority: 'High' | 'Medium';
  steps: number;
  /** One sentence for each completed step, in order. */
  actions: string[];
  keywords: string[];
  /** A natural instruction a player can send to start this ticket. */
  command: string;
  tip: string;
}

export interface TaskState extends TaskDef {
  status: TaskStatus;
  assignee: CharacterId | null;
  stepsDone: number;
  /** True when the ticket was closed using the wrong information and needs a re-check. */
  wrongInfo?: boolean;
}

export type IssueKind = 'electrical' | 'leak' | 'door' | 'delivery' | 'visitor';

export interface OfficeIssue {
  id: string;
  kind: IssueKind;
  title: string;
  detail: string;
  /** Words the player can say to get this issue fixed. */
  keywords: string[];
  since: number;
}

export interface OfficeGame {
  id: string;
  title: string;
  players: CharacterId[];
  startedAt: number;
}

export interface CharacterState {
  awareness: number;
  knownTasks: string[];
  knownTeammates: CharacterId[];
}

export interface ExchangeMeta {
  exchangeId: string;
  pair: [CharacterId, CharacterId];
  gains: Partial<Record<CharacterId, number>>;
  label: 'Desk-side sync' | 'Watercooler check-in';
  topic?: string;
}

export interface Message {
  id: string;
  sender: SenderId;
  text: string;
  kind: MessageKind;
  timestamp: number;
  meta?: ExchangeMeta;
}

export interface GameState {
  version: number;
  activeChannel: ChannelId;
  chats: Record<ChannelId, Message[]>;
  unread: Record<ChannelId, number>;
  tasks: TaskState[];
  team: Record<CharacterId, CharacterState>;
  pairCounts: Record<string, number>;
  standupCount: number;
  incident: OfficeIssue | null;
  game: OfficeGame | null;
  /** Players who have been reminded to get back to work during the current game. */
  gameReminded: CharacterId[];
  nextId: number;
  won: boolean;
  justWon: boolean;
}

export interface Suggestion {
  label: string;
  text: string;
}

export interface Metrics {
  tasksDone: number;
  tasksTotal: number;
  awarenessAvg: number;
  goalsMet: boolean;
}
