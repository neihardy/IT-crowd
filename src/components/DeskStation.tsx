import type { CSSProperties } from 'react';
import { Avatar } from './Avatar';
import { CHARACTERS } from '../game/data';
import type { CharacterId } from '../game/types';

interface DeskStationProps {
  id: CharacterId;
  status: string;
  unread: number;
  style?: CSSProperties;
  onOpen: (id: CharacterId) => void;
}

const INK = '#1d2a24';

const LEFT_SCREEN: Record<CharacterId, string> = {
  maya: '#22352f',
  rosemary: '#2a2638',
  klaus: '#203239',
  jonah: '#1f2b33',
  bruno: '#22303f',
  nadia: '#322838',
};

const RIGHT_SCREEN: Record<CharacterId, string> = {
  maya: '#243832',
  rosemary: '#2d293b',
  klaus: '#22343b',
  jonah: '#202d36',
  bruno: '#243342',
  nadia: '#352b3c',
};

function DeskBack() {
  return (
    <svg className="desk-art desk-art-back" viewBox="0 0 360 240" aria-hidden="true" focusable="false">
      <ellipse cx="180" cy="229" rx="152" ry="11" fill="rgba(18,27,23,.24)" />
      <rect x="107" y="38" width="146" height="150" rx="28" fill="#222b27" stroke="#131c18" strokeWidth="3" />
      <path
        d="M126 66c8-10 18-15 29-18M234 66c-8-10-18-15-29-18"
        fill="none"
        stroke="rgba(255,255,255,.13)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M102 122c-10 3-15 14-13 28M258 122c10 3 15 14 13 28" fill="none" stroke="#131c18" strokeWidth="7" strokeLinecap="round" />
      <path d="M100 124c-7 3-10 11-9 20M260 124c7 3 10 11 9 20" fill="none" stroke="#2c3631" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function ScreenGraphic({ id, side, x, y }: { id: CharacterId; side: 'left' | 'right'; x: number; y: number }) {
  const w = 68;

  if (id === 'maya') {
    if (side === 'left') {
      return (
        <g>
          <rect x={x + 4} y={y + 4} width={w - 8} height="6" rx="1.5" fill="#f2c14e" />
          {[0, 1, 2].map((row) => (
            <g key={row}>
              <rect x={x + 4} y={y + 14 + row * 9} width={w - 8} height="7" rx="1.5" fill="rgba(255,255,255,.09)" />
              <circle cx={x + 9} cy={y + 17.5 + row * 9} r="1.8" fill={row === 0 ? '#8bd4c9' : row === 1 ? '#f2c14e' : '#f19a7a'} />
              <rect x={x + 14} y={y + 16 + row * 9} width={row === 0 ? 28 : 22 - row * 2} height="2.8" rx="1.4" fill="rgba(255,255,255,.55)" />
            </g>
          ))}
        </g>
      );
    }
    return (
      <g>
        <rect x={x + 4} y={y + 4} width="24" height="5" rx="1.5" fill="rgba(255,255,255,.65)" />
        {Array.from({ length: 12 }, (_, index) => (
          <rect
            key={index}
            x={x + 5 + (index % 4) * 11}
            y={y + 15 + Math.floor(index / 4) * 8}
            width="8"
            height="5.5"
            rx="1.2"
            fill={index === 5 ? '#f2c14e' : index === 6 ? '#8bd4c9' : 'rgba(255,255,255,.13)'}
          />
        ))}
      </g>
    );
  }

  if (id === 'rosemary') {
    if (side === 'left') {
      const bars = [13, 22, 17, 28];
      const colors = ['#f2c14e', '#b9a3db', '#8bd4c9', '#b9a3db'];
      return (
        <g>
          <rect x={x + 4} y={y + 4} width="26" height="4.5" rx="1.5" fill="rgba(255,255,255,.6)" />
          {bars.map((height, index) => (
            <rect
              key={index}
              x={x + 7 + index * 14}
              y={y + 37 - height}
              width="8"
              height={height}
              rx="2"
              fill={colors[index]}
            />
          ))}
          <rect x={x + 5} y={y + 37.5} width={w - 10} height="1.5" rx="0.7" fill="rgba(255,255,255,.3)" />
        </g>
      );
    }
    return (
      <g>
        <rect x={x + 4} y={y + 4} width="30" height="5" rx="1.5" fill="rgba(255,255,255,.65)" />
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <circle cx={x + 8} cy={y + 16 + row * 8} r="2" fill={row === 0 ? '#f2c14e' : '#b9a3db'} />
            <rect
              x={x + 13}
              y={y + 14.5 + row * 8}
              width={row === 1 ? 38 : 30 + row * 3}
              height="2.8"
              rx="1.4"
              fill="rgba(255,255,255,.5)"
            />
          </g>
        ))}
      </g>
    );
  }

  if (id === 'klaus') {
    if (side === 'left') {
      return (
        <g>
          <rect x={x + 4} y={y + 4} width={w - 8} height="6" rx="1.5" fill="#8bd4c9" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={x + 4 + col * 15.5}
                y={y + 13 + row * 9}
                width="13.5"
                height="6.5"
                rx="1"
                fill={(row + col) % 2 === 0 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.07)'}
              />
            )),
          )}
        </g>
      );
    }
    return (
      <g>
        <rect x={x + 4} y={y + 4} width="34" height="5" rx="1.5" fill="rgba(255,255,255,.65)" />
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <rect x={x + 5} y={y + 13 + row * 8} width="6.5" height="6.5" rx="1.4" fill={row < 2 ? '#f2c14e' : 'rgba(255,255,255,.14)'} />
            {row < 2 && (
              <path
                d={`M${x + 6.5} ${y + 16.3 + row * 8}l1.4 1.5 2.2-3`}
                fill="none"
                stroke="#1d2a24"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <rect x={x + 15} y={y + 14.8 + row * 8} width={34 - row * 3} height="2.8" rx="1.4" fill="rgba(255,255,255,.5)" />
          </g>
        ))}
      </g>
    );
  }

  // Jonah: code on the left, a terminal on the right.
  if (side === 'left') {
    const offsets = [4, 13, 8, 18, 4];
    const widths = [26, 34, 20, 28, 38];
    const colors = ['#8bd4c9', '#f2c14e', '#f19a7a', '#cfc7e8', '#8bd4c9'];
    return (
      <g>
        {offsets.map((offset, row) => (
          <g key={row}>
            <rect x={x + 3} y={y + 7 + row * 7.5} width="3" height="3" rx="0.8" fill="rgba(255,255,255,.25)" />
            <rect x={x + offset + 3} y={y + 6.5 + row * 7.5} width={widths[row]} height="3.8" rx="1.6" fill={colors[row]} />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      <rect x={x + 4} y={y + 4} width="18" height="4.5" rx="1.5" fill="rgba(255,255,255,.6)" />
      <rect x={x + 4} y={y + 13} width={w - 8} height="12" rx="2" fill="rgba(241,154,122,.2)" />
      <circle cx={x + 9} cy={y + 19} r="2" fill="#f19a7a" />
      <rect x={x + 14} y={y + 17.5} width="32" height="3" rx="1.5" fill="#f19a7a" />
      <rect x={x + 4} y={y + 30} width="42" height="3" rx="1.5" fill="rgba(255,255,255,.45)" />
      <rect x={x + 4} y={y + 37} width="26" height="3" rx="1.5" fill="#8bd4c9" />
    </g>
  );
}

type JonahScreenKind = 'code' | 'terminal' | 'chart' | 'logs';

function JonahScreenContent({ kind }: { kind: JonahScreenKind }) {
  if (kind === 'code') {
    const offsets = [4, 13, 8, 18, 4];
    const widths = [26, 34, 20, 28, 38];
    const colors = ['#8bd4c9', '#f2c14e', '#f19a7a', '#cfc7e8', '#8bd4c9'];
    return (
      <g>
        {offsets.map((offset, row) => (
          <g key={row}>
            <rect x="3" y={7 + row * 7.5} width="3" height="3" rx="0.8" fill="rgba(255,255,255,.25)" />
            <rect x={offset + 3} y={6.5 + row * 7.5} width={widths[row]} height="3.8" rx="1.6" fill={colors[row]} />
          </g>
        ))}
      </g>
    );
  }

  if (kind === 'terminal') {
    return (
      <g>
        <rect x="4" y="4" width="18" height="4.5" rx="1.5" fill="rgba(255,255,255,.6)" />
        <rect x="4" y="13" width="60" height="12" rx="2" fill="rgba(241,154,122,.2)" />
        <circle cx="9" cy="19" r="2" fill="#f19a7a" />
        <rect x="14" y="17.5" width="32" height="3" rx="1.5" fill="#f19a7a" />
        <rect x="4" y="30" width="42" height="3" rx="1.5" fill="rgba(255,255,255,.45)" />
        <rect x="4" y="37" width="26" height="3" rx="1.5" fill="#8bd4c9" />
      </g>
    );
  }

  if (kind === 'chart') {
    const bars = [10, 20, 14, 26, 18];
    const colors = ['#8bd4c9', '#f2c14e', '#cfc7e8', '#f19a7a', '#8bd4c9'];
    return (
      <g>
        <rect x="4" y="4" width="26" height="4.5" rx="1.5" fill="rgba(255,255,255,.6)" />
        <rect x="48" y="5" width="14" height="3" rx="1.5" fill="#f2c14e" />
        {bars.map((height, index) => (
          <rect key={index} x={8 + index * 11} y={38 - height} width="7" height={height} rx="2" fill={colors[index]} />
        ))}
        <rect x="5" y="38.5" width="58" height="1.5" rx="0.7" fill="rgba(255,255,255,.3)" />
      </g>
    );
  }

  return (
    <g>
      <rect x="4" y="4" width="24" height="4.5" rx="1.5" fill="rgba(255,255,255,.6)" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          <circle cx="8" cy={14.5 + row * 7.5} r="2" fill={row === 3 ? '#f19a7a' : row === 0 ? '#8bd4c9' : '#f2c14e'} />
          <rect
            x="13"
            y={13 + row * 7.5}
            width={row === 1 ? 40 : 30 + row * 3}
            height="2.8"
            rx="1.4"
            fill="rgba(255,255,255,.5)"
          />
        </g>
      ))}
    </g>
  );
}

