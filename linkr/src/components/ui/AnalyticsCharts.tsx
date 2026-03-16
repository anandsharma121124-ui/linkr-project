// src/components/ui/AnalyticsCharts.tsx
'use client'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts'

type Props = {
  clicksByDay: { date: string; clicks: number }[]
  byCountry: { country: string; clicks: number }[]
  byDevice: { device: string; clicks: number }[]
  byBrowser: { browser: string; clicks: number }[]
  byReferer: { referer: string; clicks: number }[]
  topLinks: { slug: string; clicks: number }[]
}

const COUNTRY_FLAGS: Record<string, string> = {
  US: '🇺🇸', GB: '🇬🇧', DE: '🇩🇪', CA: '🇨🇦', IN: '🇮🇳',
  FR: '🇫🇷', AU: '🇦🇺', JP: '🇯🇵', BR: '🇧🇷', NL: '🇳🇱',
}

const COLORS = ['#7c6af7', '#22d3a0', '#f59e0b', '#f87171', '#60a5fa', '#a78bfa']

function BarSection({ title, data, labelKey, valueKey }: {
  title: string
  data: Record<string, any>[]
  labelKey: string
  valueKey: string
}) {
  const max = Math.max(...data.map(d => d[valueKey]))
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="font-semibold text-sm mb-4">{title}</h3>
      <div className="space-y-2.5">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <span className="text-xs w-24 truncate text-muted-foreground">
              {COUNTRY_FLAGS[item[labelKey]] && `${COUNTRY_FLAGS[item[labelKey]]} `}{item[labelKey]}
            </span>
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${(item[valueKey] / max) * 100}%`, background: COLORS[i % COLORS.length] }}
              />
            </div>
            <span className="text-xs font-semibold w-10 text-right">{item[valueKey].toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AnalyticsCharts({ clicksByDay, byCountry, byDevice, byBrowser, byReferer, topLinks }: Props) {
  return (
    <div className="space-y-4">
      {/* Click trend */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="font-semibold text-sm mb-4">Click Trend — Last 30 Days</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={clicksByDay}>
            <defs>
              <linearGradient id="clickGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7c6af7" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#7c6af7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false}
              interval={4} tickFormatter={v => v} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={35} />
            <Tooltip
              contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ fontWeight: 600 }}
            />
            <Area type="monotone" dataKey="clicks" stroke="#7c6af7" strokeWidth={2}
              fill="url(#clickGrad)" dot={false} activeDot={{ r: 4, fill: '#7c6af7' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Top links bar chart */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="font-semibold text-sm mb-4">Top Links by Clicks</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={topLinks} layout="vertical" margin={{ left: 0 }}>
            <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="slug" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={80} />
            <Tooltip
              contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="clicks" radius={[0, 4, 4, 0]}>
              {topLinks.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Device donut + breakdown grid */}
      <div className="grid grid-cols-2 gap-4">
        <BarSection title="By Country" data={byCountry} labelKey="country" valueKey="clicks" />
        <BarSection title="By Device" data={byDevice} labelKey="device" valueKey="clicks" />
        <BarSection title="By Browser" data={byBrowser} labelKey="browser" valueKey="clicks" />
        <BarSection title="By Referrer" data={byReferer} labelKey="referer" valueKey="clicks" />
      </div>
    </div>
  )
}
