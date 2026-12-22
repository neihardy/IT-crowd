import type { IssueKind } from '../game/types';

const INK = '#1d2a24';
const MONO = "'IBM Plex Mono', monospace";

/** Leak: a puddle on the carpet, falling drops and a wet floor sign. */
function LeakArt() {
  return (
    <g>
      <path
        d="M54 706c8-24 66-34 138-30 72-8 142 8 148 32 6 24-52 42-144 42-92 0-152-18-142-44Z"
        fill="#86cbe3"
        stroke="#2b6e8a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse cx="186" cy="710" rx="96" ry="19" fill="#b9e5f2" opacity="0.55" />
      <ellipse className="issue-ripple" cx="150" cy="712" rx="26" ry="7" fill="none" stroke="#eefaff" strokeWidth="2.5" />
      <ellipse
        className="issue-ripple issue-ripple-2"
        cx="232"
        cy="700"
        rx="18"
        ry="5"
        fill="none"
        stroke="#eefaff"
        strokeWidth="2.5"
      />
      <g className="issue-drops" fill="#7cc4de" stroke="#2b6e8a" strokeWidth="1.8">
        <path d="M170 654c0 6-5 8-5 12a5 5 0 0 0 10 0c0-4-5-6-5-12Z" />
        <path d="M220 640c0 6-5 8-5 12a5 5 0 0 0 10 0c0-4-5-6-5-12Z" />
      </g>
      <g>
        <ellipse cx="366" cy="742" rx="30" ry="6" fill="rgba(20,28,24,.22)" />
        <path d="M366 674l26 66h-52Z" fill="#f2c14e" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <rect x="358" y="694" width="16" height="24" rx="3" fill="#fff8e2" stroke={INK} strokeWidth="2" />
        <path d="M366 700v9" stroke="#c84b3a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="366" cy="714" r="1.8" fill="#c84b3a" />
      </g>
    </g>
  );
}

/** Broken door: a door off its hinges lying on the floor with an out-of-order tape. */
function DoorArt() {
  return (
    <g transform="rotate(-7 520 642)">
      <ellipse cx="520" cy="686" rx="110" ry="14" fill="rgba(20,28,24,.24)" />
      <rect x="438" y="592" width="164" height="78" rx="5" fill="#d9a86c" stroke={INK} strokeWidth="3" />
      <rect x="448" y="601" width="62" height="60" rx="3" fill="#c99658" stroke={INK} strokeWidth="2" />
      <rect x="520" y="601" width="72" height="60" rx="3" fill="#c99658" stroke={INK} strokeWidth="2" />
      <circle cx="470" cy="656" r="6" fill="#f2c14e" stroke={INK} strokeWidth="2.2" />
      <g fill="#6b736e" stroke={INK} strokeWidth="2">
        <rect x="596" y="600" width="14" height="10" rx="2" />
        <rect x="594" y="648" width="16" height="10" rx="2" transform="rotate(14 602 653)" />
      </g>
      <g transform="rotate(-4 560 632)">
        <rect x="506" y="618" width="96" height="22" rx="3" fill="#f2c14e" stroke={INK} strokeWidth="2" />
        <text x="554" y="633" textAnchor="middle" fontFamily={MONO} fontSize="10.5" fontWeight="700" fill={INK}>
          OUT OF ORDER
        </text>
      </g>
    </g>
  );
}

/** Lost delivery: cardboard boxes stacked on the floor, one with a question mark. */
function DeliveryArt() {
  return (
    <g>
      <ellipse cx="986" cy="748" rx="128" ry="12" fill="rgba(20,28,24,.24)" />
      <rect x="902" y="668" width="86" height="44" rx="3" fill="#c99658" stroke={INK} strokeWidth="2.8" />
      <rect x="937" y="668" width="16" height="44" fill="#f2e2c4" />
      <rect x="878" y="690" width="132" height="58" rx="3" fill="#d9a86c" stroke={INK} strokeWidth="3" />
      <rect x="934" y="690" width="20" height="58" fill="#f2e2c4" />
      <rect x="902" y="708" width="26" height="18" rx="2" fill="#fffdf8" stroke={INK} strokeWidth="1.6" />
      <path d="M906 714h18M906 719h12" stroke="#9a9386" strokeWidth="1.6" />
      <rect x="1014" y="686" width="74" height="62" rx="3" fill="#e0b277" stroke={INK} strokeWidth="2.8" />
      <rect x="1044" y="686" width="14" height="62" fill="#f2e2c4" />
      <rect x="1022" y="700" width="18" height="16" rx="2" fill="#c84b3a" stroke={INK} strokeWidth="1.5" />
      <text x="1031" y="712" textAnchor="middle" fontFamily={MONO} fontSize="12" fontWeight="700" fill="#fffdf8">
        ?
      </text>
    </g>
  );
}