function JonahAlertScreen() {
  return (
    <g>
      <rect width="27" height="29" fill="#202d36" />
      <circle cx="5" cy="5" r="2" fill="#8bd4c9" />
      <rect x="10" y="3.3" width="12" height="3" rx="1.5" fill="rgba(255,255,255,.55)" />
      <rect x="3" y="10.5" width="21" height="4" rx="1.5" fill="#f19a7a" />
      <rect x="3" y="17" width="21" height="4" rx="1.5" fill="#f2c14e" opacity="0.85" />
      <rect x="3" y="23.5" width="14" height="2.6" rx="1.3" fill="rgba(255,255,255,.4)" />
    </g>
  );
}

interface JonahMonitorSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  rotate: number;
  kind?: JonahScreenKind;
  alert?: boolean;
  raised?: boolean;
  baseRx?: number;
}

/** Jonah's five-screen command centre: two stacked pairs and a small alert wing. */
const JONAH_MONITORS: JonahMonitorSpec[] = [
  { x: 42, y: 34, w: 60, h: 42, cx: 72, rotate: -1.6, kind: 'chart', raised: true },
  { x: 20, y: 86, w: 76, h: 48, cx: 58, rotate: -1.2, kind: 'code', baseRx: 18 },
  { x: 246, y: 34, w: 60, h: 42, cx: 276, rotate: 1.5, kind: 'logs', raised: true },
  { x: 236, y: 86, w: 72, h: 48, cx: 272, rotate: 1.1, kind: 'terminal', baseRx: 17 },
  { x: 310, y: 98, w: 34, h: 36, cx: 327, rotate: 2, alert: true, baseRx: 8 },
];

