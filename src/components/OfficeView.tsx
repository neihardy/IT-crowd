import { Brain, Coffee, Menu, MessagesSquare, MousePointer2, Ticket } from 'lucide-react';
import { DeskStation } from './DeskStation';
import { OfficeActivity } from './OfficeActivity';
import { OfficeRoom } from './OfficeRoom';
import { SiteManager } from './SiteManager';
import { getActiveTask, getLastDoneTask, getMetrics, taskPercent } from '../game/core';
import { CHARACTERS } from '../game/data';
import type { ChannelId, CharacterId, GameState } from '../game/types';

interface OfficeViewProps {
  state: GameState;
  typing: ChannelId | null;
  onOpenDesk: (id: CharacterId) => void;
  onOpenSidebar: () => void;
  onOpenHuddle: () => void;
  onOpenTeams: () => void;
}

type DeskId = 'maya' | 'jonah' | 'rosemary' | 'klaus';

const DESK_ORDER: DeskId[] = ['rosemary', 'klaus', 'maya', 'jonah'];

/** Where each desk sits on the 1200 x 760 room scene. */
const DESK_LAYOUT: Record<DeskId, { left: string; top: string; width: string; zIndex: number }> = {
  rosemary: { left: '36%', top: '41%', width: '24%', zIndex: 2 },
  klaus: { left: '61%', top: '39.5%', width: '24%', zIndex: 3 },
  maya: { left: '2.5%', top: '56%', width: '32.5%', zIndex: 4 },
  jonah: { left: '65.5%', top: '55.5%', width: '33%', zIndex: 5 },
};

const DESK_IDLE_LABEL: Record<DeskId, string> = {
  maya: 'Holding the help desk',
  jonah: 'Tinkering with a script',
  rosemary: 'Keeping the quarter on track',
  klaus: 'Auditing the stationery',
};

function deskStatus(state: GameState, id: DeskId): string {
  const active = getActiveTask(state, id);
  if (active) return `On ${active.shortTitle} · ${taskPercent(active)}%`;
  const done = getLastDoneTask(state, id);
  if (done) return `Free · closed ${done.shortTitle}`;
  return DESK_IDLE_LABEL[id];
}

export function OfficeView({ state, onOpenDesk, onOpenSidebar, onOpenHuddle, onOpenTeams }: OfficeViewProps) {
  const metrics = getMetrics(state);

  return (
    <section className="office-view" aria-label="Office floor">
      <header className="office-head">
        <button type="button" className="icon-btn menu-btn" onClick={onOpenSidebar} aria-label="Open channels">
          <Menu size={20} />
        </button>
        <div className="office-title">
          <p className="office-eyebrow">IT Department · Quarter close</p>
          <h2>The office floor</h2>
        </div>
        <div className="office-meta">
          <span className="office-stat" title={`${metrics.tasksDone} of ${metrics.tasksTotal} tickets closed`}>
            <Ticket size={14} />
            <b>
              {metrics.tasksDone}/{metrics.tasksTotal}
            </b>
            <span>tickets</span>
          </span>
          <span className="office-stat" title="Average team awareness">
            <Brain size={14} />
            <b>{metrics.awarenessAvg}%</b>
            <span>aware</span>
          </span>
          <button type="button" className="office-huddle-btn" onClick={onOpenHuddle}>
            <Coffee size={15} />
            <span>Open Huddle</span>
          </button>
          <button
            type="button"
            className="office-huddle-btn office-teams-btn"
            onClick={onOpenTeams}
            aria-label="Open Teams Chat"
            title="Open Teams Chat"
          >
            <MessagesSquare size={15} />
            <span>Teams Chat</span>
          </button>
        </div>
      </header>

      <div className="office-body">
        <div className="office-stage">
          <div className={`office-room ${state.incident ? 'has-electrical' : ''}`}>
            <OfficeRoom />
            <OfficeActivity game={state.game} incident={state.incident} />
            <SiteManager />
          </div>
          <div className="desk-layer">
            {DESK_ORDER.filter((id) => CHARACTERS[id]).map((id) => (
              <DeskStation
                key={id}
                id={id}
                status={deskStatus(state, id)}
                unread={state.unread[id]}
                style={DESK_LAYOUT[id]}
                onOpen={onOpenDesk}
              />
            ))}
          </div>
          <p className="office-hint">
            <MousePointer2 size={14} />
            <span>Pick a desk to open a direct line.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
