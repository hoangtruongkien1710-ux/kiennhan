import type { ReactNode } from 'react';

// Hình minh hoạ (wireframe) cho từng bố cục. Màu dùng class: a = màu chính, b = trung tính, c = nhạt, img = khối ảnh
const R = (x: number, y: number, w: number, h: number, c = 'b', r = 2) => <rect x={x} y={y} width={w} height={h} rx={r} className={c} />;
const L = (x: number, y: number, w: number, c = 'b') => R(x, y, w, 3, c, 1.5);
const Hrt = (x: number, y: number, s = 1) => (
  <path className="a" transform={`translate(${x} ${y}) scale(${s})`} d="M0 3 C0 0 -5 0 -5 3 C-5 6 0 8 0 10 C0 8 5 6 5 3 C5 0 0 0 0 3Z" />
);
const Img = (x: number, y: number, w: number, h: number, r = 3) => (
  <g>
    {R(x, y, w, h, 'img', r)}
    <path className="mt" d={`M${x + w * 0.15} ${y + h * 0.8} L${x + w * 0.4} ${y + h * 0.45} L${x + w * 0.6} ${y + h * 0.65} L${x + w * 0.72} ${y + h * 0.52} L${x + w * 0.88} ${y + h * 0.8}Z`} />
    <circle className="mt" cx={x + w * 0.72} cy={y + h * 0.28} r={Math.min(w, h) * 0.08} />
  </g>
);
const Head = (y = 10) => (
  <g>
    {L(55, y, 50, 'a')}
    {L(65, y + 6, 30, 'c')}
  </g>
);

