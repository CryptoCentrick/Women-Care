interface WaveChartProps {
  values: number[];
  label: string;
  unit?: string;
  color: string;
}

function buildWave(values: number[], width: number, height: number, padding: number) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(max - min, 1);
  const step = (width - padding * 2) / Math.max(values.length - 1, 1);

  const points = values.map((value, index) => ({
    x: padding + index * step,
    y: height - padding - ((value - min) / spread) * (height - padding * 2)
  }));

  if (!points.length) {
    return "";
  }

  const firstPoint = points[0];
  const path = [`M ${firstPoint.x} ${firstPoint.y}`];

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const controlX = (previous.x + current.x) / 2;
    path.push(`Q ${controlX} ${previous.y} ${current.x} ${current.y}`);
  }

  return path.join(" ");
}

export function WaveChart({ values, label, unit = "", color }: WaveChartProps) {
  const width = 440;
  const height = 170;
  const padding = 18;
  const path = buildWave(values, width, height, padding);
  const currentValue = values[values.length - 1];
  const step = (width - padding * 2) / Math.max(values.length - 1, 1);
  const lastX = padding + (values.length - 1) * step;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(max - min, 1);
  const lastY = height - padding - ((currentValue - min) / spread) * (height - padding * 2);

  return (
    <div className="wave-card">
      <div className="wave-copy">
        <span className="eyebrow">{label}</span>
        <strong>
          {currentValue}
          {unit}
        </strong>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="wave-chart" role="img" aria-label={label}>
        <defs>
          <linearGradient id={`wave-gradient-${label}`} x1="0%" x2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.15" />
            <stop offset="100%" stopColor={color} stopOpacity="0.75" />
          </linearGradient>
        </defs>
        <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx={lastX} cy={lastY} r="5" fill={color} />
        <circle cx={lastX} cy={lastY} r="16" fill={`url(#wave-gradient-${label})`} />
      </svg>
    </div>
  );
}
