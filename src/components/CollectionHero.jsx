import { useEffect, useRef, useState } from 'react'
import film from '../assets/collection/radiance-loop.mp4'
import still from '../assets/collection/radiance-still.webp'

// Position, length, angle and phase for each refraction on the stone.
const facets = [
  [73, 14, 0.86, 33, 0.08], [82, 26, 0.51, 28, 0.14],
  [56, 38, 0.67, -34, 0.42], [78, 49, 1.13, -36, 0.51],
  [88, 53, 0.38, -30, 0.63], [62, 62, 0.48, 30, 0.75],
  [70, 74, 0.96, 41, 0.86], [34, 80, 0.56, -34, 0.39],
  [81, 90, 0.66, -29, 0.57],
]

export default function CollectionHero() {
  const movie = useRef(null)
  const stone = useRef(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const changed = () => setPaused(motion.matches)
    motion.addEventListener('change', changed)
    return () => motion.removeEventListener('change', changed)
  }, [])

  useEffect(() => {
    const video = movie.current
    if (!video || paused) return
    const flecks = Array.from(stone.current.children)
    let frame
    // Follow the actual film clock, including loop boundaries and buffering.
    function light() {
      if (video.duration) {
        const time = 2 * Math.PI * video.currentTime / video.duration
        const turn = Math.sin(time + 0.55)
        flecks.forEach((node, i) => {
          const phase = facets[i][4] * 2 * Math.PI
          const intensity = (1 + Math.cos(time - phase)) / 2
          const drift = turn * Math.cos(phase) * 0.7
          node.style.transform = `translate(${drift}em, ${1.6 * turn + 0.45 * Math.sin(time + phase)}em) rotate(${facets[i][3] + 9 * turn}deg)`
          node.style.opacity = 0.16 + 0.84 * intensity
        })
      }
      frame = requestAnimationFrame(light)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting) return video.pause()
      video.play().catch(error => {
        if (error.name !== 'AbortError') setPaused(true)
      })
      light()
    })
    observer.observe(video)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      video.pause()
    }
  }, [paused, failed])

  return (
    <section className="lake-window" aria-labelledby="hero-title">
      <div className="stone-light" ref={stone} aria-hidden="true">
        {facets.map(([x, y, size, angle]) => <i key={y} style={{
          left: x + '%', top: y + '%', fontSize: size + 'em', transform: `rotate(${angle}deg)`,
        }} />)}
      </div>
      <a className="hanging-crystal" href="#product/radiance-within" aria-label="View Radiance Within sun catcher">
        {failed ? <img src={still} alt="" /> :
          <video ref={movie} poster={still} preload="none" src={film} muted loop playsInline
            aria-hidden="true" onError={() => setFailed(true)} />}
      </a>
      <div className="lake-copy">
        <p>Handmade sun catchers</p>
        <h1 id="hero-title">Light, made<br />tangible.</h1>
        <a href="#shop">Explore the collection <span aria-hidden="true">↓</span></a>
      </div>
      {!failed && <button className="lake-pause" type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Play sun catcher motion' : 'Pause sun catcher motion'}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d={paused ? 'M6 3L21 12 6 21Z' : 'M6 4h4v16H6zM14 4h4v16h-4z'} />
        </svg>
      </button>}
    </section>
  )
}
