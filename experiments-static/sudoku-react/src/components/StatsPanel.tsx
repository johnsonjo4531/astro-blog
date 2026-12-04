import { BarChartIcon } from "./Icons";

export interface StatsRow {
  name: string;
  uses: number;
  time: string;
}

export default function StatsPanel({ rows }: { rows: StatsRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div className="stats-panel">
      <div className="stats-head">
        <BarChartIcon />
        <h3>Solution Statistics</h3>
      </div>
      <table className="stats-table">
        <thead>
          <tr>
            <th>Strategy</th>
            <th>Uses</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{row.uses}</td>
              <td className="mono">{row.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}