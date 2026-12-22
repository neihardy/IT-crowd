import {
  AlertTriangle,
  Check,
  FileSpreadsheet,
  KeyRound,
  Laptop,
  Printer,
  Target,
  Trophy,
  Wifi,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { AWARENESS_GOAL, CHARACTERS, CHARACTER_ORDER } from '../game/data';
import { getMetrics, isTaskDone, taskPercent } from '../game/core';
import type { GameState, Metrics } from '../game/types';

interface PulsePanelProps {
  state: GameState;
  open: boolean;
  onClose: () => void;
}

const TASK_ICONS: Record<string, typeof Printer> = {
  'it-104': Printer,
  'it-107': Laptop,
  'it-112': Wifi,
  'it-118': FileSpreadsheet,
  'it-121': KeyRound,
};

function goalNote(metrics: Metrics): string {
  if (metrics.goalsMet) return 'Goal met. Floor 3 is running like clockwork.';
  if (metrics.tasksDone === metrics.tasksTotal) {
    return `Board’s clear. Now get the team talking: they’re at ${metrics.awarenessAvg}% of the ${AWARENESS_GOAL}% goal.`;
  }
  if (metrics.awarenessAvg >= AWARENESS_GOAL) {
    const left = metrics.tasksTotal - metrics.tasksDone;
    return `Team’s tuned in. Close the last ${left} ticket${left === 1 ? '' : 's'} to save the quarter.`;
  }
  return 'Ask for updates, then get teammates talking. Awareness grows with every sync and stand-up.';
}

export function PulsePanel({ state, open, onClose }: PulsePanelProps) {
  const metrics = getMetrics(state);
  const ticketPct = Math.round((metrics.tasksDone / metrics.tasksTotal) * 100);
  const goalPct = Math.min(100, Math.round((metrics.awarenessAvg / AWARENESS_GOAL) * 100));

  return (
    <aside className={`pulse ${open ? 'is-open' : ''}`} aria-label="Office pulse">
      <div className="pulse-head">
        <div>
          <p className="pulse-kicker">
            <span className="live-dot" />
            Live
          </p>
          <h2>Office pulse</h2>
        </div>
        <button type="button" className="icon-btn pulse-close" onClick={onClose} aria-label="Close Office pulse">
          <X size={18} />
        </button>
      </div>

      <div className="pulse-scroll">
        <section className={`goal-card ${metrics.goalsMet ? 'is-met' : ''}`} aria-label="Quarter goal">
          <div className="goal-top">
            <span className="goal-label">
              <Target size={15} />
              Quarter goal
            </span>
            <span className="goal-state">
              {metrics.goalsMet ? (
                <>
                  <Trophy size={13} />
                  Saved
                </>
              ) : (
                'In progress'
              )}
            </span>
          </div>
          <h3>
            Clear the board.
            <br />
            Get them talking.
          </h3>
          <p className="goal-copy">Close all five tickets and lift team awareness to {AWARENESS_GOAL}%.</p>

          <div className="goal-metrics">
            <div className="goal-metric">
              <div className="goal-row">
                <span>Tickets cleared</span>
                <b>
                  {metrics.tasksDone}/{metrics.tasksTotal}
                </b>
              </div>
              <div className="goal-bar">
                <span style={{ width: `${ticketPct}%` }} />
              </div>
            </div>
            <div className="goal-metric">
              <div className="goal-row">
                <span>Team awareness</span>
                <b>
                  {metrics.awarenessAvg}% <em>/ {AWARENESS_GOAL}%</em>
                </b>
              </div>
              <div className="goal-bar is-warm">
                <span style={{ width: `${goalPct}%` }} />
              </div>
            </div>
          </div>

          <p className="goal-note">{goalNote(metrics)}</p>
        </section>

        <section className="pulse-section" aria-label="Ticket board">
          <div className="section-head">
            <h3>Ticket board</h3>
            <span>
              {metrics.tasksDone} of {metrics.tasksTotal} closed
            </span>
          </div>

          <div className="ticket-list">
            {state.tasks.map((task) => {
              const Icon = TASK_ICONS[task.id] ?? Printer;
              const percent = taskPercent(task);
              const assignee = task.assignee ? CHARACTERS[task.assignee] : null;
              const wrong = !!task.wrongInfo;
              const statusLabel = wrong
                ? 'Wrong info · re-check'
                : task.status === 'in_progress'
                  ? `${percent}% · In progress`
                  : isTaskDone(task)
                    ? 'Closed'
                    : 'Not started';
              return (
                <article
                  key={task.id}
                  className={`ticket ticket-${task.status} ticket-${task.skill} ${wrong ? 'ticket-wrong' : ''}`}
                  title={`${task.code} — ${task.description}`}
                >
                  <div className="ticket-head">
                    <span className="ticket-icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <div className="ticket-heading">
                      <p className="ticket-title">{task.title}</p>
                      <div className="ticket-meta">
                        <span className="ticket-code">{task.code}</span>
                        <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                      </div>
                    </div>
                    {wrong ? (
                      <span className="ticket-check ticket-warn" aria-label="Closed with the wrong information">
                        <AlertTriangle size={13} />
                      </span>
                    ) : (
                      task.status === 'done' && (
                        <span className="ticket-check" aria-label="Closed">
                          <Check size={13} />
                        </span>
                      )
                    )}
                  </div>
                  <div className="ticket-progress" aria-hidden="true">
                    <span style={{ width: `${percent}%` }} />
                  </div>
                  <div className="ticket-foot">
                    <span className="ticket-who">
                      {assignee ? (
                        <>
                          <Avatar id={assignee.id} size={17} />
                          {assignee.firstName}
                        </>
                      ) : (
                        'Unassigned'
                      )}
                    </span>
                    <span className={`ticket-status status-${wrong ? 'wrong' : task.status}`}>{statusLabel}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="pulse-section" aria-label="Team awareness">
          <div className="section-head">
            <h3>Team awareness</h3>
            <span>avg {metrics.awarenessAvg}%</span>
          </div>
          <p className="section-note">Grows every time teammates sync or stand up.</p>
          <div className="aware-list">
            {CHARACTER_ORDER.map((id) => {
              const person = CHARACTERS[id];
              const cs = state.team[id];
              const tip = `${person.firstName} knows ${cs.knownTasks.length} of ${state.tasks.length} ticket facts and has synced with ${cs.knownTeammates.length} of ${CHARACTER_ORDER.length - 1} teammates.`;
              return (
                <div className="aware-row" key={id} title={tip}>
                  <Avatar id={id} size={30} />
                  <div className="aware-main">
                    <div className="aware-top">
                      <span className="aware-name">
                        {person.firstName} <em>{person.role}</em>
                      </span>
                      <b>{cs.awareness}%</b>
                    </div>
                    <div className="aware-bar">
                      <span style={{ width: `${cs.awareness}%`, backgroundColor: person.color }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
