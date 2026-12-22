import type { CSSProperties } from 'react';
import { Trophy } from 'lucide-react';
import { Avatar } from './Avatar';
import { AWARENESS_GOAL, CHARACTER_ORDER } from '../game/data';
import { getMetrics } from '../game/core';
import type { GameState } from '../game/types';

interface WinModalProps {
  open: boolean;
  state: GameState;
  onContinue: () => void;
  onReset: () => void;
}

const CONFETTI_COLORS = ['#f2c14e', '#e8632c', '#2c8c83', '#7a5aa6', '#f8d9a8', '#c84b3a'];

export function WinModal({ open, state, onContinue, onReset }: WinModalProps) {
  if (!open) return null;
  const metrics = getMetrics(state);
  const syncs = Object.values(state.pairCounts).reduce((sum, count) => sum + count, 0);

  return (
    <div className="win-layer" role="dialog" aria-modal="true" aria-labelledby="win-title">
      <div className="win-card">
        <div className="win-confetti" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => (
            <i
              key={index}
              style={
                {
                  '--left': `${(index * 37 + 7) % 100}%`,
                  '--delay': `${(index % 6) * 0.22}s`,
                  '--color': CONFETTI_COLORS[index % CONFETTI_COLORS.length],
                  '--rot': `${((index * 47) % 90) - 45}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <p className="win-kicker">
          <Trophy size={14} />
          Quarter saved
        </p>

        <div className="win-avatars" aria-hidden="true">
          {CHARACTER_ORDER.map((id) => (
            <Avatar key={id} id={id} size={46} />
          ))}
        </div>

        <h2 id="win-title">
          The board is clear.
          <br />
          The team is talking.
        </h2>
        <p className="win-copy">
          All {metrics.tasksTotal} tickets are closed and team awareness is {metrics.awarenessAvg}% — above the{' '}
          {AWARENESS_GOAL}% goal. Floor 3 is running like clockwork. Klaus has already alphabetised the celebration.
        </p>

        <div className="win-stats">
          <div>
            <b>
              {metrics.tasksDone}/{metrics.tasksTotal}
            </b>
            <span>Tickets closed</span>
          </div>
          <div>
            <b>{metrics.awarenessAvg}%</b>
            <span>Team awareness</span>
          </div>
          <div>
            <b>{syncs}</b>
            <span>Desk-side syncs</span>
          </div>
          <div>
            <b>{state.standupCount}</b>
            <span>Stand-ups</span>
          </div>
        </div>

        <div className="win-actions">
          <button type="button" className="win-primary" onClick={onContinue}>
            Keep the office running
          </button>
          <button type="button" className="win-ghost" onClick={onReset}>
            Start a new quarter
          </button>
        </div>
      </div>
    </div>
  );
}
