import type { CSSProperties } from 'react';
import { DoorOpen, Droplets, Gamepad2, Package, UserRound, Zap } from 'lucide-react';
import { Avatar } from './Avatar';
import { OfficeIssueArt } from './OfficeIssueArt';
import { ISSUE_META } from '../game/events';
import type { IssueKind, OfficeGame, OfficeIssue } from '../game/types';

interface OfficeActivityProps {
  game: OfficeGame | null;
  incident: OfficeIssue | null;
}

const LANES = [26, 38, 50, 31, 44, 58];
const DURS = [4.2, 5.1, 4.6, 5.6, 3.9, 4.9];

const ISSUE_ICONS: Record<IssueKind, typeof Zap> = {
  electrical: Zap,
  leak: Droplets,
  door: DoorOpen,
  delivery: Package,
  visitor: UserRound,
};

/** Team games (avatars running around) and office issues in the room. */
export function OfficeActivity({ game, incident }: OfficeActivityProps) {
  const IssueIcon = incident ? ISSUE_ICONS[incident.kind] : null;
  const meta = incident ? ISSUE_META[incident.kind] : null;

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

      {incident && meta && IssueIcon && (
        <>
          <OfficeIssueArt kind={incident.kind} />
          <div className="electrical-fx" aria-hidden="true" />
          <div className="electrical-alert" role="status">
            <span className="electrical-alert-icon" aria-hidden="true">
              <IssueIcon size={15} />
            </span>
            <span className="electrical-alert-text">
              <b>
                {meta.label}: {incident.title}
              </b>
              <span>Type “{meta.hint}” in any chat.</span>
            </span>
          </div>
        </>
      )}
    </>
  );
}
