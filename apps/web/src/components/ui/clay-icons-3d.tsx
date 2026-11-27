import * as React from "react";

interface ClayIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

/**
 * 3D Soft Clay-style Small House in Forest Green (#164E3B), Warm Cream (#F7F6F1) & Soft Orange (#F4A261)
 */
export function ClayHouse3D({ size = 48, className = "", ...props }: ClayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <radialGradient id="houseRoofGrad" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#2A7A5D" />
          <stop offset="60%" stopColor="#164E3B" />
          <stop offset="100%" stopColor="#0E3326" />
        </radialGradient>
        <linearGradient id="houseWallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EFECE3" />
        </linearGradient>
        <linearGradient id="houseDoorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8BA88" />
          <stop offset="100%" stopColor="#F4A261" />
        </linearGradient>
        <filter id="clayShadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#164E3B" floodOpacity="0.18" />
        </filter>
        <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ground Soft Ambient Shadow */}
      <ellipse cx="40" cy="71" rx="28" ry="6" fill="#164E3B" fillOpacity="0.12" />

      {/* Main House Body with Clay Bevel */}
      <g filter="url(#clayShadow)">
        <rect x="20" y="34" width="40" height="32" rx="7" fill="url(#houseWallGrad)" />
        <rect x="20" y="34" width="40" height="32" rx="7" stroke="#E5E7EB" strokeWidth="1" />

        {/* Roof - Soft Isometric Rounded Triangle */}
        <path
          d="M14 36L37.2 16.5C38.8 15.2 41.2 15.2 42.8 16.5L66 36C67.5 37.3 66.8 39.5 64.8 39.5H15.2C13.2 39.5 12.5 37.3 14 36Z"
          fill="url(#houseRoofGrad)"
        />
        {/* Roof Highlight Ridge */}
        <path
          d="M39 17L18 34"
          stroke="#4BA380"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />

        {/* Chimney */}
        <rect x="50" y="20" width="8" height="12" rx="2.5" fill="#F4A261" />
        <ellipse cx="54" cy="20" rx="4" ry="1.5" fill="#E78A42" />

        {/* Front Door */}
        <rect x="34" y="47" width="12" height="19" rx="3.5" fill="url(#houseDoorGrad)" />
        <circle cx="43" cy="57" r="1.5" fill="#FFFFFF" />

        {/* Window Left */}
        <rect x="25" y="41" width="7" height="7" rx="2" fill="#E7F0E8" stroke="#164E3B" strokeWidth="1.2" />
        {/* Window Right */}
        <rect x="48" y="41" width="7" height="7" rx="2" fill="#E7F0E8" stroke="#164E3B" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/**
 * 3D Soft Clay-style Keys in Brass / Soft Orange & Forest Green Keychain
 */
export function ClayKeys3D({ size = 40, className = "", ...props }: ClayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <radialGradient id="ringGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#2A7A5D" />
          <stop offset="100%" stopColor="#103C2E" />
        </radialGradient>
        <linearGradient id="brassKey" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F9C79F" />
          <stop offset="60%" stopColor="#F4A261" />
          <stop offset="100%" stopColor="#D97736" />
        </linearGradient>
      </defs>

      {/* Ambient shadow */}
      <ellipse cx="32" cy="56" rx="20" ry="4" fill="#164E3B" fillOpacity="0.14" />

      {/* Leather Green Tag / Fob */}
      <rect x="10" y="14" width="16" height="24" rx="5" fill="url(#ringGrad)" />
      <circle cx="18" cy="20" r="3" fill="#F7F6F1" />
      <rect x="14" y="27" width="8" height="2" rx="1" fill="#FFFFFF" fillOpacity="0.5" />

      {/* Key Ring */}
      <circle cx="32" cy="22" r="12" stroke="#D1D5DB" strokeWidth="3.5" />
      <circle cx="32" cy="22" r="12" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.8" />

      {/* Main Brass Key */}
      <g transform="rotate(35 32 22)">
        <circle cx="32" cy="14" r="8" fill="url(#brassKey)" />
        <circle cx="32" cy="14" r="3.5" fill="#F7F6F1" />
        <rect x="30" y="21" width="4" height="24" rx="2" fill="url(#brassKey)" />
        {/* Key teeth */}
        <rect x="34" y="36" width="5" height="3" rx="1" fill="url(#brassKey)" />
        <rect x="34" y="41" width="4" height="3" rx="1" fill="url(#brassKey)" />
      </g>
    </svg>
  );
}

/**
 * 3D Soft Clay-style Location Pin in Forest Green & Soft Orange
 */
