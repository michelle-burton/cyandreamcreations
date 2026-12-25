import { useEffect, useState } from 'react'
import dream from '../assets/story/dream.webp'
import bloom from '../assets/story/bloom.webp'
import radiance from '../assets/story/radiance.webp'
import reflection from '../assets/story/reflection.webp'
import './StorySection.css'

const cycle = [
  { label: 'Dream', image: dream, color: '#71ceff', line: 'It starts with a crescent moon in my sketchbook.' },
  { label: 'Become', image: bloom, color: '#ee8aff', line: 'Bead by bead, the sketch takes shape.' },
  { label: 'Illuminate', image: radiance, color: '#ffba43', line: 'I turn the crystal until a rainbow finds the wall.' },
  { label: 'Reflect', image: reflection, color: '#91ebff', line: 'I set my tools down and watch the colors move.' },
]

// Position, scale, angle and time offset on the stone and the worktable.
const prisms = [
  [94, 10, 0.8, 22, -1], [96, 22, 0.55, 24, -3.3], [93, 33, 1, 18, -5],
  [96, 47, 0.7, -13, -2], [92, 62, 0.9, 96, -3], [96, 68, 1.1, 102, -4],
  [55, 73, 0.6, 80, -1.5], [60, 89, 1.2, 62, -0.5], [50, 91, 0.7, 63, -4.7],
  [78, 83, 0.85, 68, -2.5], [72, 93, 0.6, 86, -5.2],
]

function Worktable() {
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPaused(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  return (
    <div className="story-window" data-paused={paused}>
      <div className="story-table" aria-hidden="true">
        <div className="stone-light">
          {prisms.map(([x, y, size, angle, offset]) => (
            <i key={y} style={{ left: x + '%', top: y + '%', fontSize: size + 'em',
              rotate: angle + 'deg', animationDelay: offset + 's' }} />
          ))}
        </div>
        <span className="story-candle" />
        <svg className="story-tea" viewBox="0 0 100 160" fill="none">
          <defs>
            <linearGradient id="tea-wisp" x2="0%" y2="100%">
              <stop stopColor="white" stopOpacity="0" />
              <stop offset=".8" stopColor="#ffe8ce" stopOpacity=".5" />
              <stop offset="1" stopColor="#ffefdf" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g stroke="url(#tea-wisp)" strokeWidth="4">
            <path d="M50 160 C80 117 17 110 51 74 S83 38 46 0" />
            <path d="M36 160 C52 119 85 114 48 89 S16 55 68 0" />
          </g>
        </svg>
        <span className="story-glint" />
        <span className="story-glint" style={{ left: '64%', top: '83%', animationDelay: '-2.8s' }} />
        <span className="story-glint" style={{ left: '81.8%', top: '72%', animationDelay: '-1.4s' }} />
      </div>
      <button className="lake-pause" type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Play dancing light' : 'Pause dancing light'}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d={paused ? 'M6 3L21 12 6 21Z' : 'M6 4h4v16H6zM14 4h4v16h-4z'} />
        </svg>
      </button>
    </div>
  )
}

function StoryCards() {
  const [selected, setSelected] = useState(null)
  const [preview, setPreview] = useState(null)
  const active = preview ?? selected
  return (
    <section className="story-cycle" aria-label="The Cyan Dream cycle">
      <blockquote aria-live="polite" aria-atomic="true">
        <span key={active?.label ?? 'intro'}>“{active?.line ?? 'Every cozy corner deserves something that glows.'}”</span>
      </blockquote>
      <div className="story-cards">
        {cycle.map(card => (
          <button key={card.label} type="button" aria-pressed={selected === card}
            className="story-card" data-lit={active === card} style={{ '--aura': card.color }}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setPreview(card) }}
            onPointerLeave={() => setPreview(null)}
            onFocus={event => { if (event.target.matches(':focus-visible')) setPreview(card) }}
            onBlur={() => setPreview(null)}
            onClick={() => {
              setPreview(null)
              setSelected(selected === card ? null : card)
            }}>
            <span><img src={card.image} alt="" width="550" height="770" /></span>
            {card.label}
          </button>
        ))}
      </div>
      <a href="/">Enter the Oracle <span aria-hidden="true">↗</span></a>
    </section>
  )
}

export default function StorySection() {
  return (
    <section id="story" aria-labelledby="story-title">
      <div className="story-hero">
        <Worktable />
        <div className="story-copy">
          <p className="story-kicker">Our Story</p>
          <h1 id="story-title">It began with<br /><em>a little light.</em></h1>
          <p>Cyan Dream began with late nights, warm tea, and a fascination with the way a single crystal could scatter rainbows across a room.</p>
          <p>Today, I make sun catchers by hand for people who pause to watch the light change.</p>
        </div>
      </div>
      <StoryCards />
    </section>
  )
}
