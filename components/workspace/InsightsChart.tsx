'use client'

import { useState } from 'react'
import type { Insights } from '@/lib/insights'

export function InsightsChart({ days }: { days: Insights['days'] }) {
  const [picked, setPicked] = useState<string | null>(null)
  const selected = days.find(day => day.key === picked) ?? days.at(-1)
  if (!selected) return <p className="py-10 text-center text-sm text-[var(--muted)]">Visits and responses will appear here.</p>
  const max = Math.max(4, Math.ceil(Math.max(...days.flatMap(day => [day.visits, day.responses])) / 4) * 4)
  const x = (index: number) => days.length === 1 ? 350 : 50 + index * 600 / (days.length - 1)
  const y = (value: number) => 220 - value / max * 180
  const points = (field: 'visits' | 'responses') => days.map((day, index) => `${x(index)},${y(day[field])}`).join(' ')
  return <>
    <div className="insights-chart-callout" aria-live="polite"><strong>{selected.label}</strong><span>{selected.visits} visits · {selected.responses} responses</span></div>
    <svg className="insights-chart" viewBox="0 0 700 255" role="img" aria-label="Daily page visits and responses. Select a day below for its values.">
      {[0,1,2,3,4].map(index => <g key={index}><line x1="50" x2="650" y1={220-index*45} y2={220-index*45} className="chart-grid-line" /><text x="16" y={225-index*45}>{max/4*index}</text></g>)}
      <polygon points={`50,220 ${points('visits')} 650,220`} className="chart-area" />
      <polyline points={points('visits')} className="chart-visits" /><polyline points={points('responses')} className="chart-responses" />
      {days.map((day,index) => <g key={day.key}><circle cx={x(index)} cy={y(day.visits)} r={selected.key===day.key?6:3} className="chart-visit-dot" /><circle cx={x(index)} cy={y(day.responses)} r={selected.key===day.key?5:3} className="chart-response-dot" /></g>)}
    </svg>
    <div className="chart-days" aria-label="Inspect a day">{days.map(day => <button type="button" key={day.key} aria-pressed={selected.key===day.key} onClick={() => setPicked(day.key)}>{day.label}</button>)}</div>
  </>
}
