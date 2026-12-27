import React from 'react'
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  ArrowRight,
  Plus,
  Users,
  UserRoundCheck,
  CalendarCheck2,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { Btn, Filters, Title, LeadTable, colors, day, now, istDay, short, when, groups } from './ui'

const measures = [
  ['Total enquiries', Users, '#0b9f91', () => true],
  ['Qualified leads', UserRoundCheck, '#7274df', (r) => r.qualified],
  ['Appointments', CalendarCheck2, '#368bdd', (r) => !!r.appt],
  ['Conversions', TrendingUp, '#de913d', (r) => !!r.paid],
]
function Stat({ metric, rows, prev, days, idx }) {
  const [title, Icon, color, test] = metric
  const curr = rows.filter(test),
    before = prev.filter(test).length
  const delta = before ? Math.round(((curr.length - before) / before) * 1000) / 10 : null
  const trend = Array.from({ length: Math.min(12, days) }, (_, i) => ({
    x: i,
    n: curr.filter(
      (r) =>
        Math.floor(((istDay(now()) - istDay(r.created)) * Math.min(12, days)) / days) ===
        Math.min(12, days) - i - 1,
    ).length,
  }))
  return (
    <article className="panel stat">
      <div className="flex gap-2.5 items-center">
        <span className="kpi-icon" style={{ background: color + '16', color }}>
          <Icon size={18} />
        </span>
        <span className="text-slate-600 font-medium">{title}</span>
      </div>
      <div className="flex justify-between items-end mt-3">
        <strong>{curr.length.toLocaleString('en-IN')}</strong>
        <div className="w-[45%] h-[37px]">
          <ResponsiveContainer
            initialDimension={{ width: 300, height: 160 }}
            width="100%"
            height="100%"
          >
            <AreaChart data={trend} margin={{ left: 2, right: 2, top: 3, bottom: 1 }}>
              <defs>
                <linearGradient id={'k' + idx} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity=".23" />
                  <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="n"
                stroke={color}
                fill={'url(#k' + idx + ')'}
                strokeWidth="2"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="flex items-center gap-1.5 mt-2.5 text-[11px] text-slate-500">
        <b className={'change ' + (delta < 0 ? 'down' : '')}>
          {delta !== null ? (
            delta < 0 ? (
              <ArrowDownRight size={13} />
            ) : (
              <ArrowUpRight size={13} />
            )
          ) : null}
          {delta === null ? '—' : Math.abs(delta) + '%'}
        </b>
        vs prior {days} days
      </div>
    </article>
  )
}
function Trend({ rows, days }) {
  const data = Array.from({ length: days }, (_, i) => {
    const d = now() - (days - i - 1) * day,
      daily = rows.filter((r) => istDay(d) === istDay(r.created))
    return {
      date: when(d, { day: 'numeric', month: 'short' }),
      Enquiries: daily.length,
      Qualified: daily.filter((r) => r.qualified).length,
    }
  })
  return (
    <article className="panel trend">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <h2>Enquiry trend</h2>
        <div className="flex gap-4 text-xs text-slate-500">
          {['Enquiries', 'Qualified'].map((s, i) => (
            <span key={s} className="flex gap-1.5 items-center">
              <i className="dot" style={{ background: i ? '#8181e9' : '#0aa497' }} />
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="h-[236px] mt-6">
        <ResponsiveContainer
          initialDimension={{ width: 300, height: 160 }}
          width="100%"
          height="100%"
        >
          <AreaChart data={data} margin={{ left: -23, right: 9, top: 8, bottom: 2 }}>
            <defs>
              {['#0aa497', '#8181e9'].map((c, i) => (
                <linearGradient key={c} id={'grad' + i} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={c} stopOpacity=".22" />
                  <stop offset="100%" stopColor={c} stopOpacity=".015" />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke="#e2e8ef" strokeDasharray="4 4" />
            <XAxis
              dataKey="date"
              stroke="#8894a5"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              dy={9}
              minTickGap={14}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#8894a5"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              allowDecimals={false}
              dx={-6}
            />
            <Tooltip
              cursor={{ stroke: '#c6d3dc', strokeDasharray: '4 4' }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #e4eaf0',
                boxShadow: '0 8px 30px #10243612',
              }}
            />
            {['Enquiries', 'Qualified'].map((s, i) => (
              <Area
                key={s}
                dataKey={s}
                type="monotone"
                stroke={i ? '#8181e9' : '#0aa497'}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
                fill={'url(#grad' + i + ')'}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}
function Brands({ rows }) {
  const data = groups.map((key) => ({
    key,
    name: short[key],
    value: rows.filter((r) => r.origin === key).length,
  }))
  return (
    <article className="panel split">
      <h2>Enquiries by brand</h2>
      <div className="relative h-[166px] my-1">
        <ResponsiveContainer
          initialDimension={{ width: 300, height: 160 }}
          width="100%"
          height="100%"
        >
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={54}
              outerRadius={72}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
              cornerRadius={3}
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((o) => (
                <Cell key={o.key} fill={colors[o.key]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
          <b className="text-[26px] leading-8 tracking-tight">{rows.length}</b>
          <span className="text-[11px] text-slate-500">Total</span>
        </div>
      </div>
      {data.map((o) => (
        <div key={o.key} className="flex items-center gap-2 text-xs py-1.5">
          <i className="dot" style={{ background: colors[o.key] }} />
          <span className="flex-1 text-slate-600">{o.name}</span>
          <b>{o.value}</b>
          <span className="w-9 text-right text-slate-500">
            {rows.length ? Math.round((o.value / rows.length) * 100) + '%' : '—'}
          </span>
        </div>
      ))}
    </article>
  )
}
export default function Overview({ all, add, open, go, admin, filters }) {
  const { brand, days } = filters
  const data = all.filter((r) => !brand || r.origin === brand)
  const rows = data.filter((r) => istDay(now()) - istDay(r.created) < days)
  const prev = data.filter((r) => {
    let age = istDay(now()) - istDay(r.created)
    return age >= days && age < 2 * days
  })
  return (
    <>
      <Title name="Enquiry overview">
        <Filters {...filters} />
        {admin && (
          <Btn kind="primary" icon={Plus} onClick={add}>
            New enquiry
          </Btn>
        )}
      </Title>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {measures.map((m, i) => (
          <Stat key={i} metric={m} idx={i} rows={rows} prev={prev} days={days} />
        ))}
      </div>
      <div className="charts">
        <Trend rows={rows} days={days} />
        <Brands rows={rows} />
      </div>
      <article className="panel">
        <div className="card-head">
          <h2>Recent enquiries</h2>
          <button className="link" onClick={() => go('crm')}>
            View all <ArrowRight size={15} />
          </button>
        </div>
        <LeadTable rows={rows.slice(0, 6)} open={open} />
      </article>
    </>
  )
}
