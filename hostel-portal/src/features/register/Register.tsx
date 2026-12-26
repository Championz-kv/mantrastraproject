import { useState } from "react";
import {
  type Entry,
  students,
  code,
  date,
  time,
  exportCSV,
} from "../gate/demo";
import { Icon } from "../../components/Icon";
export function Register({ rows }: { rows: Entry[] }) {
  const [filter, setFilter] = useState("All");
  const visible = rows.filter(
    (r) => filter === "All" || (filter === "IN") === r.inside,
  );
  return (
    <section className="card register" id="register">
      <div className="toolbar flex items-center justify-between flex-wrap gap-3">
        <h2>Movement register</h2>
        <div className="flex gap-3 items-center">
          <select
            aria-label="Filter movement"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All movements</option>
            <option>IN</option>
            <option>OUT</option>
          </select>
          <button disabled={!visible.length} onClick={() => exportCSV(visible)}>
            <Icon name="download" />
            CSV
          </button>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Room</th>
            <th>Movement</th>
            <th>Time (IST)</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => (
            <tr key={r.at + "-" + r.student}>
              <td>
                <div className="flex items-center gap-3">
                  <b className={"avatar a" + r.student}>
                    {students[r.student].split(" ").map((s) => s[0])}
                  </b>
                  <div>
                    {students[r.student]}
                    <small>{code(r.student)}</small>
                  </div>
                </div>
              </td>
              <td>{101 + r.student}</td>
              <td>
                <span className={r.inside ? "in" : "out"}>
                  {r.inside ? "↙ IN" : "↗ OUT"}
                </span>
              </td>
              <td>
                {time(r.at)}
                <small>{date(r.at)}</small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!visible.length && <p className="p-6">No matching movements</p>}
    </section>
  );
}
