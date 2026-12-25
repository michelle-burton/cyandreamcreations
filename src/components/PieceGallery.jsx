import { useEffect, useRef, useState } from 'react'
import radianceFilm from '../assets/collection/radiance-loop.mp4'
import radiancePoster from '../assets/collection/radiance-still.webp'

const prisms = [
  [31, 25, 1, 23, -1], [54, 33, .67, 27, -.6], [38, 43, .92, -25, -2.6],
  [60, 60, 1.2, -32, -2], [40, 68, .8, 30, -3], [67, 76, .59, 38, -4],
]

function Scene({ film, poster, paused, onPause, name }) {
  const movie = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const video = movie.current
    if (!video || paused || failed) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return video.pause()
      video.play().catch(error => {
        if (error.name !== 'AbortError') onPause(true)
      })
    })
    observer.observe(video)
    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [paused, failed, onPause])

  return (
    <div className="piece-scene" role="img" aria-label={`${name} hanging above a mountain lake`}>
      <div className="piece-lake" />
      {failed ? <img className="piece-loop" src={poster} alt="" /> :
        <video className="piece-loop" ref={movie} muted loop playsInline preload="none"
          poster={poster} src={film} aria-hidden="true" onError={() => setFailed(true)} />}
      <div className="stone-light" aria-hidden="true">
        {prisms.map(([x, y, size, rotation, delay]) => <i key={y} style={{
          left: x + '%', top: y + '%', fontSize: size + 'em', rotate: rotation + 'deg', animationDelay: delay + 's',
        }} />)}
      </div>
    </div>
  )
}

function PlayIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l12 8-12 8z" fill="currentColor" stroke="none" /></svg>
}

export default function PieceGallery({ product }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [enlarged, setEnlarged] = useState(false)
  const dialog = useRef(null)
  const { id, gallery, name, videoSrc } = product
  const film = id === 'radiance-within' ? radianceFilm : new URL(`../assets/pieces/${id}.mp4`, import.meta.url).href
  const poster = id === 'radiance-within' ? radiancePoster : new URL(`../assets/pieces/${id}.webp`, import.meta.url).href
  const portrait = new URL(`../assets/collection/${id}.webp`, import.meta.url).href
  const photo = gallery[index]

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPaused(motion.matches)
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])

  return (
    <div className="piece-gallery">
      <div className="piece-stage" data-paused={paused}>
        {index === 0 ?
          <Scene film={film} poster={poster} paused={paused} onPause={setPaused} name={name} /> :
          photo ? <img className="piece-photo" src={photo.src} alt={photo.alt} /> :
            <video className="piece-photo" src={videoSrc} muted autoPlay controls playsInline aria-label={product.videoLabel} />}
        <a className="piece-back" href="#shop">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg> Collection
        </a>
        {photo && <div className="piece-tools">
          {index === 0 && <button type="button" aria-label={paused ? 'Play motion' : 'Pause motion'} onClick={() => setPaused(!paused)}>
            {paused ? <PlayIcon /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12m6-12v12" strokeWidth="3" /></svg>}
          </button>}
          <button type="button" aria-label="Enlarge photo" onClick={() => dialog.current.showModal()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M15 15l6 6M7 10h6m-3-3v6" /></svg>
          </button>
        </div>}
      </div>
      <div className="piece-thumbs" role="group" aria-label="Product gallery">
        {gallery.map((image, i) => (
          <button key={image.src} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}
            aria-label={i === 0 ? `View ${name} at the lake` : image.alt}>
            <img src={i === 0 ? portrait : image.src} alt="" style={{ objectPosition: image.position }} />
          </button>
        ))}
        {videoSrc && <button type="button" aria-pressed={!photo} aria-label={product.videoLabel} onClick={() => setIndex(gallery.length)}>
          <img src={poster} alt="" /><span><PlayIcon /></span>
        </button>}
      </div>
      {photo && <dialog ref={dialog} className="piece-zoom" aria-label="Enlarged product photo"
        onClose={() => setEnlarged(false)} onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
        <button type="button" aria-label="Close enlarged photo" onClick={() => dialog.current.close()}>×</button>
        <button type="button" aria-label={enlarged ? 'Zoom out' : 'Zoom in'} aria-pressed={enlarged} onClick={() => setEnlarged(!enlarged)}>
          <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />
        </button>
      </dialog>}
    </div>
  )
}
