import React, { useState } from 'react'

const EXAMPLES = [
  { mood: 'something uplifting after a rough day at work', emoji: '☀️' },
  { mood: 'I want to cry and feel emotionally moved', emoji: '😢' },
  { mood: "edge-of-seat thriller I can't pause", emoji: '😰' },
  { mood: 'slow beautiful film to relax to', emoji: '🌿' },
  { mood: 'mind-bending movie that makes you think', emoji: '🌀' },
  { mood: 'nostalgic 80s vibe adventure', emoji: '🕹️' },
  { mood: 'something to watch with kids on Sunday', emoji: '🧸' },
  { mood: 'dark and disturbing but artistic', emoji: '🎭' },
]

export default function SearchBar({ onSearch, loading }) {
  const [mood, setMood] = useState('')
  const [minRating, setMinRating] = useState('')
  const [genre, setGenre] = useState('')
  const [limit, setLimit] = useState(8)
  const [showFilters, setShowFilters] = useState(false)

  const handleSubmit = () => {
    if (!mood.trim() || loading) return
    onSearch({ mood: mood.trim(), limit, min_rating: minRating ? parseFloat(minRating) : null, genre_filter: genre || null })
  }

  const selectStyle = { width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)', padding: '8px 10px', fontSize: '13px', outline: 'none' }
  const labelStyle = { fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', letterSpacing: '0.08em', textTransform: 'uppercase' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ position: 'relative', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <textarea
          value={mood}
          onChange={e => setMood(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}
          placeholder="How are you feeling right now? Describe your mood..."
          rows={3}
          style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', color: 'var(--text)', fontSize: '16px', padding: '20px 20px 60px', resize: 'none', lineHeight: 1.6 }}
        />
        <div style={{ position: 'absolute', bottom: '12px', left: '12px', right: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => setShowFilters(!showFilters)} style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '12px', padding: '5px 12px', borderRadius: '20px' }}>
            {showFilters ? '− Filters' : '+ Filters'}
          </button>
          <button
            onClick={handleSubmit}
            disabled={!mood.trim() || loading}
            style={{ background: mood.trim() && !loading ? 'var(--accent)' : 'var(--bg3)', color: mood.trim() && !loading ? '#0a0a0f' : 'var(--text-dim)', border: 'none', borderRadius: '20px', padding: '7px 20px', fontWeight: 600, fontSize: '13px' }}
          >
            {loading ? 'Searching...' : '✦ Find Films'}
          </button>
        </div>
      </div>

      {showFilters && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px' }}>
          <div>
            <label style={labelStyle}>Min IMDb Rating</label>
            <select value={minRating} onChange={e => setMinRating(e.target.value)} style={selectStyle}>
              <option value="">Any</option>
              {[5, 6, 7, 7.5, 8].map(r => <option key={r} value={r}>{r}+</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Genre Filter</label>
            <select value={genre} onChange={e => setGenre(e.target.value)} style={selectStyle}>
              <option value="">All Genres</option>
              {['Action','Comedy','Drama','Horror','Romance','Thriller','Animation','Documentary','Sci-Fi'].map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Results Count</label>
            <select value={limit} onChange={e => setLimit(Number(e.target.value))} style={selectStyle}>
              {[4, 6, 8, 10, 12].map(n => <option key={n} value={n}>{n} films</option>)}
            </select>
          </div>
        </div>
      )}

      <div>
        <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginBottom: '10px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Try a mood →</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {EXAMPLES.map((ex, i) => (
            <button key={i} onClick={() => setMood(ex.mood)}
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', color: 'var(--text-muted)', fontSize: '12px', padding: '5px 12px', whiteSpace: 'nowrap' }}>
              {ex.emoji} {ex.mood.length > 32 ? ex.mood.slice(0, 32) + '…' : ex.mood}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}