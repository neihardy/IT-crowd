import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, KeyboardEvent } from 'react';
import { Brain, Building2, Coffee, Info, Menu, MessageSquare, Send, Sparkles } from 'lucide-react';
import { Avatar } from './Avatar';
import { CHARACTERS, CHARACTER_ORDER } from '../game/data';
import { getFocusLabel } from '../game/core';
import type { ChannelId, CharacterId, GameState, Message, Suggestion } from '../game/types';

interface ChatProps {
  state: GameState;
  typing: ChannelId | null;
  suggestions: Suggestion[];
  onSend: (channel: ChannelId, text: string) => void;
  onOpenSidebar: () => void;
  onOpenPulse: () => void;
  onOpenOffice: () => void;
  onCallStandup: () => void;
}

type MsgGroup = { kind: 'single'; message: Message } | { kind: 'exchange'; messages: Message[] };

const PLACEHOLDERS: Record<CharacterId, string> = {
  maya: 'Tell Maya what to do…',
  jonah: 'Tell Jonah what to do…',
  rosemary: 'Ask Rosemary for the picture…',
  klaus: 'Give Klaus a task…',
  bruno: 'Give Bruno a task…',
  nadia: 'Tell Nadia what to do…',
};

function groupMessages(messages: Message[]): MsgGroup[] {
  const groups: MsgGroup[] = [];
  for (const message of messages) {
    const last = groups[groups.length - 1];
    if (message.kind === 'exchange' && message.meta) {
      if (last && last.kind === 'exchange' && last.messages[0].meta?.exchangeId === message.meta.exchangeId) {
        last.messages.push(message);
      } else {
        groups.push({ kind: 'exchange', messages: [message] });
      }
    } else {
      groups.push({ kind: 'single', message });
    }
  }
  return groups;
}

function shortTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const URL_RE = /(https?:\/\/[^\s]+)/g;