const T: Record<string, ReactNode> = {
  'sayings:rotate': (
    <g>{Hrt(80, 18)}{L(35, 42, 90, 'a')}{L(50, 50, 60)}<circle cx="66" cy="74" r="6" className="c" /><circle cx="94" cy="74" r="6" className="c" /></g>
  ),
  'sayings:marquee': (
    <g>{R(0, 36, 160, 28, 'c', 0)}{L(-10, 48, 44, 'a')}{Hrt(44, 45, 0.8)}{L(54, 48, 50, 'a')}{Hrt(114, 45, 0.8)}{L(124, 48, 44, 'a')}</g>
  ),
  'sayings:cards': (
    <g>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{R(14 + (i % 3) * 46, 18 + Math.floor(i / 3) * 34, 40, 28, 'c', 4)}{L(20 + (i % 3) * 46, 28 + Math.floor(i / 3) * 34, 28, 'a')}{L(20 + (i % 3) * 46, 35 + Math.floor(i / 3) * 34, 20)}</g>)}</g>
  ),
  'hero:fullscreen': (
    <g>
      {Img(0, 0, 160, 100, 0)}
      <rect x="0" y="0" width="160" height="100" className="veil" />
      {L(60, 34, 40, 'w')}
      {R(35, 42, 90, 12, 'w', 3)}
      {L(62, 60, 36, 'w')}
      {R(64, 70, 32, 8, 'a', 4)}
    </g>
  ),
  'hero:split': (
    <g>
      {L(12, 30, 30, 'a')}
      {R(12, 38, 60, 12, 'b', 3)}
      {L(12, 56, 50)}
      {L(12, 62, 44, 'c')}
      {R(12, 72, 30, 8, 'a', 4)}
      <path className="img" d="M96 90 V40 A24 24 0 0 1 144 40 V90 Z" />
      <path className="arch" d="M102 96 V46 A24 24 0 0 1 150 46 V96 Z" />
      <circle cx="96" cy="76" r="10" className="c" />
      {Hrt(96, 72, 0.7)}
    </g>
  ),
  'hero:polaroid': (
    <g>
      {R(45, 10, 70, 10, 'a', 3)}
      {L(62, 25, 36, 'c')}
      <g transform="rotate(-8 45 62)">{R(28, 40, 36, 42, 'w', 1)}{Img(31, 43, 30, 30, 1)}</g>
      <g>{R(62, 36, 36, 42, 'w', 1)}{Img(65, 39, 30, 30, 1)}</g>
      <g transform="rotate(9 115 62)">{R(96, 40, 36, 42, 'w', 1)}{Img(99, 43, 30, 30, 1)}</g>
    </g>
  ),
  'couple:side': (
    <g>
      {Head()}
      <circle cx="40" cy="50" r="18" className="img" />
      <circle cx="40" cy="50" r="22" className="ring" />
      <circle cx="120" cy="50" r="18" className="img" />
      <circle cx="120" cy="50" r="22" className="ring" />
      {Hrt(80, 44, 1.2)}
      {L(26, 80, 28, 'a')}
      {L(106, 80, 28, 'a')}
      {L(22, 87, 36, 'c')}
      {L(102, 87, 36, 'c')}
    </g>
  ),
  'couple:cards': (
    <g>
      {Head()}
      {R(22, 26, 54, 68, 'w', 4)}
      {Img(22, 26, 54, 42, 4)}
      {L(36, 74, 26, 'a')}
      {L(30, 82, 38, 'c')}
      {R(84, 26, 54, 68, 'w', 4)}
      {Img(84, 26, 54, 42, 4)}
      {L(98, 74, 26, 'a')}
      {L(92, 82, 38, 'c')}
      <circle cx="80" cy="48" r="9" className="w" />
      {Hrt(80, 43, 0.8)}
    </g>
  ),
  'counter:cards': (
    <g>
      {Head(8)}
      {R(50, 26, 60, 14, 'a', 3)}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>{R(14 + i * 22.5, 52, 18, 26, 'w', 3)}{R(14 + i * 22.5, 52, 18, 3, 'a', 1)}{R(18 + i * 22.5, 60, 10, 6, 'b', 1)}</g>
      ))}
      {L(55, 88, 50, 'c')}
    </g>
  ),
  'counter:minimal': (
    <g>
      {L(62, 16, 36, 'a')}
      {R(30, 28, 100, 30, 'a', 4)}
      {L(55, 66, 50, 'b')}
      {L(64, 76, 32, 'c')}
    </g>
  ),
  'counter:countdown': (
    <g>
      {Head(10)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>{R(22 + i * 30, 34, 26, 32, 'w', 3)}{R(22 + i * 30, 34, 26, 3, 'a', 1)}{R(27 + i * 30, 44, 16, 9, 'a', 1)}</g>
      ))}
      {L(45, 78, 70, 'c')}
    </g>
  ),
  'story:left': (
    <g>
      {R(10, 16, 56, 72, 'c', 4)}
      {Img(16, 10, 56, 72, 4)}
      {L(86, 24, 30, 'a')}
      {R(86, 32, 56, 8, 'b', 2)}
      {L(86, 48, 62)}{L(86, 55, 58)}{L(86, 62, 62)}{L(86, 69, 40)}
      {L(86, 80, 26, 'a')}
    </g>
  ),
  'story:right': (
    <g>
      {L(14, 24, 30, 'a')}
      {R(14, 32, 56, 8, 'b', 2)}
      {L(14, 48, 62)}{L(14, 55, 58)}{L(14, 62, 62)}{L(14, 69, 40)}
      {L(14, 80, 26, 'a')}
      {R(94, 16, 56, 72, 'c', 4)}
      {Img(88, 10, 56, 72, 4)}
    </g>
  ),
  'story:center': (
    <g>
      <circle cx="80" cy="26" r="15" className="img" />
      {R(50, 48, 60, 7, 'b', 2)}
      {L(30, 62, 100)}{L(36, 69, 88)}{L(30, 76, 100)}
      {L(66, 86, 28, 'a')}
    </g>
  ),
  'timeline:zigzag': (
    <g>
      {R(79, 4, 2, 92, 'a', 1)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx="80" cy={18 + i * 30} r="5" className="a" />
          {i % 2 === 0 ? R(20, 8 + i * 30, 50, 22, 'w', 3) : R(90, 8 + i * 30, 50, 22, 'w', 3)}
          {i % 2 === 0 ? Img(22, 10 + i * 30, 18, 18, 2) : Img(92, 10 + i * 30, 18, 18, 2)}
          {L(i % 2 === 0 ? 44 : 114, 14 + i * 30, 22, 'a')}
          {L(i % 2 === 0 ? 44 : 114, 21 + i * 30, 20, 'c')}
        </g>
      ))}
    </g>
  ),
  'timeline:horizontal': (
    <g>
      {Head(8)}
      {R(0, 36, 160, 2, 'a', 1)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={18 + i * 42} cy="37" r="5" className="a" />
          {R(6 + i * 42, 46, 36, 44, 'w', 3)}
          {Img(6 + i * 42, 46, 36, 20, 3)}
          {L(10 + i * 42, 72, 20, 'a')}
          {L(10 + i * 42, 79, 26, 'c')}
        </g>
      ))}
    </g>
  ),
  'timeline:cards': (
    <g>
      {R(22, 6, 2, 90, 'a', 1)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx="23" cy={18 + i * 29} r="5" className="a" />
          {R(36, 7 + i * 29, 114, 24, 'w', 3)}
          {Img(36, 7 + i * 29, 36, 24, 3)}
          {L(80, 13 + i * 29, 30, 'a')}
          {L(80, 21 + i * 29, 56, 'c')}
        </g>
      ))}
    </g>
  ),
  'gallery:masonry': (
    <g>
      {Head(4)}
      {Img(10, 20, 44, 40)}{Img(10, 64, 44, 30)}
      {Img(58, 20, 44, 26)}{Img(58, 50, 44, 44)}
      {Img(106, 20, 44, 46)}{Img(106, 70, 44, 24)}
    </g>
  ),
  'gallery:polaroid': (
    <g>
      {Head(4)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`rotate(${[-6, 4, -3, 7][i]} ${24 + i * 38} 58)`}>
          {R(8 + i * 38, 30, 32, 40, 'w', 1)}
          {Img(11 + i * 38, 33, 26, 26, 1)}
          {R(20 + i * 38 - 2, 27, 14, 5, 'c', 1)}
        </g>
      ))}
    </g>
  ),
  'gallery:carousel': (
    <g>
      {Head(4)}
      {Img(-14, 28, 40, 54)}{Img(30, 36, 40, 54)}{Img(74, 28, 40, 54)}{Img(118, 36, 40, 54)}
      <path className="a" d="M150 58 l6 4 l-6 4z" />
    </g>
  ),
  'quote:elegant': (
    <g>
      <text x="80" y="38" textAnchor="middle" className="qt">“</text>
      {L(30, 46, 100)}{L(38, 54, 84)}{L(48, 62, 64)}
      {Hrt(80, 70, 0.6)}
      {L(64, 86, 32, 'a')}
    </g>
  ),
  'quote:handwritten': (
    <g>
      {Img(0, 0, 160, 100, 0)}
      <rect x="0" y="0" width="160" height="100" className="veil" />
      <path className="wl" d="M30 44 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0" />
      <path className="wl" d="M40 58 q10 -8 20 0 t20 0 t20 0 t20 0" />
      {L(62, 72, 36, 'w')}
    </g>
  ),
  'letter:envelope': (
    <g>
      {Head(6)}
      {R(42, 32, 76, 52, 'a', 4)}
      <path className="c" d="M42 34 L80 62 L118 34Z" />
      <circle cx="80" cy="62" r="7" className="seal" />
    </g>
  ),
  'letter:paper': (
    <g>
      {Head(6)}
      {R(30, 26, 100, 70, 'w', 3)}
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="34" x2="126" y1={40 + i * 10} y2={40 + i * 10} className="ln" />)}
      {L(38, 33, 26, 'a')}
      {L(38, 46, 80)}{L(38, 56, 76)}{L(38, 66, 82)}
      {L(96, 84, 26, 'a')}
    </g>
  ),
  'bucket:checklist': (
    <g>
      {Head(6)}
      {R(40, 24, 80, 4, 'c', 2)}{R(40, 24, 48, 4, 'a', 2)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {R(30, 34 + i * 15, 100, 12, 'w', 3)}
          <circle cx="38" cy={40 + i * 15} r="3.5" className={i % 2 ? 'ring' : 'a'} />
          {L(46, 38.5 + i * 15, 50 + (i % 3) * 10)}
        </g>
      ))}
    </g>
  ),
  'bucket:grid': (
    <g>
      {Head(4)}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          {R(14 + (i % 3) * 46, 26 + Math.floor(i / 3) * 36, 40, 32, 'w', 3)}
          <circle cx={34 + (i % 3) * 46} cy={36 + Math.floor(i / 3) * 36} r="5" className="c" />
          {L(22 + (i % 3) * 46, 46 + Math.floor(i / 3) * 36, 24)}
          {R(26 + (i % 3) * 46, 52 + Math.floor(i / 3) * 36, 16, 3, i % 2 ? 'b' : 'a', 1.5)}
        </g>
      ))}
    </g>
  ),
  'video:framed': (
    <g>
      {Head(6)}
      {R(28, 24, 104, 64, 'w', 5)}
      {R(32, 28, 96, 56, 'img', 3)}
      <circle cx="80" cy="56" r="11" className="a" />
      <path className="w" d="M77 50 l9 6 l-9 6z" />
    </g>
  ),
  'video:phone': (
    <g>{R(18, 10, 40, 80, 'w', 7)}{R(22, 16, 32, 68, 'img', 4)}<circle cx="38" cy="50" r="8" className="a" /><path className="w" d="M35 46 l8 4 l-8 4z" />{R(72, 28, 60, 8, 'a', 2)}{L(72, 46, 66)}{L(72, 53, 60)}{L(72, 60, 64)}</g>
  ),
  'videos:grid': (
    <g>{Head(4)}{R(10, 24, 44, 28, 'img', 3)}{R(58, 24, 28, 50, 'img', 3)}{R(90, 24, 28, 50, 'img', 3)}{R(122, 24, 28, 28, 'img', 3)}{R(10, 56, 44, 28, 'img', 3)}{R(122, 56, 28, 28, 'img', 3)}{[[32, 38], [72, 49], [104, 49], [136, 38], [32, 70], [136, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" className="a" />)}</g>
  ),
  'videos:reels': (
    <g>{Head(2)}{[0, 1, 2, 3].map((i) => <g key={i}>{R(10 + i * 37, 18, 33, 62, 'img', 5)}<circle cx={26.5 + i * 37} cy="49" r="6" className="a" /></g>)}<circle cx="64" cy="90" r="5" className="w" /><circle cx="96" cy="90" r="5" className="w" /></g>
  ),
  'videos:playlist': (
    <g>{Head(2)}{R(10, 18, 92, 56, 'img', 4)}<circle cx="56" cy="46" r="9" className="a" />{[0, 1, 2].map((i) => <g key={i}>{R(108, 18 + i * 20, 22, 16, 'img', 2)}{L(134, 22 + i * 20, 18)}{L(134, 28 + i * 20, 12, 'c')}</g>)}{L(10, 84, 60)}</g>
  ),
  'poem:paper': (
    <g>{R(34, 8, 92, 86, 'w', 3)}{R(60, 14, 40, 7, 'a', 2)}{[0, 1, 2, 3].map((i) => <g key={i}>{L(52, 30 + i * 6, 56 - (i % 2) * 8, 'c')}</g>)}{[0, 1, 2].map((i) => <g key={i}>{L(52, 62 + i * 6, 50 - (i % 2) * 10, 'c')}</g>)}</g>
  ),
  'poem:typewriter': (
    <g>{R(24, 10, 112, 80, 'w', 4)}{R(54, 18, 52, 6, 'a', 2)}{L(36, 38, 88)}{L(36, 46, 70)}{L(36, 54, 40)}<rect x="78" y="52" width="2" height="8" className="a" /></g>
  ),
  'poem:photo': (
    <g>{Img(0, 0, 160, 100, 0)}<rect width="160" height="100" className="veil" />{R(54, 22, 52, 7, 'w', 2)}{L(40, 42, 80, 'w')}{L(46, 50, 68, 'w')}{L(42, 58, 76, 'w')}{L(54, 74, 52, 'w')}</g>
  ),
  'poem:acrostic': (
    <g>{R(52, 10, 56, 7, 'a', 2)}{[0, 1, 2, 3, 4].map((i) => <g key={i}>{R(24, 26 + i * 14, 10, 11, 'a', 2)}{L(38, 29 + i * 14, 60 + (i % 2) * 20, 'c')}</g>)}</g>
  ),
  'memory:default': (
    <g>{Head(4)}{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}>{R(14 + (i % 4) * 34, 24 + Math.floor(i / 4) * 36, 30, 32, i === 1 || i === 6 ? 'w' : 'a', 4)}{i === 1 || i === 6 ? Hrt(29 + (i % 4) * 34, 36 + Math.floor(i / 4) * 36, 1) : null}</g>)}</g>
  ),
  'quiz:default': (
    <g>{R(26, 10, 108, 80, 'w', 6)}{R(36, 18, 88, 5, 'c', 2)}{R(36, 18, 40, 5, 'a', 2)}{L(40, 34, 70, 'b')}{[0, 1, 2].map((i) => <g key={i}>{R(36, 46 + i * 14, 88, 11, i === 1 ? 'a' : 'c', 5)}</g>)}</g>
  ),
  'catch:default': (
    <g>{Head(4)}{R(14, 22, 132, 70, 'w', 5)}{Hrt(40, 34, 1.3)}{Hrt(86, 52, 1)}{Hrt(116, 38, 1.4)}{Hrt(62, 72, 0.9)}{R(60, 82, 40, 7, 'a', 3)}</g>
  ),
  'duocaro:default': (
    <g>{Array.from({ length: 25 }, (_, i) => <g key={i}>{R(40 + (i % 5) * 16, 10 + Math.floor(i / 5) * 16, 15, 15, 'w', 2)}{i % 6 === 0 ? Hrt(47.5 + (i % 5) * 16, 13 + Math.floor(i / 5) * 16, 0.9) : i === 7 || i === 11 || i === 13 ? <circle cx={47.5 + (i % 5) * 16} cy={17.5 + Math.floor(i / 5) * 16} r="4" className="b" /> : null}</g>)}</g>
  ),
  'duomemory:default': (
    <g>{R(14, 6, 60, 12, 'a', 6)}{R(86, 6, 60, 12, 'c', 6)}{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}>{R(18 + (i % 4) * 32, 26 + Math.floor(i / 4) * 35, 28, 31, i === 2 || i === 5 ? 'w' : 'a', 4)}{i === 2 || i === 5 ? Hrt(32 + (i % 4) * 32, 37 + Math.floor(i / 4) * 35, 1) : null}</g>)}</g>
  ),
  'duowheel:default': (
    <g>
      {[44, 116].map((x) => <g key={x}>
        {R(x - 32, 8, 64, 84, 'w', 7)}
        <circle cx={x} cy="46" r="25" className="c" />
        <path className="a" d={`M${x} 46 L${x} 21 A25 25 0 0 1 ${x + 25} 46Z M${x} 46 L${x} 71 A25 25 0 0 1 ${x - 25} 46Z`} />
        <circle cx={x} cy="46" r="6" className="w" />{L(x - 20, 80, 40)}
      </g>)}
    </g>
  ),
  'karaoke:singer': (
    <g>{R(30, 8, 100, 10, 'w', 5)}{R(30, 24, 30, 9, 'a', 4)}{R(64, 24, 30, 9, 'c', 4)}{R(98, 24, 32, 9, 'c', 4)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{R(18 + (i % 2) * 64, 42 + Math.floor(i / 2) * 18, 60, 14, 'w', 4)}{Hrt(26 + (i % 2) * 64, 46 + Math.floor(i / 2) * 18, 0.6)}{L(34 + (i % 2) * 64, 47 + Math.floor(i / 2) * 18, 34)}</g>)}</g>
  ),
  'karaoke:author': (
    <g>{R(30, 8, 100, 10, 'w', 5)}{R(30, 24, 30, 9, 'c', 4)}{R(64, 24, 30, 9, 'a', 4)}{R(98, 24, 32, 9, 'c', 4)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{R(18 + (i % 2) * 64, 42 + Math.floor(i / 2) * 18, 60, 14, 'w', 4)}{Hrt(26 + (i % 2) * 64, 46 + Math.floor(i / 2) * 18, 0.6)}{L(34 + (i % 2) * 64, 47 + Math.floor(i / 2) * 18, 34)}</g>)}</g>
  ),
  'wheel:default': (
    <g>
      <circle cx="80" cy="52" r="38" className="c" />
      <path className="a" d="M80 52 L80 14 A38 38 0 0 1 106.9 25.1Z M80 52 L118 52 A38 38 0 0 1 106.9 78.9Z M80 52 L80 90 A38 38 0 0 1 53.1 78.9Z M80 52 L42 52 A38 38 0 0 1 53.1 25.1Z" />
      <circle cx="80" cy="52" r="10" className="w" />{Hrt(80, 47, 1)}
      <path className="b" d="M74 6 H86 L80 18Z" />
    </g>
  ),
  'whack:default': (
    <g>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <g key={i}>{R(41 + (i % 3) * 27, 11 + Math.floor(i / 3) * 27, 24, 24, 'c', 12)}{i === 1 || i === 5 || i === 6 ? Hrt(53 + (i % 3) * 27, 17 + Math.floor(i / 3) * 27, 1.2) : null}</g>)}</g>
  ),
  'sequence:default': (
    <g>{R(44, 14, 34, 34, 'a', 7)}{R(82, 14, 34, 34, 'c', 7)}{R(44, 52, 34, 34, 'c', 7)}{R(82, 52, 34, 34, 'b', 7)}</g>
  ),
  'odd:default': (
    <g>{Array.from({ length: 12 }, (_, i) => <g key={i}>{i === 6 ? R(36 + (i % 4) * 24, 16 + Math.floor(i / 4) * 24, 16, 16, 'a', 8) : Hrt(44 + (i % 4) * 24, 18 + Math.floor(i / 4) * 24, 1.2)}</g>)}</g>
  ),
  'scratch:default': (
    <g>{Head(4)}{[0, 1, 2].map((i) => <g key={i}>{R(10 + i * 50, 28, 44, 52, i === 0 ? 'w' : 'c', 5)}{i === 0 ? <g>{Hrt(32, 48, 1.2)}{L(18, 64, 28, 'a')}</g> : null}</g>)}</g>
  ),
  'ask:default': (
    <g>{R(30, 14, 100, 10, 'b', 3)}{R(34, 44, 40, 18, 'a', 9)}{R(96, 36, 28, 12, 'c', 6)}{L(56, 76, 48, 'c')}</g>
  ),
  'puzzle:slide': (
    <g>{Head(2)}{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}>{R(40 + (i % 3) * 27, 16 + Math.floor(i / 3) * 27, 25, 25, i % 2 ? 'img' : 'a', 3)}</g>)}{R(40 + 2 * 27, 16 + 2 * 27, 25, 25, 'c', 3)}</g>
  ),
  'puzzle:swap': (
    <g>{Head(2)}{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <g key={i}>{R(40 + (i % 3) * 27, 16 + Math.floor(i / 3) * 27, 25, 25, i === 4 ? 'a' : 'img', 3)}</g>)}<path className="ring" d="M120 40 l10 -8 l0 6 M130 70 l-10 8 l0 -6" fill="none" /></g>
  ),
  'timeline:years': (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {R(10, 10 + i * 30, 40, 12, 'c', 2)}{R(10, 12 + i * 30, 30, 8, 'a', 2)}
          {Img(60, 8 + i * 30, 30, 22, 3)}
          {L(98, 12 + i * 30, 40, 'a')}{L(98, 19 + i * 30, 48, 'c')}{L(98, 25 + i * 30, 36, 'c')}
          <line x1="8" x2="152" y1={34 + i * 30} y2={34 + i * 30} className="ln" />
        </g>
      ))}
    </g>
  ),
  'timeline:steps': (
    <g>
      {Head(4)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {R(10 + i * 50, 24, 44, 68, 'w', 4)}
          {R(14 + i * 50, 28, 14, 8, 'a', 2)}
          {Img(14 + i * 50, 40, 36, 22, 3)}
          {L(14 + i * 50, 68, 26, 'a')}{L(14 + i * 50, 75, 34, 'c')}{L(14 + i * 50, 81, 30, 'c')}
        </g>
      ))}
    </g>
  ),
  'timeline:stack': (
    <g>
      {Head(2)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {R(16 + i * 4, 20 + i * 14, 128 - i * 8, 40, i === 2 ? 'w' : 'c', 5)}
          {i === 2 ? <g>{Img(20, 50, 44, 28, 3)}{L(72, 54, 30, 'a')}{L(72, 62, 60, 'c')}{L(72, 69, 50, 'c')}</g> : null}
        </g>
      ))}
    </g>
  ),
  'gallery:grid': (
    <g>
      {Head(4)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => Img(12 + (i % 4) * 36, 24 + Math.floor(i / 4) * 36, 32, 32, 3))}
    </g>
  ),
  'gallery:mosaic': (
    <g>
      {Head(4)}
      {Img(10, 22, 70, 46)}{Img(84, 22, 30, 22)}{Img(118, 22, 32, 46)}
      {Img(84, 48, 30, 20)}{Img(10, 72, 40, 22)}{Img(54, 72, 50, 22)}{Img(108, 72, 42, 22)}
    </g>
  ),
  'gallery:filmstrip': (
    <g>
      {Head(2)}
      {Img(22, 18, 116, 52, 4)}
      {[0, 1, 2, 3, 4].map((i) => R(22 + i * 24, 74, 20, 18, i === 1 ? 'a' : 'img', 3))}
    </g>
  ),
  'video:cinema': (
    <g>
      <rect width="160" height="100" fill="#2a1622" />
      {R(58, 10, 44, 5, 'a', 2)}
      {R(24, 24, 112, 62, 'img', 4)}
      <circle cx="80" cy="55" r="12" className="w" />
      <path className="a" d="M76 48 l11 7 l-11 7z" />
    </g>
  ),
  'video:split': (
    <g>
      {R(10, 24, 74, 52, 'img', 4)}
      <circle cx="47" cy="50" r="10" className="a" />
      <path className="w" d="M44 45 l9 5 l-9 5z" />
      {R(94, 26, 46, 8, 'a', 2)}
      {L(94, 42, 52)}{L(94, 49, 48)}{L(94, 56, 52)}{L(94, 63, 34)}
    </g>
  ),
  'slider:fade': (
    <g>
      {Img(0, 22, 160, 60, 0)}
      {Head(4)}
      <circle cx="12" cy="52" r="7" className="w" /><circle cx="148" cy="52" r="7" className="w" />
      {L(14, 70, 40, 'w')}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={68 + i * 8} cy="90" r="2.5" className={i === 1 ? 'a' : 'c'} />)}
    </g>
  ),
  'slider:cards': (
    <g>
      {Head(4)}
      <g opacity=".55">{Img(4, 30, 40, 48, 4)}{Img(116, 30, 40, 48, 4)}</g>
      {Img(40, 22, 80, 62, 5)}
      {L(52, 74, 36, 'w')}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={68 + i * 8} cy="92" r="2.5" className={i === 1 ? 'a' : 'c'} />)}
    </g>
  ),
  'stats:cards': (
    <g>{Head(6)}{[0, 1, 2, 3].map((i) => <g key={i}>{R(10 + i * 37, 30, 33, 52, 'w', 4)}<circle cx={26.5 + i * 37} cy="43" r="6" className="c" />{R(16 + i * 37, 54, 21, 9, 'a', 2)}{L(16 + i * 37, 70, 21, 'c')}</g>)}</g>
  ),
  'stats:inline': (
    <g>{Head(6)}{[0, 1, 2].map((i) => <g key={i}>{R(14 + i * 48, 38, 38, 20, 'a', 3)}{L(18 + i * 48, 66, 30, 'c')}{i ? <rect x={10 + i * 48} y="36" width="1" height="42" className="c" /> : null}</g>)}</g>
  ),
  'reasons:cards': (
    <g>{Head(4)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{R(10 + (i % 3) * 49, 24 + Math.floor(i / 3) * 37, 45, 33, 'w', 3)}{R(14 + (i % 3) * 49, 28 + Math.floor(i / 3) * 37, 14, 7, 'c', 2)}{L(14 + (i % 3) * 49, 42 + Math.floor(i / 3) * 37, 34)}{L(14 + (i % 3) * 49, 48 + Math.floor(i / 3) * 37, 26, 'c')}</g>)}</g>
  ),
  'reasons:notes': (
    <g>{Head(4)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`rotate(${[-4, 3, -2, 4, -3, 2][i]} ${32 + (i % 3) * 49} ${40 + Math.floor(i / 3) * 37})`}>{R(10 + (i % 3) * 49, 24 + Math.floor(i / 3) * 37, 44, 32, ['c', 'img', 'c'][i % 3], 1)}{L(14 + (i % 3) * 49, 36 + Math.floor(i / 3) * 37, 32, 'b')}{L(14 + (i % 3) * 49, 43 + Math.floor(i / 3) * 37, 24, 'b')}</g>)}</g>
  ),
  'chat:bubbles': (
    <g>{R(40, 6, 80, 90, 'w', 8)}{R(40, 6, 80, 12, 'a', 6)}{R(46, 26, 40, 12, 'c', 6)}{R(74, 44, 40, 12, 'a', 6)}{R(46, 62, 50, 12, 'c', 6)}{R(84, 80, 30, 10, 'a', 5)}</g>
  ),
  'chat:wall': (
    <g>{Head(4)}{[0, 1, 2].map((i) => <g key={i}>{R(10 + i * 50, 24 + (i % 2) * 8, 44, 40 + (i % 2) * 14, 'w', 3)}{R(10 + i * 50, 24 + (i % 2) * 8, 44, 3, 'a', 1)}{L(15 + i * 50, 36 + (i % 2) * 8, 34)}{L(15 + i * 50, 43 + (i % 2) * 8, 28, 'c')}</g>)}</g>
  ),
  'places:cards': (
    <g>{Head(4)}{[0, 1, 2].map((i) => <g key={i}>{R(10 + i * 50, 24, 44, 66, 'w', 4)}{Img(10 + i * 50, 24, 44, 34, 4)}<circle cx={40 + i * 50} cy="32" r="4" className="a" />{L(15 + i * 50, 66, 30, 'a')}{L(15 + i * 50, 74, 34, 'c')}</g>)}</g>
  ),
  'places:ticket': (
    <g>{Head(2)}{[0, 1, 2].map((i) => <g key={i}>{R(14, 20 + i * 26, 132, 22, 'w', 4)}<line x1="112" x2="112" y1={22 + i * 26} y2={40 + i * 26} stroke="#f2d4dd" strokeDasharray="2 2" />{L(20, 26 + i * 26, 40, 'a')}{L(20, 33 + i * 26, 70, 'c')}{R(118, 26 + i * 26, 22, 10, 'img', 2)}</g>)}</g>
  ),
  'playlist:vinyl': (
    <g>{Head(4)}{[0, 1, 2].map((i) => <g key={i}><circle cx={30 + i * 50} cy="52" r="19" fill="#2c2c2c" /><circle cx={30 + i * 50} cy="52" r="7" className="a" />{L(18 + i * 50, 78, 24)}{L(22 + i * 50, 85, 16, 'c')}</g>)}</g>
  ),
  'playlist:list': (
    <g>{Head(4)}{[0, 1, 2, 3].map((i) => <g key={i}>{R(14, 22 + i * 18, 132, 15, 'w', 3)}{R(18, 24 + i * 18, 11, 11, 'img', 2)}{L(34, 26 + i * 18, 40)}{L(34, 32 + i * 18, 26, 'c')}<circle cx="136" cy={29.5 + i * 18} r="4" className="a" /></g>)}</g>
  ),
  'flip:flip': (
    <g>{Head(4)}{[0, 1, 2].map((i) => <g key={i}>{R(10 + i * 50, 26, 44, 64, i === 1 ? 'w' : 'a', 5)}{i === 1 ? <g>{L(15 + i * 50, 50, 34)}{L(15 + i * 50, 58, 28, 'c')}{L(15 + i * 50, 66, 32, 'c')}</g> : <g>{Hrt(32 + i * 50, 48, 1.2)}{R(18 + i * 50, 72, 28, 4, 'w', 2)}</g>}</g>)}</g>
  ),
  'banner:cover': (
    <g>{Img(0, 0, 160, 100, 0)}<rect width="160" height="100" className="veil" />{R(30, 36, 100, 14, 'w', 3)}{L(52, 58, 56, 'w')}{R(64, 70, 32, 9, 'a', 4)}</g>
  ),
  'banner:card': (
    <g>{Img(0, 0, 160, 100, 0)}{R(78, 14, 70, 72, 'w', 5)}{R(86, 24, 40, 8, 'a', 2)}{L(86, 42, 54)}{L(86, 49, 50)}{L(86, 56, 40)}{R(86, 68, 26, 8, 'a', 4)}</g>
  ),
  'richtext:center': (
    <g>{L(60, 16, 40, 'a')}{R(36, 26, 88, 10, 'b', 3)}{L(30, 50, 100)}{L(34, 58, 92)}{L(30, 66, 100)}{L(40, 74, 80)}</g>
  ),
  'richtext:columns': (
    <g>{L(14, 14, 40, 'a')}{R(14, 22, 80, 10, 'b', 3)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{L(14, 44 + i * 8, 62)}{L(86, 44 + i * 8, 58)}</g>)}</g>
  ),
  'faq:accordion': (
    <g>{Head(4)}{[0, 1, 2, 3].map((i) => <g key={i}>{R(24, 24 + i * 19, 112, i === 1 ? 30 : 15, 'w', 3)}{L(30, 29 + i * 19, 60)}{i === 1 ? <g>{L(30, 40, 90, 'c')}{L(30, 46, 70, 'c')}</g> : null}<text x="128" y={34 + i * 19} className="qt" style={{ fontSize: 12 }}>+</text></g>)}</g>
  ),
  'faq:cards': (
    <g>{Head(4)}{[0, 1, 2, 3].map((i) => <g key={i}>{R(12 + (i % 2) * 70, 24 + Math.floor(i / 2) * 36, 66, 32, 'w', 3)}{R(12 + (i % 2) * 70, 24 + Math.floor(i / 2) * 36, 2.5, 32, 'a', 1)}{L(20 + (i % 2) * 70, 31 + Math.floor(i / 2) * 36, 40, 'a')}{L(20 + (i % 2) * 70, 40 + Math.floor(i / 2) * 36, 50, 'c')}</g>)}</g>
  ),
  'divider:hearts': <g>{R(10, 49, 50, 1.5, 'c', 1)}{R(100, 49, 50, 1.5, 'c', 1)}{Hrt(68, 44, 0.9)}{Hrt(80, 44, 0.9)}{Hrt(92, 44, 0.9)}</g>,
  'divider:wave': <g><path className="c" d="M0 50 Q20 36 40 50 T80 50 T120 50 T160 50 V100 H0Z" /><path className="a" opacity=".4" d="M0 56 Q20 70 40 56 T80 56 T120 56 T160 56 V100 H0Z" /></g>,
  'divider:line': <g>{R(10, 49, 62, 1.5, 'c', 1)}{R(88, 49, 62, 1.5, 'c', 1)}{Hrt(80, 44, 1)}</g>,
  'divider:space': <g><path className="ring" d="M60 38 H100 M60 62 H100 M80 38 V62" />{L(68, 48, 24, 'c')}</g>,
  'timeline:polaroid': (
    <g>{Head(2)}<path className="ring" d="M6 30 Q40 44 80 30 T154 30" fill="none" />{[0, 1, 2].map((i) => <g key={i} transform={`rotate(${[-6, 4, -3][i]} ${28 + i * 52} 58)`}>{R(8 + i * 52, 36, 40, 50, 'w', 1)}{Img(11 + i * 52, 39, 34, 34, 1)}{L(14 + i * 52, 78, 24, 'a')}</g>)}</g>
  ),
  'gallery:scrapbook': (
    <g>{Head(2)}{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`rotate(${[-5, 4, -3, 6, -4][i]} ${[34, 80, 126, 56, 104][i]} ${[44, 40, 46, 76, 74][i]})`}>{R([14, 60, 106, 34, 84][i], [24, 20, 26, 58, 56][i], 40, 34, 'w', 1)}{Img([16, 62, 108, 36, 86][i], [26, 22, 28, 60, 58][i], 36, 24, 1)}{R([28, 74, 120, 48, 98][i], [21, 17, 23, 55, 53][i], 12, 5, 'c', 1)}</g>)}</g>
  ),
  'kiss:button': (
    <g>{Head(6)}<circle cx="80" cy="58" r="22" className="a" />{Hrt(80, 48, 2)}{R(56, 86, 48, 6, 'c', 3)}</g>
  ),
  'footer:default': (
    <g>
      {Hrt(80, 18, 1.5)}
      {R(42, 40, 76, 12, 'a', 3)}
      {L(40, 60, 80, 'c')}
      {L(55, 74, 50)}
      {L(65, 84, 30, 'c')}
    </g>
  ),
};

export function Thumb({ type, variant }: { type: string; variant: string }) {
  return (
    <svg className="thumb" viewBox="0 0 160 100" aria-hidden>
      <rect width="160" height="100" className="bg" />
      {T[`${type}:${variant}`] ?? L(40, 48, 80)}
    </svg>
  );
}
