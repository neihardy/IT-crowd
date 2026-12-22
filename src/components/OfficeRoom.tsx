const INK = '#1d2a24';

const CEILING_LIGHTS = [
  { points: '168,12 386,6 354,60 138,66', cx: 260, cy: 34, grid: true },
  { points: '770,96 932,90 902,130 744,136', cx: 840, cy: 112, grid: true },
  { points: '298,196 390,192 383,210 292,214', cx: 342, cy: 203, grid: false },
  { points: '530,207 602,204 597,219 526,223', cx: 565, cy: 213, grid: false },
];

const SLATS = Array.from({ length: 22 }, (_, index) => 252 + index * 9);

const CABINET_DOORS = [42, 154, 266, 378];

function Ceiling() {
  return (
    <g>
      <rect x="0" y="0" width="1200" height="232" fill="#eae5da" />

      <g clipPath="url(#office-ceiling-clip)" stroke="#c8c1b4" strokeWidth="2">
        {Array.from({ length: 8 }, (_, index) => (
          <line
            key={`v-${index}`}
            x1={-80 + index * 180}
            y1={-12}
            x2={118 + index * 140}
            y2={236}
          />
        ))}
        {[30, 76, 126, 178, 230].map((y) => (
          <line key={`h-${y}`} x1="0" y1={y} x2="1200" y2={y} />
        ))}
      </g>

      {/* Warm glow around each fluorescent panel. */}
      {CEILING_LIGHTS.map((light, index) => (
        <polygon
          key={`glow-${index}`}
          points={light.points}
          fill="#fff7dc"
          opacity="0.45"
          transform={`translate(${light.cx} ${light.cy}) scale(1.18) translate(${-light.cx} ${-light.cy})`}
        />
      ))}

      {CEILING_LIGHTS.map((light, index) => (
        <g key={`light-${index}`}>
          <polygon points={light.points} fill="#fffdf4" stroke="#b8b0a2" strokeWidth="3" strokeLinejoin="round" />
          {light.grid && (
            <g stroke="#cec7ba" strokeWidth="1.8">
              <line x1={light.cx - 56} y1={light.cy + 1} x2={light.cx + 62} y2={light.cy - 4} />
              <line x1={light.cx - 44} y1={light.cy - 24} x2={light.cx - 52} y2={light.cy + 22} />
              <line x1={light.cx} y1={light.cy - 26} x2={light.cx - 8} y2={light.cy + 21} />
              <line x1={light.cx + 44} y1={light.cy - 27} x2={light.cx + 36} y2={light.cy + 19} />
            </g>
          )}
        </g>
      ))}

      {/* Air vents. */}
      <g>
        <polygon points="850,48 982,40 960,77 828,85" fill="#d2cbbd" stroke="#b3ab9d" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M850 58l126-7M842 69l124-7M864 49l-8 25M900 47l-8 25M936 45l-8 25" stroke="#b3ab9d" strokeWidth="2" />
      </g>
      <g>
        <polygon points="64,160 150,156 143,174 57,178" fill="#d2cbbd" stroke="#b3ab9d" strokeWidth="2" strokeLinejoin="round" />
        <path d="M67 166h78M64 172h76" stroke="#b3ab9d" strokeWidth="1.8" />
      </g>

      {/* Small sprinkler heads. */}
      <g fill="#9a9386">
        <circle cx="480" cy="148" r="4" />
        <circle cx="706" cy="66" r="4" />
        <circle cx="1030" cy="174" r="4" />
      </g>

      <rect x="0" y="230" width="1200" height="9" fill="rgba(27,39,33,.09)" />
    </g>
  );
}

