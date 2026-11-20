interface Point {
  label: string;
  value: number;
}

interface LineChartProps {
  data: Point[];
  formatValue?: (v: number) => string;
}

export function LineChart({ data, formatValue }: LineChartProps) {
  if (data.length < 2) {
    return <div className="h-full flex items-center justify-center text-sm text-zinc-500">Not enough data</div>;
  }

  const width = 800;
  const height = 260;
  const padX = 56;
  const padTop = 16;
  const padBottom = 32;

  const values = data.map((d) => d.value);
  const max = Math.max(...values) * 1.05;
  const min = Math.min(...values) * 0.95;

  const x = (i: number) => padX + (i / (data.length - 1)) * (width - padX - 12);
  const y = (v: number) => padTop + (1 - (v - min) / (max - min || 1)) * (height - padTop - padBottom);

  const linePoints = data.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  const areaPoints = `${padX},${height - padBottom} ${linePoints} ${x(data.length - 1).toFixed(1)},${height - padBottom}`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: padTop + t * (height - padTop - padBottom),
    value: max - t * (max - min),
  }));

  const labelIdx: number[] = [];
  const step = Math.max(1, Math.floor(data.length / 8));
  for (let i = 0; i < data.length; i += step) labelIdx.push(i);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridLines.map((g, i) => (
        <g key={i}>
          <line x1={padX} y1={g.y} x2={width - 12} y2={g.y} stroke="#3f3f46" strokeWidth="1" strokeDasharray="3 4" />
          <text x={padX - 8} y={g.y + 4} textAnchor="end" fontSize="11" fill="#a1a1aa">
            {formatValue ? formatValue(g.value) : Math.round(g.value).toLocaleString()}
          </text>
        </g>
      ))}
      <polygon points={areaPoints} fill="url(#lineFill)" />
      <polyline points={linePoints} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinejoin="round" />
      {labelIdx.map((i) => (
        <text key={i} x={x(i)} y={height - 10} textAnchor="middle" fontSize="11" fill="#a1a1aa">
          {data[i].label}
        </text>
      ))}
    </svg>
  );
}

interface BarChartProps {
  data: Point[];
  formatValue?: (v: number) => string;
}

export function BarChart({ data, formatValue }: BarChartProps) {
  if (data.length === 0) {
    return <div className="h-full flex items-center justify-center text-sm text-zinc-500">No data</div>;
  }

  const width = 800;
  const height = 260;
  const padX = 56;
  const padTop = 16;
  const padBottom = 32;

  const max = Math.max(...data.map((d) => d.value)) * 1.05;

  const plotW = width - padX - 12;
  const slot = plotW / data.length;
  const barW = Math.min(slot * 0.6, 64);

  const y = (v: number) => padTop + (1 - v / (max || 1)) * (height - padTop - padBottom);

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: padTop + t * (height - padTop - padBottom),
    value: max - t * max,
  }));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
      {gridLines.map((g, i) => (
        <g key={i}>
          <line x1={padX} y1={g.y} x2={width - 12} y2={g.y} stroke="#3f3f46" strokeWidth="1" strokeDasharray="3 4" />
          <text x={padX - 8} y={g.y + 4} textAnchor="end" fontSize="11" fill="#a1a1aa">
            {formatValue ? formatValue(g.value) : Math.round(g.value).toLocaleString()}
          </text>
        </g>
      ))}
      {data.map((d, i) => {
        const cx = padX + i * slot + slot / 2;
        const top = y(d.value);
        return (
          <g key={d.label}>
            <rect
              x={cx - barW / 2}
              y={top}
              width={barW}
              height={height - padBottom - top}
              rx="4"
              fill="#10b981"
              opacity="0.85"
            />
            <text x={cx} y={height - 10} textAnchor="middle" fontSize="11" fill="#a1a1aa">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