function JonahMonitors() {
  return (
    <>
      {JONAH_MONITORS.map((monitor, index) => {
        const pad = monitor.alert ? 3.5 : 4;
        return (
          <g key={index} transform={`rotate(${monitor.rotate} ${monitor.cx} ${monitor.y + monitor.h / 2 + 8})`}>
            {monitor.raised ? (
              <rect
                x={monitor.cx - 3}
                y={monitor.y + monitor.h - 2}
                width="6"
                height="12"
                rx="2"
                fill="#232b27"
                stroke={INK}
                strokeWidth="1.6"
              />
            ) : (
              <>
                <rect x={monitor.cx - 6} y={monitor.y + monitor.h - 1} width="12" height="14" fill="#232b27" />
                <ellipse
                  cx={monitor.cx}
                  cy={monitor.y + monitor.h + 13}
                  rx={monitor.baseRx ?? 16}
                  ry="3.6"
                  fill="#2a332f"
                  stroke={INK}
                  strokeWidth="1.9"
                />
              </>
            )}
            <rect
              x={monitor.x}
              y={monitor.y}
              width={monitor.w}
              height={monitor.h}
              rx={monitor.alert ? 4 : 5}
              fill="#19221f"
              stroke={INK}
              strokeWidth={monitor.alert ? 2.2 : 2.5}
            />
            <svg
              x={monitor.x + pad}
              y={monitor.y + pad}
              width={monitor.w - pad * 2}
              height={monitor.h - pad * 2}
              viewBox={monitor.alert ? '0 0 27 29' : '0 0 68 44'}
              preserveAspectRatio="none"
            >
              {monitor.alert ? <JonahAlertScreen /> : <JonahScreenContent kind={monitor.kind ?? 'code'} />}
            </svg>
          </g>
        );
      })}
    </>
  );
}

