import { useEffect, useRef, useState } from 'react';
import { Chat } from './components/Chat';
import { OfficeView } from './components/OfficeView';
import { PulsePanel } from './components/PulsePanel';
import { Sidebar } from './components/Sidebar';
import { WinModal } from './components/WinModal';
import { ackWin, newState, openChannel, postUserMessage } from './game/core';
import { callStandup, getSuggestions, respondToMessage } from './game/engine';
import { tickOffice } from './game/events';
import { loadState, saveState } from './game/storage';
import type { ChannelId, GameState } from './game/types';

type View = 'office' | 'chat';

export default function App() {
  const [state, setState] = useState<GameState>(() => loadState());
  const [view, setView] = useState<View>('office');
  const [typing, setTyping] = useState<ChannelId | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pulseOpen, setPulseOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const typingRef = useRef<ChannelId | null>(null);

  useEffect(() => {
    typingRef.current = typing;
  }, [typing]);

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

  function send(channel: ChannelId, text: string) {
    if (typing) return;
    setSidebarOpen(false);
    setPulseOpen(false);
    setState((prev) => postUserMessage(prev, channel, text));
    setTyping(channel);
    const delay = channel === 'team' || channel === 'teams' ? 850 : Math.min(1150, 620 + text.length * 5);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setState((prev) => respondToMessage(prev, channel, text));
      setTyping(null);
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