export function ClayPin3D({ size = 44, className = "", ...props }: ClayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <radialGradient id="pinGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#2A7A5D" />
          <stop offset="60%" stopColor="#164E3B" />
          <stop offset="100%" stopColor="#0D3024" />
        </radialGradient>
        <linearGradient id="pinDotGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8BA88" />
          <stop offset="100%" stopColor="#F4A261" />
        </linearGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="32" cy="58" rx="12" ry="3.5" fill="#164E3B" fillOpacity="0.22" />

      {/* Pin Body */}
      <path
        d="M32 8C21.5 8 13 16.5 13 27C13 40 30 54 32 55.5C34 54 51 40 51 27C51 16.5 42.5 8 32 8Z"
        fill="url(#pinGrad)"
      />
      {/* 3D Highlight Curve */}
      <path
        d="M20 22C20 16 25 12 32 12"
        stroke="#4BA380"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />

      {/* Center Soft Orange Bead */}
      <circle cx="32" cy="27" r="7.5" fill="url(#pinDotGrad)" />
      <circle cx="30" cy="25" r="2.5" fill="#FFFFFF" fillOpacity="0.75" />
    </svg>
  );
}

/**
 * 3D Student Backpack in Forest Green (#164E3B) & Soft Orange Accents (#F4A261)
 */
export function ClayBackpack3D({ size = 48, className = "", ...props }: ClayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <radialGradient id="backpackGrad" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#2A7A5D" />
          <stop offset="70%" stopColor="#164E3B" />
          <stop offset="100%" stopColor="#0F382A" />
        </radialGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="32" cy="57" rx="18" ry="4" fill="#164E3B" fillOpacity="0.15" />

      {/* Handle */}
      <path d="M26 18C26 12 38 12 38 18" stroke="#103C2E" strokeWidth="3" strokeLinecap="round" />

      {/* Backpack Main Body */}
      <rect x="16" y="16" width="32" height="38" rx="10" fill="url(#backpackGrad)" />
      {/* Front Pocket in Soft Orange */}
      <rect x="20" y="32" width="24" height="18" rx="6" fill="#F4A261" />
      {/* Zipper / Buckle */}
      <rect x="29" y="35" width="6" height="3" rx="1.5" fill="#FFFFFF" />
      <path d="M23 26H41" stroke="#4BA380" strokeWidth="2.5" strokeLinecap="round" />

      {/* Side Water Bottle Mesh */}
      <rect x="12" y="28" width="4" height="14" rx="2" fill="#E7F0E8" />
    </svg>
  );
}

/**
 * 3D Bed & Study Desk for Student Rooms
 */
export function ClayBedDesk3D({ size = 52, className = "", ...props }: ClayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <ellipse cx="40" cy="70" rx="30" ry="6" fill="#164E3B" fillOpacity="0.1" />

      {/* Bed Base in Wood Tone */}
      <rect x="14" y="44" width="38" height="20" rx="4" fill="#EFECE3" stroke="#D1D5DB" />
      <rect x="12" y="36" width="6" height="28" rx="3" fill="#D97736" />
      {/* Bed Mattress in Forest Green with White Pillow */}
      <rect x="18" y="40" width="32" height="14" rx="3" fill="#164E3B" />
      <rect x="20" y="38" width="10" height="7" rx="2.5" fill="#FFFFFF" />

      {/* Study Desk */}
      <rect x="52" y="38" width="20" height="26" rx="3" fill="#F4A261" />
      {/* Study Lamp */}
      <path d="M60 38V28L56 26" stroke="#164E3B" strokeWidth="2" strokeLinecap="round" />
      <polygon points="53,24 61,24 64,28 50,28" fill="#164E3B" />

      {/* Desk Plant */}
      <ellipse cx="66" cy="36" rx="3" ry="2" fill="#D97736" />
      <circle cx="66" cy="33" r="2.5" fill="#2A7A5D" />
    </svg>
  );
}

/**
 * 3D Moving Box & Plant - Welcoming Student Aesthetic
 */
export function ClayMovingBox3D({ size = 48, className = "", ...props }: ClayIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <ellipse cx="32" cy="56" rx="18" ry="4" fill="#164E3B" fillOpacity="0.12" />

      {/* Cardboard Box Body */}
      <rect x="16" y="24" width="32" height="28" rx="4" fill="#F4A261" />
      <path d="M16 32H48" stroke="#E78A42" strokeWidth="1.5" />
      {/* Tape */}
      <rect x="29" y="22" width="6" height="30" fill="#EFECE3" />

      {/* Plant Peeking out */}
      <path d="M26 22C24 16 28 12 32 14C32 14 36 12 38 18C34 18 32 22 32 22" fill="#164E3B" />
      <path d="M32 22V15" stroke="#2A7A5D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
