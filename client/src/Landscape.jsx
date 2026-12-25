// Each tree follows a ridge. A fixed sequence keeps the scenery still on re-render.
function Forest({ color, height, ridge }) {
  const points = Array.from({ length: 151 }, (_, i) => [i * 5, ridge(i * 5)])
  return <g fill={color}>
    <polygon points={points.join(' ') + ' 750,540 0,540'}/>
    {points.map(([x, y], i) => {
      const size = height * (0.4 + Math.sin(i * 73) ** 4)
      return <use key={i} href="#pine" transform={`translate(${x} ${y + 4}) scale(${size / 100})`}/>
    })}
  </g>
}

export default function Landscape() {
  return <svg className="scene" aria-hidden="true" viewBox="0 0 750 530" preserveAspectRatio="none">
    <defs>
      <path id="pine" d="M0-100 -8-72 -4-74 -14-52 -7-55 -19-30 -10-33 -24-5 -3-9 -3 1 3 1 3-9 23-5 10-33 18-30 7-55 14-52 4-74 8-72Z"/>
      <path id="star" d="M0-13Q1-1 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13"/>
      <path id="cloud" d="M0 0Q9-16 31-14C36-45 79-49 90-22Q115-28 126-9Q143-10 151 0Z"/>
      <linearGradient id="mountain" x2="0" y2="1">
        <stop stopColor="#ab9bea"/><stop offset="1" stopColor="#ece5ff"/>
      </linearGradient>
    </defs>
    <g fill="white" opacity=".73">
      <use href="#cloud" x="-30" y="154"/><use href="#cloud" transform="translate(602 190) scale(1.25)"/>
      <use href="#cloud" transform="translate(265 215) scale(.54)"/>
      <circle cx="435" cy="318" r="96" opacity=".5"/><circle cx="435" cy="318" r="80"/>
    </g>
    <g fill="#876af3">
      <use href="#star" x="156" y="93"/><use href="#star" x="380" y="51"/><use href="#star" x="612" y="110"/>
      <use href="#star" transform="translate(301 161) scale(.62)"/>
      <circle cx="595" cy="28" r="4"/><circle cx="205" cy="190" r="4"/>
    </g>
    <path d="M-10 240 C136 240 354 91 265 76 S231 281 484 107" fill="none" stroke="#7955df" strokeWidth="3" strokeDasharray="8 10" strokeLinecap="round"/>
    <g strokeLinejoin="round" strokeWidth="2">
      <path fill="#7150f5" d="M382 62 568 4 501 136 456 92Z"/>
      <path fill="#4125ac" d="M439 84 446 132 473 111 456 92 568 4Z"/>
      <path fill="#c1adff" d="M439 84 446 132 456 92 568 4Z"/>
      <path fill="#997dfa" d="M382 62 568 4 439 84Z"/>
    </g>
    <path fill="#d3c8fa" d="M0 281 112 222 208 285 253 265 351 317 409 300 472 325 637 222 750 279V530H0Z"/>
    <path fill="url(#mountain)" d="M0 198 81 235 103 231 176 286 205 278 346 361 405 340 451 354 580 279 614 286 750 205V530H0Z"/>
    <path fill="#ae9be9" d="M0 279Q150 322 216 356L402 404Q581 305 750 294V530H0Z"/>
    <path fill="#e8e1ff" d="M0 389H750V530H0Z"/>
    <Forest color="#9380d9" height={18} ridge={x => 417 - 105 * (x / 750) ** 2 + 6 * Math.sin(x / 55)}/>
    <Forest color="#7865c7" height={35} ridge={x => 326 + x * .26 + 10 * Math.sin(x / 60)}/>
    <Forest color="#5945aa" height={54} ridge={x => 554 - .25 * x + 8 * Math.cos(x / 49)}/>
    <Forest color="#392d7e" height={95} ridge={x => 543 - 135 * ((x - 390) / 390) ** 2}/>
  </svg>
}
