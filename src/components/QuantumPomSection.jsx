const quantumPomVideo = 'https://www.youtube.com/watch?v=9d3sJ5hYtj0'

export default function QuantumPomSection() {
  return (
    <section aria-labelledby="quantum-pom-title">
      <a className="story-film" href={quantumPomVideo} target="_blank" rel="noreferrer">
        <p className="story-kicker">Beyond the Dream</p>
        <h2 id="quantum-pom-title">A note from Quantum Pom</h2>
        <span>
          <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
            <circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" />
            <path d="M12 9L23 16 12 23Z" fill="currentColor" />
          </svg>
          Watch the film <span aria-hidden="true">↗</span>
        </span>
      </a>
    </section>
  )
}
