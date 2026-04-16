import { formatDate, parseISODate } from "../lib/dates";
import type { CycleRecord } from "../types";

interface MoonHistoryProps {
  cycles: CycleRecord[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function MoonHistory({ cycles, selectedId, onSelect }: MoonHistoryProps) {
  return (
    <div className="moon-history">
      {cycles.map((cycle) => {
        const selected = cycle.id === selectedId;
        const shadow = 24 + cycle.intensity * 6;
        return (
          <button
            type="button"
            key={cycle.id}
            className={selected ? "moon-item is-selected" : "moon-item"}
            onClick={() => onSelect(cycle.id)}
          >
            <div
              className="moon-disc"
              style={{
                background: `radial-gradient(circle at ${shadow}% 38%, rgba(62,207,178,0.55), rgba(14,20,32,0.12) 35%, rgba(8,10,15,0.96) 72%)`
              }}
            />
            <div className="moon-meta">
              <strong>{formatDate(parseISODate(cycle.startDate), { month: "short", day: "numeric" })}</strong>
              <span>{cycle.cycleLength} day cycle</span>
              <span>Intensity {cycle.intensity}/10</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