function Monitors({ id }: { id: CharacterId }) {
  if (id === 'jonah') return <JonahMonitors />;

  return (
    <>
      <g transform="rotate(-1.4 82 112)">
        <rect x="44" y="80" width="78" height="54" rx="5" fill="#19221f" stroke={INK} strokeWidth="2.6" />
        <rect x="49" y="85" width="68" height="44" rx="2.5" fill={LEFT_SCREEN[id]} />
        <ScreenGraphic id={id} side="left" x={49} y={85} />
        <rect x="75" y="134" width="14" height="12" fill="#232b27" />
        <ellipse cx="82" cy="147" rx="19" ry="4" fill="#2a332f" stroke={INK} strokeWidth="2" />
      </g>
      <g transform="rotate(1.4 278 112)">
        <rect x="238" y="80" width="78" height="54" rx="5" fill="#19221f" stroke={INK} strokeWidth="2.6" />
        <rect x="243" y="85" width="68" height="44" rx="2.5" fill={RIGHT_SCREEN[id]} />
        <ScreenGraphic id={id} side="right" x={243} y={85} />
        <rect x="271" y="134" width="14" height="12" fill="#232b27" />
        <ellipse cx="278" cy="147" rx="19" ry="4" fill="#2a332f" stroke={INK} strokeWidth="2" />
      </g>
    </>
  );
}

function Keyboard() {
  return (
    <g transform="translate(146 150)">
      <rect width="68" height="13" rx="3.5" fill="#F5F0E7" stroke={INK} strokeWidth="2" />
      <path d="M7 4.5h54M7 8.5h54" stroke="#B5AEA0" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="34" y="9.5" width="20" height="2" rx="1" fill="#B5AEA0" />
    </g>
  );
}

function DeskProps({ id }: { id: CharacterId }) {
  if (id === 'maya') {
    return (
      <g>
        <g transform="rotate(-4 132 143)">
          <rect x="118" y="140" width="27" height="4.5" rx="1.5" fill="#FFFDF8" stroke={INK} strokeWidth="1.6" />
          <rect x="121" y="135.5" width="27" height="4.5" rx="1.5" fill="#FFFDF8" stroke={INK} strokeWidth="1.6" />
        </g>
        <g>
          <path d="M226 129c-2-3 2-3 0-6M232 129c-2-3 2-3 0-6" fill="none" stroke="#B8B1A4" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="222" y="136" width="15" height="15" rx="3.5" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
          <path d="M237 140c6 0 6 8 0 8" fill="none" stroke={INK} strokeWidth="2" />
          <ellipse cx="229.5" cy="137.5" rx="6" ry="2" fill="#8B5E3C" stroke={INK} strokeWidth="1.5" />
        </g>
        <rect x="111" y="150" width="14" height="10" rx="2" fill="#F2C14E" stroke={INK} strokeWidth="1.6" transform="rotate(-5 118 155)" />
      </g>
    );
  }

  if (id === 'rosemary') {
    return (
      <g>
        <rect x="121" y="136" width="25" height="13" rx="1.5" fill="#7A5AA6" stroke={INK} strokeWidth="2" />
        <rect x="124" y="132.5" width="23" height="5" rx="1.5" fill="#F4EBDD" stroke={INK} strokeWidth="1.7" />
        <path d="M230 136v-9" stroke="#3E6B4C" strokeWidth="2.4" strokeLinecap="round" />
        <g fill="#5C9B6B" stroke={INK} strokeWidth="1.7">
          <ellipse cx="223" cy="130" rx="6.5" ry="3.6" transform="rotate(-28 223 130)" />
          <ellipse cx="237" cy="130" rx="6.5" ry="3.6" transform="rotate(28 237 130)" />
          <ellipse cx="230" cy="121" rx="4" ry="6.2" />
        </g>
        <rect x="221" y="136.5" width="18" height="5" rx="2" fill="#D29A72" stroke={INK} strokeWidth="1.7" />
        <path d="M224 141.5h12l-1.8 10.5h-8.4z" fill="#C98A63" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      </g>
    );
  }

  if (id === 'klaus') {
    return (
      <g>
        <g>
          <path d="M126 133l-2-11M130 133l1-13M134 133l4-9" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M126 133l-2-11" stroke="#F2C14E" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M130 133l1-13" stroke="#E8632C" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="123.5" y="132" width="12" height="18" rx="3" fill="#2F4A3C" stroke={INK} strokeWidth="2" />
        </g>
        <g>
          <ellipse cx="218" cy="150" rx="8" ry="2.6" fill="#2F4A3C" stroke={INK} strokeWidth="1.8" />
          <path d="M218 148V116" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="219" y="117" width="26" height="17" rx="1.5" fill="#1c1c1c" stroke={INK} strokeWidth="1.6" />
          <rect x="220" y="123" width="24" height="5.4" fill="#D7442E" />
          <rect x="220" y="128.4" width="24" height="4.8" rx="1" fill="#F2C14E" />
        </g>
      </g>
    );
  }

  return (
    <g>
      <rect x="124" y="133" width="11" height="18" rx="3" fill="#8BD4C9" stroke={INK} strokeWidth="2" />
      <path d="M124.5 138h10" stroke={INK} strokeWidth="1.6" />
      <rect x="126" y="140" width="7" height="6" rx="1" fill="#F2C14E" />
      <g>
        <path d="M215 137l7-11h21l4 11z" fill="#F3D7A4" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <rect x="214" y="137" width="34" height="16" rx="2.5" fill="#E9B872" stroke={INK} strokeWidth="2" />
        <rect x="223" y="142" width="14" height="6" rx="1.4" fill="#E8632C" />
        <circle cx="227" cy="145" r="1.1" fill="#FFFDF8" />
        <circle cx="233" cy="145" r="1.1" fill="#FFFDF8" />
      </g>
      <g transform="rotate(6 88 87)">
        <rect x="82" y="82" width="12" height="10" rx="1.2" fill="#F2C14E" stroke={INK} strokeWidth="1.5" />
      </g>
      <g transform="rotate(-6 53 72)">
        <rect x="48" y="68" width="11" height="9" rx="1.2" fill="#F19A7A" stroke={INK} strokeWidth="1.5" />
      </g>
      <g transform="rotate(-5 241 86)">
        <rect x="235" y="81" width="12" height="10" rx="1.2" fill="#B9E0D1" stroke={INK} strokeWidth="1.5" />
      </g>
    </g>
  );
}

