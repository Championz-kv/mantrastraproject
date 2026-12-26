import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import {
  HashRouter,
  Link,
  Routes,
  Route,
  useLocation,
  useParams,
} from "react-router";
import "@fontsource-variable/inter";
import "./style.css";
import { modules } from "./app/modules";
import { checkDatabase } from "./lib/supabase";
import { Icon } from "./components/Icon";
import { Daily } from "./features/gate/Daily";
import { Register } from "./features/register/Register";
import {
  load,
  save,
  day,
  time,
  students,
  code,
  sample,
} from "./features/gate/demo";

function Portal() {
  const [now, setNow] = useState(Date.now);
  const [rows, setRows] = useState(load);
  const [student, select] = useState(0);
  const [db, status] = useState("Checking…");
  const [notice, setNotice] = useState("");
  const { stamp } = useParams();
  const { pathname } = useLocation();
  const active = modules.find((m) => m.route === pathname) ?? modules[0];
  const cards: readonly string[] = active.homeCards;
  const expired = stamp !== undefined && day(now) !== stamp;
  const last = rows.find((r) => r.student === student)!;
  const wait = Math.max(0, Math.ceil((last.at + 60000 - now) / 1000));
  useEffect(() => {
    void checkDatabase().then(status);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const sync = () => setRows(load());
    window.addEventListener("storage", sync);
    return () => {
      clearInterval(tick);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function scan() {
    const at = Date.now();
    if ((stamp && stamp !== day(at)) || at - last.at < 60000) return;
    const next = [{ student, inside: !last.inside, at }, ...rows];
    save(next);
    setRows(next);
    setNow(at);
    setNotice(
      "Demo " + (last.inside ? "OUT" : "IN") + " recorded at " + time(at),
    );
  }
  return (
    <div className="app">
      <aside>
        <div className="brand">
          <span>
            <Icon name="building" />
          </span>
          Hostel Portal
        </div>
        <nav>
          {modules.map((m) => (
            <Link
              key={m.key}
              className={active.key === m.key ? "selected" : ""}
              to={m.route}
            >
              <Icon name={m.icon} />
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="asideFoot">
          Cedar House<small>Development preview · 0.1</small>
        </div>
      </aside>
      <main>
        <header>
          <div className="flex items-center gap-2">
            <Icon name="building" />
            Cedar House <span>/</span> Main Gate
          </div>
          <span>{db}</span>
        </header>
        <article>
          <div className="flex justify-between items-center gap-3">
            <h1>{active.title}</h1>
            <button
              onClick={() => {
                if (
                  confirm(
                    "Restore the fictional sample register on this browser?",
                  )
                ) {
                  const initial = sample();
                  save(initial);
                  setRows(initial);
                  setNotice("");
                }
              }}
            >
              <Icon name="reset" />
              Reset demo
            </button>
          </div>
          <p className="intro">
            Practice with fictional students. Movements stay in this browser.
          </p>
          {cards.includes("scan") && (
            <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
              <section className="hero card">
                <div className="flex gap-2 items-center">
                  <Icon name="scan" />
                  SCAN PREVIEW
                </div>
                <select
                  aria-label="Demo student"
                  value={student}
                  onChange={(e) => {
                    select(Number(e.target.value));
                    setNotice("");
                  }}
                >
                  {students.map((s, i) => (
                    <option key={i} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
                <p>
                  {code(student)} &nbsp; · &nbsp; Room {101 + student}
                </p>
                <div className="transitionRow">
                  <div>
                    Current status
                    <strong>{last.inside ? "Inside" : "Outside"}</strong>
                  </div>
                  <Icon name="arrow" />
                  <div>
                    Next scan
                    <strong>{last.inside ? "Check out" : "Check in"}</strong>
                  </div>
                </div>
                <button
                  className="primary"
                  disabled={expired || wait > 0}
                  onClick={scan}
                >
                  <Icon name="scan" />
                  {expired
                    ? "Expired QR"
                    : wait
                      ? "Scan again in " + wait + "s"
                      : "Simulate check-" + (last.inside ? "out" : "in")}
                </button>
                <div className="note" role="status">
                  {expired
                    ? "Scan today’s QR at the gate."
                    : notice || "A 60-second pause prevents duplicate scans."}
                </div>
              </section>
              <Daily now={now} />
            </div>
          )}
          {cards.includes("recent") && <Register rows={rows} />}
        </article>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <Routes>
      {modules.flatMap((m) =>
        [m.route, ...m.aliases].map((path) => (
          <Route key={path} path={path} element={<Portal />} />
        )),
      )}
    </Routes>
  </HashRouter>,
);