function linkify(text: string) {
  return text.split(URL_RE).map((part, index) =>
    /^https?:\/\//.test(part) ? (
      <a key={index} href={part} target="_blank" rel="noreferrer noopener">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

function SystemNote({ text }: { text: string }) {
  const standup = text.startsWith('Stand-up') || text.startsWith('Quarter saved');
  return (
    <div className={`system-note ${standup ? 'is-standup' : ''}`}>
      {text.startsWith('Stand-up') ? <Coffee size={13} /> : <Info size={13} />}
      <span>{text}</span>
    </div>
  );
}

function CharacterMessage({ message }: { message: Message }) {
  const person = CHARACTERS[message.sender as CharacterId] ?? CHARACTERS.maya;
  return (
    <div className="msg msg-char">
      <Avatar id={person.id} size={34} className="msg-avatar" />
      <div className="msg-col">
        <div className="msg-meta">
          <span className="msg-name">{person.name}</span>
          <span className="msg-time">{shortTime(message.timestamp)}</span>
        </div>
        <div className="bubble bubble-char">{linkify(message.text)}</div>
      </div>
    </div>
  );
}

function UserMessage({ message }: { message: Message }) {
  return (
    <div className="msg msg-user">
      <div className="msg-col">
        <div className="msg-meta">
          <span className="msg-time">{shortTime(message.timestamp)}</span>
          <span className="msg-name">You</span>
        </div>
        <div className="bubble bubble-user">{linkify(message.text)}</div>
      </div>
    </div>
  );
}

function ExchangeCard({ messages }: { messages: Message[] }) {
  const meta = messages[0].meta;
  if (!meta) return null;
  const [a, b] = meta.pair;
  const gains = (Object.entries(meta.gains) as [CharacterId, number][]).filter(([, value]) => value > 0);

  return (
    <div className="exchange">
      <div className="exchange-head">
        <span className="exchange-label">
          <MessageSquare size={14} />
          {meta.label}
        </span>
        <span className="exchange-pair">
          {CHARACTERS[a].firstName} <span aria-hidden="true">↔</span> {CHARACTERS[b].firstName}
        </span>
        {meta.topic && <span className="exchange-topic">{meta.topic}</span>}
      </div>
      <div className="exchange-body">
        {messages.map((message) => {
          const person = CHARACTERS[message.sender as CharacterId];
          return (
            <div
              className="ex-line"
              key={message.id}
              style={{ '--char-color': person.color } as CSSProperties}
            >
              <Avatar id={person.id} size={27} />
              <div className="ex-col">
                <span className="ex-name">{person.firstName}</span>
                <div className="bubble bubble-ex">{message.text}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="exchange-foot">
        <span className="exchange-foot-label">
          <Sparkles size={13} />
          Awareness
        </span>
        {gains.length > 0 ? (
          gains.map(([id, value]) => (
            <span className="gain" key={id}>
              <Avatar id={id} size={18} />
              {CHARACTERS[id].firstName} +{value}
            </span>
          ))
        ) : (
          <span className="gain">Already at the top.</span>
        )}
      </div>
    </div>
  );
}

function TypingRow({ channel }: { channel: ChannelId }) {
  if (channel === 'team' || channel === 'teams') {
    return (
      <div className="msg msg-char typing-row">
        <div className="typing-bubble">
          <span className="sr-only">The team is gathering</span>
          <i />
          <i />
          <i />
        </div>
      </div>
    );
  }
  const person = CHARACTERS[channel];
  return (
    <div className="msg msg-char typing-row">
      <Avatar id={channel} size={32} className="msg-avatar" />
      <div className="typing-bubble" aria-label={`${person.firstName} is typing`}>
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

export function Chat({ state, typing, suggestions, onSend, onOpenSidebar, onOpenPulse, onOpenOffice, onCallStandup }: ChatProps) {
  const channel = state.activeChannel;
  const isHuddle = channel === 'team';
  const isTeams = channel === 'teams';
  const isGroup = isHuddle || isTeams;
  const person = isGroup ? null : CHARACTERS[channel];
  const messages = state.chats[channel];
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft('');
  }, [channel]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [channel, messages.length, typing]);

  function submit(text: string) {
    if (isHuddle || typing) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(channel, trimmed);
    setDraft('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(draft);
  }

  function handleDraftChange(value: string, el: HTMLTextAreaElement) {
    setDraft(value);
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit(draft);
    }
  }

  const groups = groupMessages(messages);

  return (
    <main className="chat">
      <header className="chat-head">
        <button type="button" className="icon-btn menu-btn" onClick={onOpenSidebar} aria-label="Open channels">
          <Menu size={20} />
        </button>

        {isGroup ? (
          <div className="chat-id">
            <div className="avatar-stack" aria-hidden="true">
              {CHARACTER_ORDER.slice(0, 6).map((id) => (
                <Avatar key={id} id={id} size={34} />
              ))}
            </div>
            <div className="chat-id-text">
              <div className="chat-title-line">
                <h2>{isHuddle ? 'The Huddle' : 'Teams Chat'}</h2>
                <span className="chat-role">
                  {isHuddle ? `All ${CHARACTER_ORDER.length} in one room` : 'All day, all in'}
                </span>
              </div>
              <div className="chat-presence">
                <span className="presence-dot is-live" />
                <span>
                  {isHuddle ? 'Stand-ups raise everyone’s awareness' : 'Links, gossip and chaos all day'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="chat-id">
            <Avatar id={person!.id} size={48} />
            <div className="chat-id-text">
              <div className="chat-title-line">
                <h2>{person!.name}</h2>
                <span className="chat-role">{person!.role}</span>
              </div>
              <div className="chat-presence">
                <span className="presence-dot" />
                <span>{getFocusLabel(state, person!.id)}</span>
                <span className="presence-sep" aria-hidden="true">
                  ·
                </span>
                <span className="presence-aware" title="Awareness grows when teammates talk to each other.">
                  <Brain size={12} />
                  {state.team[person!.id].awareness}% aware
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="chat-actions">
          <button
            type="button"
            className="office-back"
            onClick={onOpenOffice}
            aria-label="Back to the office floor"
            title="Back to the office floor"
          >
            <Building2 size={15} />
            <span>Office</span>
          </button>
          <button type="button" className="pulse-toggle" onClick={onOpenPulse} aria-label="Open Office pulse">
            <Brain size={15} />
            <span>Office pulse</span>
          </button>
        </div>
      </header>

      <div className="chat-scroll" ref={scrollRef} aria-live="polite" aria-label="Conversation">
        <div className="day-chip">Today · Quarter close</div>

        {groups.map((group) =>
          group.kind === 'exchange' ? (
            <ExchangeCard key={`x-${group.messages[0].meta?.exchangeId ?? group.messages[0].id}`} messages={group.messages} />
          ) : group.message.kind === 'system' ? (
            <SystemNote key={group.message.id} text={group.message.text} />
          ) : group.message.sender === 'user' ? (
            <UserMessage key={group.message.id} message={group.message} />
          ) : (
            <CharacterMessage key={group.message.id} message={group.message} />
          ),
        )}

        {isHuddle && state.standupCount === 0 && (
          <div className="huddle-empty">
            <div className="huddle-empty-icon" aria-hidden="true">
              <Coffee size={26} />
            </div>
            <h3>Nobody has stood up yet.</h3>
            <p>
              Call the first stand-up. Everyone shares an update, Rosemary sums it up, and the whole team pools what
              they know. Team awareness goes up, and the updates get sharper.
            </p>
          </div>
        )}

        {typing === channel && <TypingRow channel={channel} />}
      </div>

      {isHuddle ? (
        <footer className="huddle-bar">
          <div className="huddle-copy">
            <strong>Two-minute stand-up</strong>
            <span>Everyone shares an update and pools what they know.</span>
          </div>
          <button type="button" className="standup-btn" onClick={onCallStandup} disabled={!!typing}>
            <Coffee size={17} />
            {typing === 'team' ? 'Gathering the team…' : 'Call a stand-up'}
          </button>
        </footer>
      ) : (
        <footer className="composer-wrap">
          {suggestions.length > 0 && (
            <div className="suggestions" aria-label="Suggested messages">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.text}
                  type="button"
                  className="chip"
                  onClick={() => submit(suggestion.text)}
                  disabled={!!typing}
                >
                  <Sparkles size={12} />
                  <span>{suggestion.label}</span>
                </button>
              ))}
            </div>
          )}
          <form className="composer" onSubmit={handleFormSubmit}>
            <textarea
              ref={inputRef}
              className="composer-input"
              value={draft}
              onChange={(event) => handleDraftChange(event.target.value, event.currentTarget)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={isTeams ? 'Message the Teams chat…' : (PLACEHOLDERS[person!.id] ?? `Message ${person!.firstName}…`)}
              aria-label={isTeams ? 'Message the Teams chat' : `Message ${person!.firstName}`}
              title="Enter to send · Shift+Enter for a new line"
              autoComplete="off"
            />
            <button type="submit" className="send-btn" disabled={!!typing || !draft.trim()} aria-label="Send message">
              <Send size={16} />
              <span>Send</span>
            </button>
          </form>
        </footer>
      )}
    </main>
  );
}