function DeskFront({ id }: { id: CharacterId }) {
  return (
    <svg className="desk-art desk-art-front" viewBox="0 0 360 240" aria-hidden="true" focusable="false">
      {/* Desk top and front edge. */}
      <path d="M40 137H320L349 166H11Z" fill="#DEB57F" stroke={INK} strokeWidth="2.7" strokeLinejoin="round" />
      <path d="M56 143H300" stroke="rgba(255,255,255,.3)" strokeWidth="2" strokeLinecap="round" />
      <rect x="11" y="166" width="338" height="17" rx="5" fill="#BC8B55" stroke={INK} strokeWidth="2.7" />

      {/* Legs and drawer pedestal. */}
      <rect x="24" y="183" width="20" height="42" rx="4" fill="#E9E3D7" stroke={INK} strokeWidth="2.4" />
      <rect x="266" y="183" width="74" height="43" rx="6" fill="#D9D3C6" stroke={INK} strokeWidth="2.4" />
      <path d="M267 197h72M267 211h72" stroke={INK} strokeWidth="2" />
      <rect x="297" y="187" width="12" height="4" rx="2" fill={INK} />
      <rect x="297" y="201" width="12" height="4" rx="2" fill={INK} />
      <rect x="297" y="215" width="12" height="4" rx="2" fill={INK} />
      <rect x="44" y="206" width="222" height="7" rx="2" fill="#D9D3C6" stroke={INK} strokeWidth="2" />

      <Monitors id={id} />
      <Keyboard />
      <DeskProps id={id} />
    </svg>
  );
}

export function DeskStation({ id, status, unread, style, onOpen }: DeskStationProps) {
  const person = CHARACTERS[id];

  return (
    <button
      type="button"
      className={`desk-station desk-station-${id}`}
      style={{ ...style, '--desk-accent': person.color } as CSSProperties}
      onClick={() => onOpen(id)}
      aria-label={`Talk to ${person.name}, ${person.role}. ${status}.`}
    >
      <span className="desk-tag">
        <span className="desk-name-row">
          <span className="desk-name">{person.name}</span>
          {unread > 0 && <span className="desk-unread">{unread}</span>}
        </span>
        <span className="desk-status">
          <i className="desk-dot" />
          <span>{status}</span>
        </span>
        <span className="desk-open">Open chat →</span>
      </span>
      <span className="desk-figure" aria-hidden="true">
        <DeskBack />
        <span className="desk-person">
          <Avatar id={id} bust />
        </span>
        <DeskFront id={id} />
      </span>
    </button>
  );
}
