// 배경에 떠다니는 단색 큐브. 브랜드 배너의 큐브를 그라데이션 없이 세 면 색으로만 그린다.
const CUBES = [
  { left: '6%', top: '9%', size: 34, delay: '0s', duration: '14s' },
  { left: '84%', top: '6%', size: 26, delay: '-4s', duration: '17s' },
  { left: '90%', top: '44%', size: 44, delay: '-8s', duration: '19s' },
  { left: '-3%', top: '58%', size: 52, delay: '-2s', duration: '21s' },
  { left: '72%', top: '82%', size: 30, delay: '-11s', duration: '16s' },
];

export function FloatingCubes() {
  return (
    <div className="cb-cubes" aria-hidden="true">
      {CUBES.map(cube => (
        <svg
          key={`${cube.left}-${cube.top}`}
          viewBox="0 0 64 64"
          className="cb-cube"
          style={{
            left: cube.left,
            top: cube.top,
            width: cube.size,
            height: cube.size,
            animationDelay: cube.delay,
            animationDuration: cube.duration,
          }}
        >
          <polygon points="32,4 58,19 32,34 6,19" fill="#bfefff" />
          <polygon points="6,19 32,34 32,62 6,47" fill="#3fb8f0" />
          <polygon points="32,34 58,19 58,47 32,62" fill="#1f5fc8" />
        </svg>
      ))}
    </div>
  );
}
