import React, { useState } from 'react'

const PLACEHOLDER = 'https://via.placeholder.com/300x440/111118/4a4860?text=No+Poster'

function ScoreBadge({ score }) {
  const pct = Math.round(score * 100)
  const color = pct >= 70 ? 'var(--score-high)' : pct >= 55 ? 'var(--score-mid)' : '#f87171'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: `1px solid ${color}33`, borderRadius: '20px', padding: '4px 10px', position: 'absolute', top: '12px', right: '12px' }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
      <span style={{ color, fontSize: '12px', fontWeight: 500 }}>{pct}% match</span>
    </div>
  )
}

export default function MovieCard({ movie, index }) {
  const [imgError, setImgError] = useState(false)
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex', flexDirection: 'column', animation: 'fadeUp 0.4s ease both', animationDelay: `${index * 80}ms` }}>
      <div style={{ position: 'relative', aspectRatio: '2/3', overflow: 'hidden', background: 'var(--bg3)' }}>
        <img
          src={(!imgError && movie.poster) ? movie.poster : PLACEHOLDER}
          alt={movie.title}
          onError={() => setImgError(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <ScoreBadge score={movie.mood_match_score} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%', background: 'linear-gradient(to top, rgba(22,22,31,1) 0%, transparent 100%)' }} />
        {movie.year && <span style={{ position: 'absolute', bottom: '12px', left: '12px', fontSize: '12px', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.5)', padding: '2px 8px', borderRadius: '10px' }}>{movie.year}</span>}
      </div>
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: 700, lineHeight: 1.3 }}>{movie.title}</h3>
        {movie.genres?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {movie.genres.slice(0, 3).map(g => <span key={g} style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '20px', color: 'var(--text-muted)' }}>{g}</span>)}
          </div>
        )}
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6, flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{movie.plot}</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
          {movie.imdb_rating
            ? <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ color: 'var(--accent)' }}>★</span><span style={{ fontSize: '13px', fontWeight: 500 }}>{movie.imdb_rating.toFixed(1)}</span><span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>IMDb</span></div>
            : <div />}
          {movie.runtime && <span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{movie.runtime} min</span>}
        </div>
        {movie.cast?.length > 0 && <p style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{movie.cast.slice(0, 3).join(', ')}</p>}
      </div>
    </div>
  )
}