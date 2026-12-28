export function QuizArt() {
  return (
    <svg viewBox="0 0 450 240" aria-hidden="true" className="absolute right-0 top-1/2 hidden h-full max-w-[45%] -translate-y-1/2 md:block lg:right-6">
      <defs>
        <pattern id="dots" x="0" y="0" width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" fill="#ffffff" opacity=".22" />
        </pattern>
        <linearGradient id="sheet" x2="0.5" y2="1">
          <stop stopColor="#fffdf7" /><stop offset="1" stopColor="#fff1d6" />
        </linearGradient>
        <path id="spark" d="M0 -15Q2 -2 15 0Q2 2 0 15Q-2 2 -15 0Q-2 -2 0 -15" />
      </defs>
      <path fill="url(#dots)" d="M60 0H450V240H60Z" />
      <ellipse cx="232" cy="126" rx="206" ry="64" transform="rotate(-15 232 126)" fill="none" stroke="#f8cd84" strokeOpacity=".5" strokeDasharray="5 6"/>
      <g stroke="#121216" strokeWidth="4" strokeLinejoin="round">
        <g transform="rotate(14 240 126)">
          <rect x="165" y="47" width="164" height="175" rx="18" fill="#89522b"/>
          <rect x="165" y="40" width="164" height="175" rx="18" fill="#ff9826"/>
          <rect x="176" y="51" width="142" height="153" rx="11" stroke="#ffbf69" strokeWidth="2" fill="none"/>
        </g>
        <g transform="rotate(-10 210 120)">
          <rect x="128" y="38" width="164" height="176" rx="17" fill="#e99e4c"/>
          <rect x="128" y="31" width="164" height="176" rx="17" fill="url(#sheet)"/>
          <path d="M152 58H217" strokeWidth="9" strokeLinecap="round"/>
          <path d="M151 77H262" stroke="#dbcdb7" strokeWidth="2"/>
          {[94,129,164].map((y,i) => <g key={y} transform={`translate(151 ${y})`}>
            <rect width="20" height="20" rx="5" fill={i === 1 ? "#ff9b24" : "white"} strokeWidth="3"/>
            <path d={`M36 10H${i===2?89:109}`} strokeWidth="7" stroke="#484440" strokeLinecap="round"/>
          </g>)}
          <path d="M155 137l6 7 16-19" strokeLinecap="round" fill="none"/>
        </g>
        <g transform="translate(299 157) rotate(10)">
          <circle r="42" cy="5" fill="#338669" />
          <circle r="42" fill="#81e6b6" />
          <path d="M-19 0l13 13 24-27" strokeWidth="10" fill="none" strokeLinecap="round"/>
        </g>
        <g transform="translate(111 99) rotate(-14)">
          <rect x="-37" y="-26" width="74" height="54" rx="13" fill="#8270c9"/>
          <rect x="-37" y="-31" width="74" height="54" rx="13" fill="#c3b6ff"/>
          <path d="M-15 -13l-10 9 10 9M15 -13l10 9-10 9M4 -18l-8 28" strokeLinecap="round" fill="none"/>
        </g>
      </g>
      <use href="#spark" fill="#ffaf37" transform="translate(358 59) scale(1.4)"/>
      <use href="#spark" fill="#fff5d4" transform="translate(378 79) scale(.65)"/>
      <use href="#spark" fill="#ffaf37" transform="translate(89 181) scale(.8)"/>
      <path d="M92 53l-6-16m17 13 3-13m-27 26-13-7" stroke="#fff3ce" strokeWidth="4" strokeLinecap="round"/>
    </svg>
  );
}
