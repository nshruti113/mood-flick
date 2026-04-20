import React, { useState } from 'react'
import SearchBar from './components/SearchBar'
import MovieCard from './components/MovieCard'

function Skeleton() {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <div style={{ aspectRatio: '2/3', background: 'linear-gradient(90deg, var(--bg3) 25%, var(--surface2) 50%, var(--bg3) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {[80, 60, 100, 100, 40].map((w, i) => (
          <div key={i} style={{ height: i === 0 ? 18 : 12, width: `${w}%`, background: 'var(--bg3)', borderRadius: 4, animation: 'pulse 1.5s ease infinite', animationDelay: `${i * 100}ms` }} />
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastQuery, setLastQuery] = useState(null)

  const handleSearch = async (params) => {
    setLoading(true)
    setError(null)
    setLastQuery(params.mood)
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Search failed')
      }
      const data = await res.json()
      setResults(data)
    } catch (e) {
      setError(e.message)
      setResults(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(201,112,74,0.08) 0%, transparent 60%)' }} />
      <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>

        <header style={{ padding: '56px 0 40px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(232,201,122,0.06)', border: '1px solid rgba(232,201,122,0.15)', borderRadius: '20px', padding: '4px 14px', marginBottom: '20px' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: '11px', color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>voyage-4-nano · MongoDB Atlas · Hugging Face</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 6vw, 68px)', fontWeight: 700, lineHeight: 1.1, marginBottom: '14px' }}>
            Find a film for{' '}
            <em style={{ color: 'var(--accent)', fontStyle: 'italic' }}>how you feel</em>
          </h1>
          <p style={{ fontSize: '16px', color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto', lineHeight: 1.7 }}>
            Describe your mood in plain words. AI matches your emotional state to movie plots using semantic embeddings.
          </p>
        </header>

        <section style={{ marginBottom: '56px' }}>
          <SearchBar onSearch={handleSearch} loading={loading} />
        </section>

        {error && (
          <div style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '32px', color: '#f87171', fontSize: '14px' }}>
            ⚠ {error}
            <p style={{ marginTop: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
              Make sure the backend is running: <code style={{ background: 'var(--bg3)', padding: '1px 6px', borderRadius: '4px' }}>python -m uvicorn src.main:app --reload</code>
            </p>
          </div>
        )}

        {loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} />)}
          </div>
        )}

        {!loading && results && (
          <section style={{ animation: 'fadeUp 0.4s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '4px' }}>{results.results_count} films for your mood</h2>
                <p style={{ fontSize: '13px', color: 'var(--text-dim)' }}>"{lastQuery}"</p>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-dim)', background: 'var(--surface)', border: '1px solid var(--border)', padding: '4px 12px', borderRadius: '20px' }}>Semantic match</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
              {results.movies.map((movie, i) => <MovieCard key={`${movie.title}-${i}`} movie={movie} index={i} />)}
            </div>
          </section>
        )}

        {!loading && !results && !error && (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-dim)' }}>
            <div style={{ fontSize: '64px', marginBottom: '20px', opacity: 0.4 }}>🎞️</div>
            <p style={{ fontSize: '15px' }}>Your recommendations will appear here once you describe your mood above.</p>
          </div>
        )}

        <footer style={{ marginTop: '80px', paddingTop: '24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', paddingBottom: '40px', fontSize: '12px', color: 'var(--text-dim)' }}>
          <span>MoodFlick — Mood-based movie discovery</span>
          <span>voyage-4-nano · MongoDB Atlas Vector Search · Hugging Face</span>
        </footer>
      </div>
    </div>
  )
}