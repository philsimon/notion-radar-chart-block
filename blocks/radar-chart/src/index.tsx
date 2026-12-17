import "@notionhq/custom-blocks/nds.css"
import { NotionDataSource } from "@notionhq/custom-blocks/data-sources"
import { NotionCustomBlock, useQuerySubscription } from "@notionhq/custom-blocks/react"
import ReactDOM from "react-dom/client"
import "./index.css"
import { AXES, COLORS, type Evaluation, MAX_SCORE, point, polygon } from "./radar"

const query = NotionDataSource.fromKey("evaluations").createQuery({})

const SIZE = 360
const CENTER = SIZE / 2
const RADIUS = 110

/** Splits a label into lines of about 16 characters, breaking at spaces. */
function wrap(label: string): string[] {
  const lines: string[] = []
  for (const word of label.split(" ")) {
    const last = lines.at(-1)
    if (last !== undefined && last.length + word.length < 16) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

function Message({ children }: { children: string }) {
  return (
    <main>
      <section className="card">
        <p className="muted">{children}</p>
      </section>
    </main>
  )
}

function App() {
  const snapshot = useQuerySubscription(query, { limit: 99 })

  if (snapshot.items.length === 0) {
    if (snapshot.status === "loading") return <Message>Loading evaluations…</Message>
    if (snapshot.status === "error") {
      return <Message>{`Connect your Employee Evaluations database. (${snapshot.error.message})`}</Message>
    }
  }

  const people: Evaluation[] = snapshot.items.flatMap(({ data }) => {
    const employee = data.getPropertyByKey("employee")
    if (employee?.type !== "title") return []
    const scores = AXES.map((axis) => {
      const prop = data.getPropertyByKey(axis.key)
      return prop?.type === "number" ? (prop.number ?? 0) : 0
    })
    return [{ name: (employee.title ?? []).map((t) => t.plainText).join("") || "Untitled", scores }]
  })

  if (snapshot.items.length > 0 && people.length === 0) {
    return <Message>Map Employee and the six score properties in the block's data settings.</Message>
  }

  const n = AXES.length
  const rings = Array.from({ length: MAX_SCORE }, (_, i) => i + 1)

  return (
    <main aria-labelledby="heading">
      <section className="card">
        <h1 id="heading">Employee Evaluations</h1>

        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Radar chart comparing ${people.length} employees on ${n} dimensions, scored 1 to ${MAX_SCORE}`}
        >
          {rings.map((ring) => (
            <polygon
              key={ring}
              className="ring"
              points={polygon(Array(n).fill(ring), RADIUS, CENTER, CENTER)}
            />
          ))}
          {AXES.map((axis, i) => {
            const end = point(i, n, MAX_SCORE, RADIUS, CENTER, CENTER)
            const label = point(i, n, MAX_SCORE + 1.1, RADIUS, CENTER, CENTER)
            const anchor = label.x < CENTER - 4 ? "end" : label.x > CENTER + 4 ? "start" : "middle"
            const lines = wrap(axis.label)
            return (
              <g key={axis.key}>
                <line className="spoke" x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} />
                <text className="axis-label" x={label.x} y={label.y} textAnchor={anchor} dominantBaseline="middle">
                  {lines.map((line, j) => (
                    <tspan key={line} x={label.x} dy={j === 0 ? `${-(lines.length - 1) * 0.6}em` : "1.2em"}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            )
          })}
          {rings.map((ring) => {
            const p = point(0, n, ring, RADIUS, CENTER, CENTER)
            return (
              <text key={ring} className="tick" x={p.x + 3} y={p.y} dominantBaseline="middle">
                {ring}
              </text>
            )
          })}
          {people.map((person, i) => {
            const color = COLORS[i % COLORS.length]
            return (
              <polygon
                key={person.name + i}
                className="series"
                points={polygon(person.scores, RADIUS, CENTER, CENTER)}
                stroke={color}
              />
            )
          })}
        </svg>

        <ul className="legend">
          {people.map((person, i) => (
            <li key={person.name + i}>
              <span className="swatch" style={{ background: COLORS[i % COLORS.length] }} />
              {person.name}
            </li>
          ))}
        </ul>

        <p className="muted">
          {`Scores run from 1 to ${MAX_SCORE}.`}
          {people.length > COLORS.length ? " Colors repeat after eight employees." : ""}
          {snapshot.hasMore ? " More rows exist than this block loads." : ""}
          {snapshot.status === "error" ? " Showing the last loaded data." : ""}
        </p>
      </section>
    </main>
  )
}

const root = document.getElementById("root")
if (!root) throw new Error("Missing #root element")

ReactDOM.createRoot(root).render(
  <NotionCustomBlock>
    <App />
  </NotionCustomBlock>
)
