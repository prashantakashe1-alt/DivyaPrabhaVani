import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { active?: boolean };

/** 0. मुख्य — Clean Home icon */
export function HomeTempleIcon({ active, className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M3.5 11.2L12 4.2l8.5 7"
        stroke="currentColor"
        strokeWidth={active ? 2 : 1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 10.2V19a1.2 1.2 0 0 0 1.2 1.2h9.6A1.2 1.2 0 0 0 18 19v-8.8"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
        stroke="currentColor"
        strokeWidth={active ? 1.9 : 1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 20.2v-4.7a2 2 0 0 1 4 0v4.7"
        stroke="currentColor"
        strokeWidth={active ? 1.9 : 1.6}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 1. अरुणोदय — Authentic Golden Sunrise over horizon & calm water */
export function SunriseVedicIcon({ active, className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Sun rays */}
      <path
        d="M12 3v2.4M5.6 5.8l1.7 1.7M18.4 5.8l-1.7 1.7M3 12.2h2.2M18.8 12.2H21"
        stroke={active ? "#D97706" : "currentColor"}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      {/* Rising Sun disc */}
      <path
        d="M7.2 15.2a4.8 4.8 0 0 1 9.6 0"
        fill={active ? "#F59E0B" : "currentColor"}
        fillOpacity={active ? 0.35 : 0.15}
        stroke={active ? "#B45309" : "currentColor"}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      {/* Horizon & serene water shimmer */}
      <path
        d="M3 15.6h18"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path
        d="M6 18.6h12M8.8 21h6.4"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.75}
      />
    </svg>
  );
}

/** 2. संध्या दीप — Authentic Traditional Indian Diya (Lamp) with warm flame */
export function DiyaLampIcon({ active, className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Outer warm flame */}
      <path
        d="M12 2.8c1.9 2.3 3 4.2 3 6.1a3 3 0 1 1-6 0c0-1.9 1.1-3.8 3-6.1Z"
        fill={active ? "#F59E0B" : "currentColor"}
        fillOpacity={active ? 0.45 : 0.18}
        stroke={active ? "#C2410C" : "currentColor"}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Inner flame core */}
      <path
        d="M12 7.2c.7.9 1 1.6 1 2.2a1 1 0 1 1-2 0c0-.6.3-1.3 1-2.2Z"
        fill={active ? "#EA580C" : "currentColor"}
      />
      {/* Traditional clay/brass diya bowl */}
      <path
        d="M4.2 13.8c1.6-.6 4.7-1 7.8-1s6.2.4 7.8 1c-.9 3.6-4.1 6-7.8 6s-6.9-2.4-7.8-6Z"
        fill={active ? "currentColor" : "currentColor"}
        fillOpacity={active ? 0.2 : 0.1}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Diya base stand */}
      <path
        d="M8.5 21h7"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 3. तीर्थप्रभा — Authentic Indian Temple (मंदिर) with Shikhara, Kalash & Dhwaja */
export function IndianTempleIcon({ active, className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Kalash & Dhwaja flag on spire */}
      <path
        d="M12 2.2v3M12 2.6l3.2 1.2-3.2 1.1"
        stroke={active ? "#C2410C" : "currentColor"}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Curved Nagara Shikhara (temple tower) */}
      <path
        d="M12 5.2c-2.2 1.7-3.6 4.4-4 7.3h8c-.4-2.9-1.8-5.6-4-7.3Z"
        fill="currentColor"
        fillOpacity={active ? 0.22 : 0.12}
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Horizontal temple roof tiers */}
      <path
        d="M5.2 12.5h13.6"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      {/* Sanctum walls & pillars */}
      <path
        d="M6.4 12.5V20M17.6 12.5V20M4 20.2h16"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      {/* Arched garbhagriha doorway */}
      <path
        d="M10.1 20v-4.2a1.9 1.9 0 0 1 3.8 0V20"
        fill="currentColor"
        fillOpacity={active ? 0.2 : 0.1}
        stroke="currentColor"
        strokeWidth={1.6}
      />
    </svg>
  );
}

