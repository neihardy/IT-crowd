import type { CharacterId } from '../game/types';
import { CHARACTERS } from '../game/data';

interface AvatarProps {
  id: CharacterId;
  size?: number;
  className?: string;
  /** Render just the person, without the round portrait frame, for desk scenes. */
  bust?: boolean;
}

const INK = '#1d2a24';

function MayaFace() {
  return (
    <>
      <path d="M5 66c2-13 11-19 27-19s25 6 27 19z" fill="#2C7A74" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M25 51l7 9 7-9" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="27" y="41" width="10" height="11" rx="4" fill="#E7B38C" stroke={INK} strokeWidth="2.2" />
      <circle cx="32" cy="9.5" r="6.5" fill="#2B2420" stroke={INK} strokeWidth="2.2" />
      <path d="M18 35c-2-17 4-26 14-26s16 9 14 26z" fill="#2B2420" stroke={INK} strokeWidth="2.2" />
      <circle cx="18.5" cy="34" r="3" fill="#E7B38C" stroke={INK} strokeWidth="2" />
      <circle cx="45.5" cy="34" r="3" fill="#E7B38C" stroke={INK} strokeWidth="2" />
      <path d="M20.5 29c0-7 5-11 11.5-11S43.5 22 43.5 29v5c0 7-5 12-11.5 12S20.5 41 20.5 34z" fill="#E7B38C" stroke={INK} strokeWidth="2.2" />
      <path d="M20.5 30c0-9 5-14 11.5-14s11.5 5 11.5 14c-2-5-5-8-9-9-4 3-9 4-14 5z" fill="#2B2420" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="27" cy="32.5" r="1.6" fill={INK} />
      <circle cx="37" cy="32.5" r="1.6" fill={INK} />
      <path d="M24 28.2c1.6-1 4-1 5.4 0M34.6 28.2c1.6-1 4-1 5.4 0" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="24" cy="37.6" rx="2.2" ry="1.2" fill="#D98F7A" opacity=".55" />
      <ellipse cx="40" cy="37.6" rx="2.2" ry="1.2" fill="#D98F7A" opacity=".55" />
      <path d="M28 39c2.4 2.4 5.6 2.4 8 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <rect x="14.5" y="29" width="6" height="10" rx="3" fill="#F2C14E" stroke={INK} strokeWidth="2" />
      <path d="M17.5 39c0 6 5 9 11 9.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="29" cy="48.8" r="2" fill="#F2C14E" stroke={INK} strokeWidth="1.8" />
    </>
  );
}

