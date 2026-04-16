import { useMemo } from "react";
import { PHASE_COLORS } from "../data/content";
import { formatDate, parseISODate } from "../lib/dates";
import type { CycleMetrics } from "../types";

interface OrbitalRingProps {
  metrics: CycleMetrics;
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians)
  };
}

function describeArc(
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(centerX, centerY, radius, endAngle);
  const end = polarToCartesian(centerX, centerY, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

export function OrbitalRing({ metrics, selectedDay, onSelectDay }: OrbitalRingProps) {
  const size = 360;
  const center = size / 2;
  const radius = 132;
  const nodeRadius = 146;
  const selectedNode = metrics.nodes[selectedDay - 1] ?? metrics.nodes[metrics.cycleDay - 1];

  const nodePositions = useMemo(
    () =>
      metrics.nodes.map((node, index) => {
        const angle = (index / metrics.nodes.length) * 360;
        return {
          ...node,
          ...polarToCartesian(center, center, nodeRadius, angle + 90)
        };
      }),
    [center, metrics.nodes, nodeRadius]
  );

  return (
    <div className="orbital-ring">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Cycle orbital ring">
        <defs>
          <filter id="ember-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="teal-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="core-gradient">
            <stop offset="0%" stopColor="rgba(197,83,26,0.3)" />
            <stop offset="60%" stopColor="rgba(62,207,178,0.08)" />
            <stop offset="100%" stopColor="rgba(8,10,15,0)" />
          </radialGradient>
        </defs>

        <circle cx={center} cy={center} r={radius + 18} className="ring-shadow" />
        <circle cx={center} cy={center} r={radius} className="ring-base" />

        {metrics.segments
          .filter((segment) => segment.endDay >= segment.startDay)
          .map((segment) => {
            const startAngle = ((segment.startDay - 1) / metrics.nodes.length) * 360;
            const endAngle = (segment.endDay / metrics.nodes.length) * 360;
            return (
              <path
                key={segment.phase}
                d={describeArc(center, center, radius, startAngle + 90, endAngle + 90)}
                className="ring-segment"
                stroke={segment.color}
              />
            );
          })}

        <circle cx={center} cy={center} r={74} fill="url(#core-gradient)" />

        {nodePositions.map((node) => (
          <g key={node.day}>
            {node.day === metrics.cycleDay ? (
              <circle
                cx={node.x}
                cy={node.y}
                r={13}
                className="ring-ripple"
                filter="url(#ember-glow)"
              />
            ) : null}
            <circle
              cx={node.x}
              cy={node.y}
              r={node.day === metrics.cycleDay ? 6 : 4}
              fill={PHASE_COLORS[node.phase]}
              filter={node.day === metrics.cycleDay ? "url(#ember-glow)" : "url(#teal-glow)"}
              opacity={node.isLogged ? 1 : 0.65}
              className={selectedDay === node.day ? "ring-node is-selected" : "ring-node"}
              onClick={() => onSelectDay(node.day)}
            />
          </g>
        ))}

        <circle cx={center} cy={center} r={52} className="ring-core" />
      </svg>

      <div className="ring-caption">
        <span className="eyebrow">Selected orbit</span>
        <h3>Day {selectedNode.day}</h3>
        <p>
          {selectedNode.phase} on {formatDate(parseISODate(selectedNode.date), { month: "long", day: "numeric" })}
        </p>
      </div>
    </div>
  );
}