/** 4. मनोहर — Sacred Blooming Lotus & Open Pothi (Saints, Stories & Serene Music) */
export function ManoharLotusIcon({ active, className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Center blooming lotus petal */}
      <path
        d="M12 4.2c2 2.4 3 5.1 3 7.6 0 2-1.3 3.4-3 4.2-1.7-.8-3-2.2-3-4.2 0-2.5 1-5.2 3-7.6Z"
        fill={active ? "#E11D48" : "currentColor"}
        fillOpacity={active ? 0.22 : 0.12}
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Left & Right lotus petals */}
      <path
        d="M9.4 14.5C6.5 14 4.4 11.7 3.8 8.8c2.6.2 4.8 1.5 6 3.5M14.6 14.5c2.9-.5 5-2.8 5.6-5.7-2.6.2-4.8 1.5-6 3.5"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Open sacred pothi / serene base */}
      <path
        d="M4.5 17.6c2.6-1 5.1-.8 7.5.7 2.4-1.5 4.9-1.7 7.5-.7"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 20.3h10"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.7}
      />
    </svg>
  );
}

/** 5. ध्यान साधना — Calm Concentric Meditation Halo, Bindu & Padmasana Lotus Base */
export function DhyanOmIcon({ active, className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Outer serene breath aura */}
      <circle
        cx="12"
        cy="10.5"
        r="7.2"
        fill={active ? "#D97706" : "currentColor"}
        fillOpacity={active ? 0.14 : 0.08}
        stroke={active ? "#B45309" : "currentColor"}
        strokeWidth={1.5}
        strokeDasharray={active ? undefined : "2.4 2.2"}
      />
      {/* Inner calm bindu / mindfulness core */}
      <circle
        cx="12"
        cy="10.5"
        r="2.6"
        fill={active ? "currentColor" : "currentColor"}
        fillOpacity={active ? 0.28 : 0.16}
        stroke="currentColor"
        strokeWidth={1.7}
      />
      {/* Serene lotus meditation base */}
      <path
        d="M5.2 19.6c2.4-1.5 4.6-1.7 6.8-.3 2.2-1.4 4.4-1.2 6.8.3"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 21.3h7"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.75}
      />
    </svg>
  );
}

/** 6. बाल संस्कार — Open Sacred Pothi with Rising Guiding Star (Values, Stories & Quiz) */
export function BalSanskarIcon({ active, className = "w-6 h-6", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Guiding Sanskar star */}
      <path
        d="M12 2.4l.95 2.35 2.4.95-2.4.95L12 9l-.95-2.35-2.4-.95 2.4-.95L12 2.4Z"
        fill={active ? "#D97706" : "currentColor"}
        fillOpacity={active ? 0.4 : 0.18}
        stroke={active ? "#B45309" : "currentColor"}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      {/* Open pothi / scripture pages */}
      <path
        d="M3.5 11.4c2.8-.9 5.8-.5 8.5 1.3 2.7-1.8 5.7-2.2 8.5-1.3v8.2c-2.8-.9-5.8-.5-8.5 1.2-2.7-1.7-5.7-2.1-8.5-1.2v-8.2Z"
        fill="currentColor"
        fillOpacity={active ? 0.18 : 0.1}
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <path
        d="M12 12.7v8"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Official Social — Clean Instagram Emblem */
export function InstagramIcon({ className = "w-4 h-4", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth={1.8} />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth={1.8} />
      <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" />
    </svg>
  );
}

/** Official Social — Clean Facebook Emblem */
export function FacebookIcon({ className = "w-4 h-4", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth={1.8} />
      <path
        d="M14.8 8.2h-1.6c-.8 0-1.2.4-1.2 1.2v2.1h2.6l-.35 2.5H12v6.2h-2.5V14H7.7v-2.5h1.8V9.2c0-2 1.2-3.4 3.4-3.4.9 0 1.6.1 1.9.15V8.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Official Social — Clean YouTube Emblem */
export function YouTubeIcon({ className = "w-4 h-4", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="2" y="4.5" width="20" height="15" rx="4.5" stroke="currentColor" strokeWidth={1.8} />
      <path d="M10 8.8 15.8 12 10 15.2V8.8Z" fill="currentColor" />
    </svg>
  );
}
