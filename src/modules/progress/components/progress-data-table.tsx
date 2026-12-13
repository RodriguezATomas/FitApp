import { getMessages } from "@/i18n";
import { formatLongDate, formatMetricValue } from "../progress-format";
import type { ProgressMetric, ProgressPoint, WeightUnit } from "../progress.types";

interface ProgressDataTableProps {
  points: ProgressPoint[];
  metric: ProgressMetric;
  unit: WeightUnit | null;
  caption: string;
}

// Equivalente en texto del gráfico: los mismos valores, sin depender del puntero ni del color.
export function ProgressDataTable({ points, metric, unit, caption }: ProgressDataTableProps) {
  const { progress } = getMessages();
  return (
    <details>
      <summary className="text-primary cursor-pointer text-sm font-medium underline">
        {progress.showDataTable}
      </summary>
      <div
        role="region"
        aria-label={caption}
        tabIndex={0}
        className="border-border mt-3 max-h-80 overflow-auto rounded-lg border"
      >
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-background text-muted sticky top-0">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {progress.dateColumn}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {progress.valueColumn}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.date} className="border-border border-t">
                <td className="px-3 py-2">{formatLongDate(point.date)}</td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatMetricValue(point.value, metric, unit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