/** Surprise visitor: a person with a lanyard standing in the room, looking around. */
function VisitorArt() {
  return (
    <g>
      <ellipse cx="690" cy="684" rx="42" ry="8" fill="rgba(20,28,24,.26)" />
      <rect x="668" y="632" width="16" height="48" rx="6" fill="#3a4a58" stroke={INK} strokeWidth="2.6" />
      <rect x="696" y="632" width="16" height="48" rx="6" fill="#3a4a58" stroke={INK} strokeWidth="2.6" />
      <ellipse cx="672" cy="680" rx="14" ry="6" fill="#232b27" stroke={INK} strokeWidth="2.2" />
      <ellipse cx="704" cy="680" rx="14" ry="6" fill="#232b27" stroke={INK} strokeWidth="2.2" />
      <rect x="640" y="594" width="18" height="52" rx="9" fill="#e8632c" stroke={INK} strokeWidth="2.8" transform="rotate(8 649 620)" />
      <path
        d="M654 600c0-16 14-26 36-26s36 10 36 26v34c0 8-6 12-14 12h-44c-8 0-14-4-14-12Z"
        fill="#e8632c"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect
        x="720"
        y="596"
        width="18"
        height="46"
        rx="9"
        fill="#e8632c"
        stroke={INK}
        strokeWidth="2.8"
        transform="rotate(-24 729 619)"
      />
      <rect x="730" y="624" width="30" height="38" rx="3" fill="#fffdf8" stroke={INK} strokeWidth="2.4" transform="rotate(-12 745 643)" />
      <path d="M738 638h16M738 644h16M738 650h11" stroke="#9a9386" strokeWidth="1.8" transform="rotate(-12 745 643)" />
      <path d="M680 576l10 24 10-24" fill="none" stroke="#2f4a6a" strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="680" y="598" width="20" height="24" rx="2" fill="#fffdf8" stroke={INK} strokeWidth="2" />
      <rect x="680" y="598" width="20" height="6" rx="1" fill="#c84b3a" />
      <circle cx="690" cy="552" r="26" fill="#f3d7a4" stroke={INK} strokeWidth="3" />
      <path d="M664 548c0-18 12-28 26-28s26 10 26 28c-8-8-18-12-30-10-10 1-16 5-22 10Z" fill="#4a3528" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="680" cy="555" r="3.2" fill={INK} />
      <circle cx="700" cy="555" r="3.2" fill={INK} />
      <circle cx="681" cy="554" r="1.1" fill="#fffdf8" />
      <circle cx="701" cy="554" r="1.1" fill="#fffdf8" />
      <ellipse cx="690" cy="567" rx="4.2" ry="5" fill="#7a3b2e" />
      <g>
        <rect x="714" y="486" width="36" height="34" rx="10" fill="#fffdf8" stroke={INK} strokeWidth="2.6" />
        <path d="M720 518l-4 10l12-6Z" fill="#fffdf8" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <text x="732" y="512" textAnchor="middle" fontFamily={MONO} fontSize="22" fontWeight="700" fill={INK}>
          ?
        </text>
      </g>
    </g>
  );
}

/** Electrical problem: a dark ceiling light with sparks. */
function ElectricalArt() {
  return (
    <g>
      <polygon points="530,207 602,204 597,219 526,223" fill="#2f3538" opacity="0.65" />
      <g className="issue-spark" fill="none" stroke="#ffd84d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M532 198l20-16 6 14 20-20" />
        <path d="M580 226l16 12-10 6 12 16" stroke="#f2c14e" strokeWidth="4" />
      </g>
      <g className="issue-spark issue-spark-2" fill="#ffd84d">
        <circle cx="536" cy="176" r="3.6" />
        <circle cx="608" cy="238" r="3" />
        <circle cx="576" cy="164" r="2.8" />
        <circle cx="614" cy="210" r="2.4" />
      </g>
    </g>
  );
}

/** Art for the active office issue, drawn on the room scene. */
export function OfficeIssueArt({ kind }: { kind: IssueKind }) {
  return (
    <svg
      className="office-issue-art"
      viewBox="0 0 1200 760"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {kind === 'leak' && <LeakArt />}
      {kind === 'door' && <DoorArt />}
      {kind === 'delivery' && <DeliveryArt />}
      {kind === 'visitor' && <VisitorArt />}
      {kind === 'electrical' && <ElectricalArt />}
    </svg>
  );
}