function Window() {
  return (
    <g>
      <rect x="626" y="236" width="560" height="224" rx="6" fill="#2b312e" stroke={INK} strokeWidth="3" />
      <rect x="640" y="250" width="534" height="198" fill="#18232d" />

      <g clipPath="url(#office-blinds-clip)">
        {/* Night skyline and a few distant lights behind the blinds. */}
        <rect x="640" y="250" width="534" height="198" fill="#1a2732" />
        <g fill="#101920">
          <rect x="652" y="392" width="52" height="56" />
          <rect x="708" y="376" width="38" height="72" />
          <rect x="752" y="402" width="64" height="46" />
          <rect x="838" y="386" width="44" height="62" />
          <rect x="892" y="398" width="72" height="50" />
          <rect x="985" y="380" width="40" height="68" />
          <rect x="1034" y="396" width="60" height="52" />
          <rect x="1104" y="382" width="44" height="66" />
        </g>
        <g fill="#f2c14e" opacity="0.75">
          <rect x="664" y="408" width="5" height="5" />
          <rect x="720" y="394" width="5" height="5" />
          <rect x="770" y="418" width="5" height="5" />
          <rect x="852" y="402" width="5" height="5" />
          <rect x="996" y="396" width="5" height="5" />
          <rect x="1060" y="412" width="5" height="5" />
        </g>
        <g fill="#7fb5d6" opacity="0.8">
          <rect x="646" y="287" width="112" height="3" />
          <rect x="790" y="314" width="76" height="3" />
          <rect x="930" y="287" width="146" height="3" />
          <rect x="680" y="350" width="60" height="3" />
          <rect x="1040" y="350" width="88" height="3" />
          <rect x="902" y="386" width="54" height="3" />
        </g>

        {/* Venetian blinds: dark slats with thin gaps. */}
        {SLATS.map((y, index) => (
          <rect
            key={y}
            x="640"
            y={y}
            width="534"
            height="6.4"
            fill={index % 5 === 2 ? '#2b302d' : '#242926'}
          />
        ))}

        <path d="M776 250v192M1048 250v192" stroke="#3f4441" strokeWidth="2.4" />
        <rect x="638" y="434" width="538" height="11" rx="3" fill="#191d1b" />
      </g>

      <rect x="640" y="444" width="534" height="5" fill="#10161a" />
      <rect x="620" y="456" width="572" height="11" rx="3" fill="#d8d1c4" stroke={INK} strokeWidth="2.4" />
    </g>
  );
}

function Cabinets() {
  return (
    <g>
      <ellipse cx="274" cy="470" rx="256" ry="8" fill="rgba(20,28,24,.16)" />

      <rect x="34" y="350" width="478" height="118" rx="5" fill="#efeae0" stroke={INK} strokeWidth="2.6" />
      <rect x="28" y="342" width="490" height="13" rx="4" fill="#faf6ee" stroke={INK} strokeWidth="2.6" />

      {CABINET_DOORS.map((x) => (
        <g key={x}>
          <rect x={x} y="360" width="106" height="100" rx="3" fill="#e7e1d6" stroke={INK} strokeWidth="2.2" />
          <rect x={x + 5} y="365" width="96" height="90" rx="2" fill="url(#office-perf)" opacity="0.95" />
          <rect x={x + 94} y="384" width="4" height="18" rx="2" fill="#8b8579" />
          <rect x={x + 94} y="424" width="4" height="18" rx="2" fill="#8b8579" />
        </g>
      ))}
      <rect x="38" y="454" width="470" height="14" rx="2" fill="#d9d2c4" stroke={INK} strokeWidth="2.2" />

      {/* Stacked paper boxes. */}
      <g>
        <rect x="44" y="312" width="54" height="30" rx="2" fill="#f7f3eb" stroke={INK} strokeWidth="2.2" />
        <rect x="56" y="300" width="54" height="30" rx="2" fill="#fffdf8" stroke={INK} strokeWidth="2.2" />
        <rect x="44" y="322" width="54" height="8" fill="#e3c56a" />
        <rect x="56" y="310" width="54" height="8" fill="#e3c56a" />
        <path d="M48 316h46M60 304h46" stroke={INK} strokeWidth="1.5" opacity="0.4" />
      </g>

      {/* The famous 2F printer. */}
      <g>
        <rect x="112" y="298" width="96" height="44" rx="4" fill="#f1ede5" stroke={INK} strokeWidth="2.4" />
        <rect x="108" y="286" width="104" height="17" rx="4" fill="#3a413d" stroke={INK} strokeWidth="2.4" />
        <rect x="126" y="312" width="68" height="7" rx="2" fill="#252b28" />
        <rect x="134" y="327" width="52" height="15" rx="1.5" fill="#fffdf8" stroke={INK} strokeWidth="1.8" transform="rotate(-3 160 334)" />
        <path d="M139 333l42-2M140 338l34-2" stroke="#b8b1a4" strokeWidth="1.5" transform="rotate(-3 160 334)" />
        <rect x="182" y="300" width="18" height="7" rx="2" fill="#c7d8c4" stroke={INK} strokeWidth="1.5" />
        <circle className="office-jam-light" cx="196" cy="303.5" r="2.2" fill="#e8632c" />
        <g transform="rotate(7 186 290)">
          <rect x="170" y="280" width="30" height="21" rx="1.5" fill="#f2c14e" stroke={INK} strokeWidth="1.8" />
          <text x="185" y="294.5" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize="9" fontWeight="600" fill={INK}>
            JAM
          </text>
        </g>
      </g>

      {/* Desk phone. */}
      <g>
        <rect x="230" y="326" width="58" height="18" rx="4" fill="#2b322e" stroke={INK} strokeWidth="2.2" />
        <rect x="228" y="317" width="62" height="10" rx="5" fill="#202724" stroke={INK} strokeWidth="2.2" />
        <g fill="#a7b1a9">
          <circle cx="244" cy="333" r="1.6" />
          <circle cx="250" cy="333" r="1.6" />
          <circle cx="256" cy="333" r="1.6" />
          <circle cx="244" cy="338" r="1.6" />
          <circle cx="250" cy="338" r="1.6" />
          <circle cx="256" cy="338" r="1.6" />
        </g>
        <rect x="266" y="330" width="15" height="8" rx="1.5" fill="#7d9488" />
      </g>

      {/* Black tower, red tool bag, and a small black box. */}
      <g>
        <rect x="320" y="296" width="44" height="46" rx="4" fill="#252c29" stroke={INK} strokeWidth="2.4" />
        <path d="M328 304h28M328 309h28M328 314h28" stroke="#56635c" strokeWidth="1.8" />
        <circle cx="355" cy="333" r="2.4" fill="#7fd0a3" />
        <rect x="322" y="338" width="40" height="4" rx="1.5" fill="#3a443f" />
      </g>
      <g>
        <path d="M388 306c0-12 32-12 32 0" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="374" y="305" width="60" height="37" rx="8" fill="#c84b3a" stroke={INK} strokeWidth="2.4" />
        <path d="M376 322h56" stroke={INK} strokeWidth="2" strokeDasharray="4 3" />
        <rect x="384" y="327" width="26" height="10" rx="3" fill="#b03e2f" stroke={INK} strokeWidth="1.8" />
        <circle cx="420" cy="318" r="2.6" fill="#f2c14e" stroke={INK} strokeWidth="1.4" />
      </g>
      <g>
        <rect x="444" y="310" width="54" height="32" rx="4" fill="#2b322e" stroke={INK} strokeWidth="2.4" />
        <path d="M452 318h38M452 323h38M452 328h38M452 333h38" stroke="#66736c" strokeWidth="1.8" />
      </g>
    </g>
  );
}

