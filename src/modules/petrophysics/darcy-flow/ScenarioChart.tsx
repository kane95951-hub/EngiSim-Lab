import { niceRange, niceTicks, rangeScale, linearScale } from '../../../utils/scale'

const WIDTH = 640
const HEIGHT = 360
const MARGIN = { left: 72, right: 28, top: 16, bottom: 52 }

export interface ChartPoint {
  x: number
  y: number
}

export interface ChartSeries {
  id: string
  label: string
  points: ChartPoint[]
  // Motif de trait : permet de distinguer les courbes sans se fier à la couleur seule.
  dash: string
}

interface ScenarioChartProps {
  series: ChartSeries[]
  xTitle: string
  yTitle: string
  ariaLabel: string
}

// Courbes de pression le long du milieu poreux, une par scénario valide.
export default function ScenarioChart({ series, xTitle, yTitle, ariaLabel }: ScenarioChartProps) {
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const allPoints = series.flatMap((s) => s.points)
  const xAxis = niceTicks(Math.max(0, ...allPoints.map((p) => p.x)))
  const yAxis = niceRange(
    Math.min(...allPoints.map((p) => p.y)),
    Math.max(...allPoints.map((p) => p.y)),
  )
  const x = linearScale(xAxis.upper, MARGIN.left, MARGIN.left + plotWidth)
  const y = rangeScale(yAxis.lower, yAxis.upper, MARGIN.top + plotHeight, MARGIN.top)

  return (
    <svg className="vk-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={ariaLabel}>
      {yAxis.ticks.map((tick) => (
        <g key={`y-${tick}`}>
          <line className="vk-grid" x1={MARGIN.left} x2={MARGIN.left + plotWidth} y1={y(tick)} y2={y(tick)} />
          <text className="vk-tick" x={MARGIN.left - 8} y={y(tick) + 4} textAnchor="end">
            {tick}
          </text>
        </g>
      ))}
      {xAxis.ticks.map((tick) => (
        <g key={`x-${tick}`}>
          <line className="vk-grid" x1={x(tick)} x2={x(tick)} y1={MARGIN.top} y2={MARGIN.top + plotHeight} />
          <text className="vk-tick" x={x(tick)} y={MARGIN.top + plotHeight + 18} textAnchor="middle">
            {tick}
          </text>
        </g>
      ))}
      <line className="vk-axis" x1={MARGIN.left} x2={MARGIN.left + plotWidth} y1={MARGIN.top + plotHeight} y2={MARGIN.top + plotHeight} />
      <line className="vk-axis" x1={MARGIN.left} x2={MARGIN.left} y1={MARGIN.top} y2={MARGIN.top + plotHeight} />

      {series.map((item, index) => {
        const first = item.points[0]
        const last = item.points[item.points.length - 1]
        const path = item.points
          .map((point, i) => `${i === 0 ? 'M' : 'L'}${x(point.x)} ${y(point.y)}`)
          .join(' ')
        return (
          <g key={item.id} className={`series series--${index}`}>
            <path className="series-line" d={path} strokeDasharray={item.dash} />
            {first && <circle className="series-end" cx={x(first.x)} cy={y(first.y)} r={4} />}
            {last && (
              <>
                <circle className="series-end" cx={x(last.x)} cy={y(last.y)} r={4} />
                <text className="vk-label" x={x(last.x) - 6} y={y(last.y) - 8} textAnchor="end">
                  {item.label}
                </text>
              </>
            )}
          </g>
        )
      })}

      <text className="vk-title" x={MARGIN.left + plotWidth / 2} y={HEIGHT - 10} textAnchor="middle">
        {xTitle}
      </text>
      <text
        className="vk-title"
        transform={`translate(16 ${MARGIN.top + plotHeight / 2}) rotate(-90)`}
        textAnchor="middle"
      >
        {yTitle}
      </text>
    </svg>
  )
}
