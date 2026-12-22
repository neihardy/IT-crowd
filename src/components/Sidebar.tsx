import { useEffect, useRef, useState } from 'react';
import { Building2, Coffee, MessagesSquare, RotateCcw, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { CHARACTERS, CHARACTER_ORDER } from '../game/data';
import { CHANNEL_META, getMetrics } from '../game/core';
import type { ChannelId, GameState } from '../game/types';

interface SidebarProps {
  state: GameState;
  open: boolean;
  officeActive: boolean;
  onClose: () => void;
  onOpenOffice: () => void;
  onOpenChannel: (channel: ChannelId) => void;
  onReset: () => void;
}

export function Sidebar({ state, open, officeActive, onClose, onOpenOffice, onOpenChannel, onReset }: SidebarProps) {
  const [confirming, setConfirming] = useState(false);
  const resetTimer = useRef<number | null>(null);
  const metrics = getMetrics(state);

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  function handleResetClick() {
    if (confirming) {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      setConfirming(false);
      onReset();
      return;
    }
    setConfirming(true);
    resetTimer.current = window.setTimeout(() => setConfirming(false), 3200);
  }

  const teamActive = !officeActive && state.activeChannel === 'team';
  const teamsActive = !officeActive && state.activeChannel === 'teams';

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Office channels">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="brand-text">
          <p className="brand-name">Floor 3</p>
          <p className="brand-sub">IT Department · Quarter close</p>
        </div>
        <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close channels">
          <X size={18} />
        </button>
      </div>

      <nav className="channel-nav" aria-label="Chats">
        <p className="nav-label">The room</p>
        <button
          type="button"
          className={`channel channel-office ${officeActive ? 'is-active' : ''}`}
          onClick={onOpenOffice}
          aria-current={officeActive ? 'page' : undefined}
        >
          <span className="office-mark" aria-hidden="true">
            <Building2 size={19} />
          </span>
          <span className="channel-text">
            <span className="channel-name">Office floor</span>
            <span className="channel-sub">Four desks</span>
          </span>
          <span className="channel-meta">{officeActive ? 'Here' : '4 desks'}</span>
        </button>
        <button
          type="button"
          className={`channel channel-team ${teamActive ? 'is-active' : ''}`}
          onClick={() => onOpenChannel('team')}
          aria-current={teamActive ? 'page' : undefined}
        >
          <span className="team-mark" aria-hidden="true">
            <Coffee size={19} />
          </span>
          <span className="channel-text">
            <span className="channel-name">{CHANNEL_META.team.name}</span>
            <span className="channel-sub">Team stand-ups</span>
          </span>
          {state.unread.team > 0 ? (
            <span className="unread">{state.unread.team}</span>
          ) : (
            <span className="channel-meta">{CHARACTER_ORDER.length} in</span>
          )}
        </button>

        <button
          type="button"
          className={`channel channel-teams ${teamsActive ? 'is-active' : ''}`}
          onClick={() => onOpenChannel('teams')}
          aria-current={teamsActive ? 'page' : undefined}
        >
          <span className="team-mark teams-mark" aria-hidden="true">
            <MessagesSquare size={19} />
          </span>
          <span className="channel-text">
            <span className="channel-name">{CHANNEL_META.teams.name}</span>
            <span className="channel-sub">{CHANNEL_META.teams.sub}</span>
          </span>
          {state.unread.teams > 0 ? (
            <span className="unread">{state.unread.teams}</span>
          ) : (
            <span className="channel-meta">{CHARACTER_ORDER.length} in</span>
          )}
        </button>

        <p className="nav-label nav-label-lines">Direct lines</p>
        {CHARACTER_ORDER.map((id) => {
          const person = CHARACTERS[id];
          const active = !officeActive && state.activeChannel === id;
          const unread = state.unread[id];
          return (
            <button
              key={id}
              type="button"
              className={`channel ${active ? 'is-active' : ''}`}
              onClick={() => onOpenChannel(id)}
              aria-current={active ? 'page' : undefined}
            >
              <Avatar id={id} size={42} />
              <span className="channel-text">
                <span className="channel-name">{person.name}</span>
                <span className="channel-sub">{person.role}</span>
              </span>
              {unread > 0 ? (
                <span className="unread">{unread}</span>
              ) : (
                <span className="channel-meta" title={`${person.firstName}'s awareness: ${state.team[id].awareness}%`}>
                  {state.team[id].awareness}%
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-foot">
        <div className="quarter-mini">
          <div className="mini-row">
            <span>Tickets closed</span>
            <b>
              {metrics.tasksDone}/{metrics.tasksTotal}
            </b>
          </div>
          <div className="mini-bar">
            <span style={{ width: `${(metrics.tasksDone / metrics.tasksTotal) * 100}%` }} />
          </div>
          <div className="mini-row">
            <span>Team awareness</span>
            <b>{metrics.awarenessAvg}%</b>
          </div>
          <div className="mini-bar is-warm">
            <span style={{ width: `${metrics.awarenessAvg}%` }} />
          </div>
        </div>

        <div className="you-row">
          <span className="you-avatar" aria-hidden="true">
            <i />
            <i />
          </span>
          <span className="you-text">
            <span className="you-name">You</span>
            <span className="you-sub">New pair of hands</span>
          </span>
          <button
            type="button"
            className={`reset-btn ${confirming ? 'is-confirming' : ''}`}
            onClick={handleResetClick}
            aria-label={confirming ? 'Confirm restart quarter' : 'Restart quarter'}
            title="Restart the quarter"
          >
            <RotateCcw size={13} />
            <span>{confirming ? 'Sure?' : 'Reset'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
