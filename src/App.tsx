import { useEffect, useRef, useState } from 'react';
import { Chat } from './components/Chat';
import { OfficeView } from './components/OfficeView';
import { PulsePanel } from './components/PulsePanel';
import { Sidebar } from './components/Sidebar';
import { WinModal } from './components/WinModal';
import { ackWin, newState, openChannel, postUserMessage, syncRoster } from './game/core';
import { callStandup, getSuggestions, respondToMessage } from './game/engine';
import { tickOffice } from './game/events';
import { CHARACTERS } from './game/data';
import { applyLlmReplies, isLlmReady, requestLlmReplies } from './game/llm';
import { loadState, saveState } from './game/storage';
import type { ChannelId, GameState } from './game/types';

type View = 'office' | 'chat';

export default function App() {
  const [state, setState] = useState<GameState>(() => syncRoster(loadState()));
  const [view, setView] = useState<View>('office');
  const [typing, setTyping] = useState<ChannelId | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pulseOpen, setPulseOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const typingRef = useRef<ChannelId | null>(null);
  const stateRef = useRef(state);

  useEffect(() => {
    typingRef.current = typing;
  }, [typing]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Random office life: Teams chatter, games, electrical problems and bad ticket closes.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (typingRef.current) return;
      setState((prev) => tickOffice(prev));
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  // Save only settled states, so a reload mid-reply never leaves a message hanging.
  useEffect(() => {
    if (!typing) saveState(state);
  }, [state, typing]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1181px)');
    const closeDrawers = () => {
      if (media.matches) {
        setSidebarOpen(false);
        setPulseOpen(false);
      }
    };
    media.addEventListener('change', closeDrawers);
    return () => media.removeEventListener('change', closeDrawers);
  }, []);

  useEffect(() => {
    if (!sidebarOpen && !pulseOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
        setPulseOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen, pulseOpen]);

  function clearTimer() {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  async function runReply(channel: ChannelId, text: string) {
    if (channel === 'team' || !isLlmReady()) {
      setState((prev) => respondToMessage(prev, channel, text));
      setTyping(null);
      return;
    }

    const prev = stateRef.current;
    const local = respondToMessage(prev, channel, text);
    const beforeIds = new Set(prev.chats[channel].map((message) => message.id));
    const added = local.chats[channel].filter((message) => !beforeIds.has(message.id));
    // Stand-ups, exchanges and system notes stay local; only chat replies go to the LLM.
    const blocked = added.some((message) => message.kind === 'exchange' || message.kind === 'system' || message.kind === 'standup');
    const chatAdded = added.filter(
      (message) => message.kind === 'chat' && message.sender !== 'user' && message.sender !== 'system',
    );
    if (blocked || chatAdded.length === 0) {
      setState(local);
      setTyping(null);
      return;
    }

    const addedIds = added.map((message) => message.id);
    const addedSet = new Set(addedIds);
    const transcript = local.chats[channel]
      .filter((message) => !addedSet.has(message.id) && message.kind !== 'exchange')
      .slice(-24)
      .map((message) => ({
        speaker:
          message.sender === 'user'
            ? 'You'
            : message.sender === 'system'
              ? 'System'
              : CHARACTERS[message.sender]?.name ?? String(message.sender),
        text: message.text.slice(0, 800),
      }));
    const note = chatAdded
      .map((message) => `${CHARACTERS[message.sender]?.name ?? message.sender}: ${message.text}`)
      .join('\n')
      .slice(0, 1500);
    const lastSpeaker = chatAdded[chatAdded.length - 1]?.sender;
    const lead = channel === 'teams' ? lastSpeaker ?? 'maya' : channel;

    // Apply game effects now, but hold the local chat text: the LLM writes it instead.
    setState(applyLlmReplies(local, channel, addedIds, []));
    const replies = await requestLlmReplies({ channel, lead, transcript, note });
    setTyping(null);
    if (replies) {
      setState((current) => applyLlmReplies(current, channel, [], replies));
    } else {
      // LLM failed: fall back to the local replies.
      setState((current) =>
        applyLlmReplies(
          current,
          channel,
          [],
          chatAdded.map((message) => ({ characterId: String(message.sender), text: message.text })),
        ),
      );
    }
  }

  function send(channel: ChannelId, text: string) {
    if (typing) return;
    setSidebarOpen(false);
    setPulseOpen(false);
    setState((prev) => postUserMessage(prev, channel, text));
    setTyping(channel);
    const delay = channel === 'team' || channel === 'teams' ? 850 : Math.min(1150, 620 + text.length * 5);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      void runReply(channel, text);
    }, delay);
  }

  function handleOpenOffice() {
    setView('office');
    setSidebarOpen(false);
    setPulseOpen(false);
  }

  function handleOpenChannel(channel: ChannelId) {
    setView('chat');
    setSidebarOpen(false);
    setPulseOpen(false);
    setState((prev) => openChannel(prev, channel));
  }

  function handleStandup() {
    if (typing) return;
    setTyping('team');
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setState((prev) => callStandup(prev));
      setTyping(null);
    }, 850);
  }

  function handleReset() {
    clearTimer();
    setTyping(null);
    setSidebarOpen(false);
    setPulseOpen(false);
    setState(newState());
    setView('office');
  }

  function handleContinue() {
    setState((prev) => ackWin(prev));
  }

  const suggestions = getSuggestions(state, state.activeChannel);
  const scrimVisible = sidebarOpen || pulseOpen;

  return (
    <div className="app">
      <div className="shell">
        <Sidebar
          state={state}
          open={sidebarOpen}
          officeActive={view === 'office'}
          onClose={() => setSidebarOpen(false)}
          onOpenOffice={handleOpenOffice}
          onOpenChannel={handleOpenChannel}
          onReset={handleReset}
        />

        {view === 'office' ? (
          <OfficeView
            state={state}
            typing={typing}
            onOpenDesk={handleOpenChannel}
            onOpenSidebar={() => {
              setPulseOpen(false);
              setSidebarOpen(true);
            }}
            onOpenHuddle={() => handleOpenChannel('team')}
            onOpenTeams={() => handleOpenChannel('teams')}
          />
        ) : (
          <>
            <Chat
              state={state}
              typing={typing}
              suggestions={suggestions}
              onSend={send}
              onOpenSidebar={() => {
                setPulseOpen(false);
                setSidebarOpen(true);
              }}
              onOpenPulse={() => {
                setSidebarOpen(false);
                setPulseOpen(true);
              }}
              onOpenOffice={handleOpenOffice}
              onCallStandup={handleStandup}
            />

            <PulsePanel state={state} open={pulseOpen} onClose={() => setPulseOpen(false)} />
          </>
        )}

        {scrimVisible && (
          <button
            type="button"
            className="scrim"
            aria-label="Close panel"
            onClick={() => {
              setSidebarOpen(false);
              setPulseOpen(false);
            }}
          />
        )}

        <WinModal open={state.justWon} state={state} onContinue={handleContinue} onReset={handleReset} />
      </div>
    </div>
  );
}