function JonahFace() {
  return (
    <>
      <path d="M5 66c2-13 11-19 27-19s25 6 27 19z" fill="#E2743A" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M22 48c4 5 16 5 20 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M28 50v8M36 50v8" fill="none" stroke="#FFF1DD" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="27" y="41" width="10" height="11" rx="4" fill="#C58A61" stroke={INK} strokeWidth="2.2" />
      <g fill="#3E2A20" stroke={INK} strokeWidth="2.2">
        <circle cx="21" cy="21" r="6.2" />
        <circle cx="26.5" cy="14.5" r="7" />
        <circle cx="35" cy="12.5" r="7" />
        <circle cx="42.5" cy="17" r="6.3" />
        <circle cx="46" cy="24.5" r="4.8" />
        <circle cx="18" cy="28" r="4.4" />
      </g>
      <circle cx="18.5" cy="34" r="3" fill="#C58A61" stroke={INK} strokeWidth="2" />
      <circle cx="45.5" cy="34" r="3" fill="#C58A61" stroke={INK} strokeWidth="2" />
      <path d="M20.5 29c0-7 5-11 11.5-11S43.5 22 43.5 29v5c0 7-5 12-11.5 12S20.5 41 20.5 34z" fill="#C58A61" stroke={INK} strokeWidth="2.2" />
      <g fill="#3E2A20" stroke={INK} strokeWidth="2">
        <circle cx="22.5" cy="21.5" r="4.2" />
        <circle cx="29" cy="17.8" r="4.6" />
        <circle cx="36" cy="17.8" r="4.6" />
        <circle cx="42.2" cy="21.8" r="4" />
      </g>
      <circle cx="27" cy="32.5" r="1.7" fill={INK} />
      <circle cx="37" cy="32.5" r="1.7" fill={INK} />
      <path d="M24 28.4c1.6-1.1 4-1.1 5.4-.2M34.6 28.2c1.6-.9 4-.9 5.4.2" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <g fill="#8E5635" opacity=".7">
        <circle cx="23.6" cy="36.2" r=".9" />
        <circle cx="25.8" cy="37.3" r=".8" />
        <circle cx="40.4" cy="36.2" r=".9" />
        <circle cx="38.2" cy="37.3" r=".8" />
      </g>
      <path d="M27.5 38.6c2.5 3.3 6.5 3.3 9 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function RosemaryFace() {
  return (
    <>
      <path d="M5 66c2-13 11-19 27-19s25 6 27 19z" fill="#5C4382" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M25 46l7 10 7-10z" fill="#F4EBDD" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M21 49l7 12M43 49l-7 12" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <rect x="27" y="41" width="10" height="11" rx="4" fill="#EFC5A3" stroke={INK} strokeWidth="2.2" />
      <path d="M15 46c-2-9-2-19 0-27 2-10 8-15 17-15s15 5 17 15c2 8 2 18 0 27-4-1-6-5-6-12V23H21v11c0 7-2 11-6 12z" fill="#D8D0DE" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="18.5" cy="35" r="2.7" fill="#EFC5A3" stroke={INK} strokeWidth="2" />
      <circle cx="45.5" cy="35" r="2.7" fill="#EFC5A3" stroke={INK} strokeWidth="2" />
      <path d="M20.5 29c0-7 5-11 11.5-11S43.5 22 43.5 29v5c0 7-5 12-11.5 12S20.5 41 20.5 34z" fill="#EFC5A3" stroke={INK} strokeWidth="2.2" />
      <path d="M20.5 31c0-10 5-16 11.5-16s11.5 6 11.5 16c-2-4-4-7-7-8.5-4 3-10 4.5-16 8.5z" fill="#D8D0DE" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M27 28.4c1.5-1 3.7-1 5 0M35 28.4c1.4-1 3.6-1 5 0" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="27" cy="32.4" r="1.5" fill={INK} />
      <circle cx="37" cy="32.4" r="1.5" fill={INK} />
      <path d="M24.5 31.5l-1.2-.9M39.5 31.5l1.2-.9" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="23.8" cy="37.5" rx="2.1" ry="1.1" fill="#DC8F7B" opacity=".5" />
      <ellipse cx="40.2" cy="37.5" rx="2.1" ry="1.1" fill="#DC8F7B" opacity=".5" />
      <path d="M27.8 38.8c2.4 2.5 5.9 2.5 8.4 0" fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="17.5" cy="40" r="2.2" fill="#F2C14E" stroke={INK} strokeWidth="1.5" />
      <circle cx="46.5" cy="40" r="2.2" fill="#F2C14E" stroke={INK} strokeWidth="1.5" />
    </>
  );
}

function KlausFace() {
  return (
    <>
      <path d="M5 66c2-13 11-19 27-19s25 6 27 19z" fill="#2F4A3C" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="27" y="41" width="10" height="10" rx="4" fill="#F0C7A2" stroke={INK} strokeWidth="2.2" />
      <rect x="24.5" y="45" width="15" height="8" rx="3" fill="#22352B" stroke={INK} strokeWidth="2.2" />
      <circle cx="18.5" cy="34" r="3" fill="#F0C7A2" stroke={INK} strokeWidth="2" />
      <circle cx="45.5" cy="34" r="3" fill="#F0C7A2" stroke={INK} strokeWidth="2" />
      <path d="M20.5 29c0-7 5-11 11.5-11S43.5 22 43.5 29v5c0 7-5 12-11.5 12S20.5 41 20.5 34z" fill="#F0C7A2" stroke={INK} strokeWidth="2.2" />
      <path d="M19.5 29c0-12 5-19 13-19 9 0 14 7 13 19-2-4-4-7-7-8-5 2-11 3-16 3-1 1-2.3 3-3 5z" fill="#D7B16C" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M33.2 11.2c1 2.8 1 5.2 0 7.6" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22.2 26.3l5.4-1.4M36.4 24.9l5.4 1.4" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
      <g fill="rgba(255,255,255,.32)" stroke={INK} strokeWidth="2">
        <rect x="21" y="28.5" width="9.6" height="8" rx="2.2" />
        <rect x="33.4" y="28.5" width="9.6" height="8" rx="2.2" />
      </g>
      <path d="M30.6 32.2h2.8M21 31.6l-2.4-.8M43 31.6l2.4-.8" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <circle cx="25.8" cy="32.6" r="1.3" fill={INK} />
      <circle cx="38.2" cy="32.6" r="1.3" fill={INK} />
      <path d="M28.6 41h6.8" fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      <g transform="translate(41 51)">
        <rect x="0" y="0" width="10" height="7" rx="1.3" fill="#1C1C1C" stroke={INK} strokeWidth="1.2" />
        <rect x="0.7" y="2.3" width="8.6" height="2.2" fill="#D7442E" />
        <rect x="0.7" y="4.5" width="8.6" height="1.8" rx="0.7" fill="#F2C14E" />
      </g>
    </>
  );
}

function BrunoFace() {
  return (
    <>
      <path d="M5 66c2-13 11-19 27-19s25 6 27 19z" fill="#2F4A6B" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M25 50l7 9 7-9z" fill="#DCE6F2" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M26 52l1 10M38 52l-1 10" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <g transform="translate(46 51)">
        <rect x="0" y="0" width="7" height="12" rx="2" fill="#1C2622" stroke={INK} strokeWidth="1.4" />
        <path d="M3.5 0v-6" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="3.5" cy="4" r="1" fill="#F2C14E" />
        <path d="M1.5 7.5h4" stroke="#8FA39A" strokeWidth="1.2" />
      </g>
      <rect x="27" y="41" width="10" height="11" rx="4" fill="#C58E66" stroke={INK} strokeWidth="2.2" />
      <circle cx="18.5" cy="34" r="3" fill="#C58E66" stroke={INK} strokeWidth="2" />
      <circle cx="45.5" cy="34" r="3" fill="#C58E66" stroke={INK} strokeWidth="2" />
      <path d="M20.5 29c0-7 5-11 11.5-11S43.5 22 43.5 29v5c0 7-5 12-11.5 12S20.5 41 20.5 34z" fill="#C58E66" stroke={INK} strokeWidth="2.2" />
      <path d="M20.5 29c0-8 5-13 11.5-13s11.5 5 11.5 13c-2-3-4-4-6-4h-11c-2 0-4 1-6 4z" fill="#2B2420" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 24c0-10 5-16 12-16s12 6 12 16z" fill="#2A4466" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="15.5" y="21.5" width="33" height="5.5" rx="2.6" fill="#1E3350" stroke={INK} strokeWidth="2" />
      <circle cx="32" cy="15" r="3.2" fill="#F2C14E" stroke={INK} strokeWidth="1.6" />
      <circle cx="27" cy="33" r="1.6" fill={INK} />
      <circle cx="37" cy="33" r="1.6" fill={INK} />
      <path d="M23.8 29.4c1.7-1 4-1 5.4-.1M34.8 29.3c1.4-.9 3.7-.9 5.4.1" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M27 40.2c1.7-1.3 3.4-1.3 5 0M32 40.2c1.6-1.3 3.4-1.3 5.2 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M29.4 43.4c1.8 1 3.4 1 5.2 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  );
}

function NadiaFace() {
  return (
    <>
      <path d="M5 66c2-13 11-19 27-19s25 6 27 19z" fill="#36405A" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M24 51c3 6 5 9 8 12 3-3 5-6 8-12l-4-2h-8z" fill="#F4EBDD" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M23 52l9 11-11-6zM41 52l-9 11 11-6z" fill="#B35C7A" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="27" y="41" width="10" height="11" rx="4" fill="#A9714B" stroke={INK} strokeWidth="2.2" />
      <circle cx="18.5" cy="35" r="2.8" fill="#A9714B" stroke={INK} strokeWidth="2" />
      <circle cx="45.5" cy="35" r="2.8" fill="#A9714B" stroke={INK} strokeWidth="2" />
      <path d="M16.5 37c-2-9-1-17 2-22h27c3 5 4 13 2 22-4-1-6-5-6-12v-4H22.5v4c0 7-2 11-6 12z" fill="#211A18" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M20.5 29c0-7 5-11 11.5-11S43.5 22 43.5 29v5c0 7-5 12-11.5 12S20.5 41 20.5 34z" fill="#A9714B" stroke={INK} strokeWidth="2.2" />
      <path d="M20.5 29c0-8 5-12 11.5-12s11.5 4 11.5 12c-2-3-4-4-6-4h-11c-2 0-4 1-6 4z" fill="#211A18" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 24c0-10 5-16 12-16s12 6 12 16z" fill="#2A4466" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="15.5" y="21.5" width="33" height="5.5" rx="2.6" fill="#1E3350" stroke={INK} strokeWidth="2" />
      <circle cx="32" cy="15" r="3.2" fill="#F2C14E" stroke={INK} strokeWidth="1.6" />
      <circle cx="27" cy="33" r="1.5" fill={INK} />
      <circle cx="37" cy="33" r="1.5" fill={INK} />
      <path d="M23.8 29.8c1.6-1.1 3.8-1.1 5.2-.2M34.8 29.6c1.4-.9 3.6-.9 5.2.2" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 31.8l-1.4-.8M40 31.8l1.4-.8" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx="23.8" cy="37.6" rx="2.1" ry="1.1" fill="#C87E6B" opacity=".55" />
      <ellipse cx="40.2" cy="37.6" rx="2.1" ry="1.1" fill="#C87E6B" opacity=".55" />
      <path d="M28.2 39.2c2.2 2.8 5.4 2.8 7.6 0" fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="18" cy="40" r="1.9" fill="#F2C14E" stroke={INK} strokeWidth="1.4" />
      <circle cx="46" cy="40" r="1.9" fill="#F2C14E" stroke={INK} strokeWidth="1.4" />
      <circle cx="42" cy="56" r="3" fill="#F2C14E" stroke={INK} strokeWidth="1.5" />
      <path d="M42 59v4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

const KNOWN_FACES = ['maya', 'jonah', 'rosemary', 'klaus', 'bruno', 'nadia'];

function GenericFace({ color }: { color: string }) {
  return (
    <>
      <circle cx="32" cy="26" r="13" fill={color} stroke={INK} strokeWidth="2.4" />
      <path d="M8 62c2-14 11-21 24-21s22 7 24 21z" fill={color} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="27" cy="26" r="1.9" fill="#fffdf8" />
      <circle cx="37" cy="26" r="1.9" fill="#fffdf8" />
      <path d="M27 32c3 2.6 7 2.6 10 0" fill="none" stroke="#fffdf8" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

export function Avatar({ id, size = 40, className = '', bust = false }: AvatarProps) {
  const person = CHARACTERS[id];
  const known = KNOWN_FACES.includes(id);
  return (
    <span
      className={`avatar ${bust ? 'avatar-bust' : ''} ${className}`.trim()}
      style={bust ? undefined : { width: size, height: size, backgroundColor: person?.soft ?? '#dcd5c6' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" width="100%" height="100%" focusable="false">
        {id === 'maya' && <MayaFace />}
        {id === 'jonah' && <JonahFace />}
        {id === 'rosemary' && <RosemaryFace />}
        {id === 'klaus' && <KlausFace />}
        {id === 'bruno' && <BrunoFace />}
        {id === 'nadia' && <NadiaFace />}
        {!known && <GenericFace color={person?.color ?? '#2C8C83'} />}
      </svg>
    </span>
  );
}
