// Server component — no 'use client' needed.
// DottedMap runs on the server at render time; Next.js caches the output.
import DottedMap from 'dotted-map'

export default function WorldMapBackground() {
  // height controls dot density (rows of dots). 60 gives good detail without a huge DOM.
  // grid: 'diagonal' staggers alternate rows for the classic situation-room look.
  const map = new DottedMap({ height: 60, grid: 'diagonal' })
  const points = map.getPoints()
  const { width, height } = map.image // viewBox dimensions derived from the map data

  return (
    <div aria-hidden="true" className="world-map-bg">
      <div className="world-map-drift">
        {/*
         * preserveAspectRatio="xMidYMid slice" fills the container like CSS cover:
         * the map stretches to fill whichever dimension is larger, cropping the excess.
         * Because the drift wrapper is 112% of the viewport, the slight crop is invisible.
         * Dots inherit the brand gold via currentColor (set on the svg style below),
         * so the map always follows the design tokens. opacity 0.1 keeps them
         * atmospheric — present, never competing with text.
         */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
          style={{ opacity: 0.1, color: 'rgb(var(--gold-rgb))' }}
        >
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={0.28} fill="currentColor" />
          ))}
        </svg>
      </div>
      {/* Readability scrim — dims dots behind the central content column (CSS in globals) */}
      <div className="world-map-scrim" />
    </div>
  )
}
