import { addMessage } from './core';
import { applyCharacters, CHARACTERS } from './data';
import type { ChannelId, GameState } from './types';

export interface LlmReply {
  characterId: string;
  text: string;
}

export interface ChatTurn {
  speaker: string;
  text: string;
}

let llmReady = false;

/** Load the character roster and LLM status from the server before the app starts. */
export async function loadGameConfig(): Promise<void> {
  try {
    const response = await fetch('/api/game/config', { headers: { Accept: 'application/json' } });
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data.characters) && data.characters.length > 0) applyCharacters(data.characters);
    llmReady = Boolean(data.llmReady);
  } catch {
    // No backend (for example static hosting): keep the built-in cast and local replies.
  }
}

export function isLlmReady(): boolean {
  return llmReady;
}

/** Ask the server to write the next character replies with the configured LLM. Returns null on any failure. */
export async function requestLlmReplies(payload: {
  channel: ChannelId;
  lead: string;
  transcript: ChatTurn[];
  note: string;
}): Promise<LlmReply[] | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data || !data.ok || !Array.isArray(data.replies)) return null;
    const replies: LlmReply[] = data.replies
      .filter((reply: unknown) => reply && typeof (reply as LlmReply).text === 'string')
      .map((reply: LlmReply) => ({ characterId: String(reply.characterId), text: String(reply.text).trim() }))
      .filter((reply: LlmReply) => reply.text.length > 0 && Boolean(CHARACTERS[reply.characterId]));
    return replies.length > 0 ? replies : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

/** Remove the given messages in a channel and add the new character replies. */
export function applyLlmReplies(
  prev: GameState,
  channel: ChannelId,
  removeIds: string[],
  replies: { characterId: string; text: string }[],
): GameState {
  const state = structuredClone(prev);
  if (removeIds.length > 0) {
    const remove = new Set(removeIds);
    state.chats[channel] = state.chats[channel].filter((message) => !remove.has(message.id));
  }
  for (const reply of replies) {
    if (!CHARACTERS[reply.characterId]) continue;
    addMessage(state, channel, reply.characterId, 'chat', reply.text);
  }
  return state;
}