export function OfficeRoom() {
  return (
    <svg
      className="office-backdrop"
      viewBox="0 0 1200 760"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="office-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9da2a4" />
          <stop offset="1" stopColor="#7c8286" />
        </linearGradient>
        <pattern id="office-carpet" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="1" fill="rgba(255,255,255,.14)" />
          <circle cx="11" cy="11" r="1" fill="rgba(20,25,25,.22)" />
          <circle cx="12" cy="3" r=".7" fill="rgba(255,255,255,.1)" />
          <circle cx="6" cy="14" r=".6" fill="rgba(20,25,25,.16)" />
        </pattern>
        <pattern id="office-perf" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r="1.25" fill="#c5beb1" />
        </pattern>
        <clipPath id="office-ceiling-clip">
          <rect x="0" y="0" width="1200" height="232" />
        </clipPath>
        <clipPath id="office-blinds-clip">
          <rect x="640" y="250" width="534" height="196" />
        </clipPath>
      </defs>

      <Ceiling />

      {/* Back walls: warmer on the left, cooler around the window. */}
      <rect x="0" y="238" width="614" height="232" fill="#e7e1d5" />
      <rect x="614" y="238" width="586" height="232" fill="#ddd6c9" />
      <path d="M614 232V470" stroke="#c3bcae" strokeWidth="3" />
      <rect x="0" y="238" width="614" height="12" fill="rgba(27,39,33,.06)" />
      <rect x="614" y="238" width="586" height="12" fill="rgba(27,39,33,.08)" />

      <Window />

      {/* Baseboard and carpet. */}
      <rect x="0" y="464" width="1200" height="9" fill="#c4bdb0" />
      <rect x="0" y="470" width="1200" height="290" fill="url(#office-floor)" />
      <rect x="0" y="470" width="1200" height="290" fill="url(#office-carpet)" opacity="0.9" />

      {/* A soft wedge of light on the carpet from the window. */}
      <polygon points="760,472 1180,472 1060,760 560,760" fill="rgba(190,215,225,.08)" />

      <Cabinets />
    </svg>
  );
}
