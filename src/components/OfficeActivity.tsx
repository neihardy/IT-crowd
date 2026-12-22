import type { CSSProperties } from 'react';
import { Gamepad2, Zap } from 'lucide-react';
import { Avatar } from './Avatar';
import type { ElectricalIssue, OfficeGame } from '../game/types';

interface OfficeActivityProps {
  game: OfficeGame | null;
  incident: ElectricalIssue | null;
}

const LANES = [26, 38, 50, 31, 44, 58];
const DURS = [4.2, 5.1, 4.6, 5.6, 3.9, 4.9];

/** Team games (avatars running around) and electrical glitches in the office room. */
export function OfficeActivity({ game, incident }: OfficeActivityProps) {
  return (
    <>
      {game && (
        <div className="office-game">
          <div className="office-game-chip" role="status">
            <Gamepad2 size={13} />
            <span>Game on: {game.title}</span>
          </div>
          <div className="office-runners" aria-hidden="true">
            {game.players.map((id, index) => (
              <span
                key={id}
                className="office-runner"
                style={
                  {
                    '--lane': `${LANES[index % LANES.length]}%`,
                    '--dur': `${DURS[index % DURS.length]}s`,
                    animationDelay: `-${index * 0.9}s`,
                  } as CSSProperties
                }
              >
                <Avatar id={id} size={38} />
              </span>
            ))}
          </div>
        </div>
      )}

      {incident && (
        <>
          <div className="electrical-fx" aria-hidden="true" />
          <div className="electrical-alert" role="status">
            <span className="electrical-alert-icon" aria-hidden="true">
              <Zap size={15} />
            </span>
            <span className="electrical-alert-text">
              <b>Electrical problem: {incident.title}</b>
              <span>Type “fix the electrics” in any chat.</span>
            </span>
          </div>
        </>
      )}
    </>
  );
}
