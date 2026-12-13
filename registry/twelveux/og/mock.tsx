"use client"

import * as React from "react"

import { GlassStage } from "../glass/glass-stage"

import "./og.css"

const DEFAULT_HERO_SRC = "https://twelveux.vercel.app/og/hero.jpg"
const OPTIONS = ["Option 01", "Option 02", "Option 03", "Option 04", "Option 05"]
const PLANS = ["branding", "licensing", "support", "access"]
const WEEKDAYS = ["wk", "sun", "mon", "tue", "wed", "thu", "fri", "sat"]
const MONTHS = [
  "August",
  "September",
  "October",
]
const SEPT_2012 = [
  [35, 26, 27, 28, 29, 30, 31, 1],
  [36, 2, 3, 4, 5, 6, 7, 8],
  [37, 9, 10, 11, 12, 13, 14, 15],
  [38, 16, 17, 18, 19, 20, 21, 22],
  [39, 23, 24, 25, 26, 27, 28, 29],
  [40, 30, 1, 2, 3, 4, 5, 6],
]

export type TwelveMockProps = {
  variant?: "og" | "glass"
  heroSrc?: string
  homeHref?: string
  ogHref?: string
  kitHref?: string
  waitlistHref?: string
  heading?: string
  mainId?: string
}

export function OgMock(props: Omit<TwelveMockProps, "variant">) {
  return <TwelveMock variant="og" {...props} />
}

export function GlassKitMock(props: Omit<TwelveMockProps, "variant">) {
  return <TwelveMock variant="glass" {...props} />
}

export function TwelveMock({
  variant = "og",
  heroSrc = DEFAULT_HERO_SRC,
  homeHref,
  ogHref,
  kitHref,
  waitlistHref,
  heading,
  mainId,
}: TwelveMockProps) {
  const [mode, setMode] = React.useState<"og" | "glass">(variant)
  React.useEffect(() => {
    setMode(variant)
  }, [variant])

  const [text, setText] = React.useState("")
  const [query, setQuery] = React.useState("")
  const [value, setValue] = React.useState(50)
  const [on, setOn] = React.useState(true)
  const [path, setPath] = React.useState("/MacSSD/Users...")
  const [selectA, setSelectA] = React.useState("Option 04")
  const [selectB, setSelectB] = React.useState("Option 04")
  const [openA, setOpenA] = React.useState(true)
  const [openB, setOpenB] = React.useState(true)
  const [openC, setOpenC] = React.useState(true)
  const [hotA, setHotA] = React.useState("Option 02")
  const [hotB, setHotB] = React.useState("Option 02")
  const [picked, setPicked] = React.useState(["Option 01", "Option 04", "Option 05"])
  const [denied, setDenied] = React.useState(["Option 02", "Option 03"])
  const [plan, setPlan] = React.useState("access")
  const [page, setPage] = React.useState(1)
  const [tab, setTab] = React.useState("Tab 01")
  const [acc, setAcc] = React.useState("Vertical")
  const [hAcc, setHAcc] = React.useState("Horizontal")
  const [monthIndex, setMonthIndex] = React.useState(1)
  const [day, setDay] = React.useState(13)
  const [openCal, setOpenCal] = React.useState(true)

  const glass = mode === "glass"
  const resolvedHeading =
    heading ?? (glass ? "twelve.ux Glass Kit showcase" : "twelve.ux OG chrome showcase")
  const dateDisplay = `${String(monthIndex + 8).padStart(2, "0")}/${String(day).padStart(2, "0")}/2012`

  const pageInner = (
    <div className={glass ? "theme-glass og-page" : "theme-og og-page"}>
      <div className="og-wrap">
        <header className="og-header">
          {homeHref ? (
            <a href={homeHref} className="og-wordmark">
              twelve.ux
            </a>
          ) : (
            <span className="og-wordmark">twelve.ux</span>
          )}
          <nav className="og-nav" aria-label="Showcase sections">
            <span className="og-nav-active" {...face(glass)}>
              components
            </span>
            <a href="#usage">usage</a>
            <a href={waitlistHref ?? "#access"}>access</a>
            <a href={waitlistHref ?? "#support"}>notify</a>
          </nav>
          <div className="og-switch" role="group" aria-label="Theme variant">
            {ogHref ? (
              <a href={ogHref} data-active={!glass} aria-current={!glass ? "page" : undefined}>
                og
              </a>
            ) : (
              <button
                type="button"
                data-active={!glass}
                aria-pressed={!glass}
                onClick={() => setMode("og")}
              >
                og
              </button>
            )}
            {kitHref ? (
              <a href={kitHref} data-active={glass} aria-current={glass ? "page" : undefined}>
                glass
              </a>
            ) : (
              <button
                type="button"
                data-active={glass}
                aria-pressed={glass}
                onClick={() => setMode("glass")}
              >
                glass
              </button>
            )}
          </div>
        </header>

        <main id={mainId}>
          <h1 className="og-sr-only">{resolvedHeading}</h1>

          <section className="og-hero" aria-label="Hero banner">
            <button
              className="og-arrow og-arrow-prev"
              type="button"
              aria-label="Previous slide"
              onClick={() => setPage((p) => (p > 1 ? p - 1 : 3))}
              {...face(glass)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <img src={heroSrc} crossOrigin="anonymous" alt="Urban street backdrop" />
            <button
              className="og-arrow og-arrow-next"
              type="button"
              aria-label="Next slide"
              onClick={() => setPage((p) => (p < 3 ? p + 1 : 1))}
              {...face(glass)}
            >
              <span aria-hidden="true">›</span>
            </button>
          </section>

          <div className="og-sheet">
            <div className="og-top">
              <div className="og-top-left">
                <section className="og-toolbar" aria-label="Toolbar controls">
                  <input
                    className="og-face og-input"
                    aria-label="Sample text field"
                    placeholder="text field"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    {...face(glass)}
                  />
                  <button className="og-face" type="button" {...face(glass)}>
                    button
                  </button>
                  <button
                    className="og-face"
                    type="button"
                    style={{ color: "#e2187a", fontStyle: "italic" }}
                    {...face(glass)}
                  >
                    hovered
                  </button>
                  <button className="og-face" type="button" data-state="active" {...face(glass)}>
                    active
                  </button>
                  <div className="og-search" {...face(glass)}>
                    <input
                      className="og-face"
                      aria-label="Search components"
                      placeholder="Search..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    <button className="og-face og-icon-btn" type="button" aria-label="Submit search">
                      <svg
                        aria-hidden="true"
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="11" cy="11" r="7" />
                        <path d="M20 20l-3.5-3.5" />
                      </svg>
                    </button>
                  </div>
                </section>
                <section className="og-row2" aria-label="Slider, toggle, and file path">
                  <div className="og-slider">
                    <span className="og-bubble" style={{ left: `${value}%` }} aria-hidden="true" {...face(glass)}>
                      {value}
                    </span>
                    <input
                      type="range"
                      aria-label="Percentage slider"
                      min={0}
                      max={100}
                      value={value}
                      style={{ ["--pct" as string]: `${value}%` }}
                      onChange={(e) => setValue(Number(e.target.value))}
                    />
                    <div className="og-ticks" aria-hidden="true">
                      {Array.from({ length: 21 }, (_, i) => (
                        <i key={i} style={{ height: i % 5 === 0 ? 11 : 6 }} />
                      ))}
                    </div>
                  </div>
                  <div className="og-toggle" role="group" aria-label="Power switch">
                    <span aria-hidden="true">off</span>
                    <button
                      type="button"
                      className="og-face"
                      aria-label="Turn off"
                      aria-pressed={!on}
                      data-on={!on ? "true" : "false"}
                      onClick={() => setOn(false)}
                      {...face(glass)}
                    >
                      {!on ? "off" : ""}
                    </button>
                    <button
                      type="button"
                      className="og-face"
                      aria-label="Turn on"
                      aria-pressed={on}
                      data-on={on ? "true" : "false"}
                      onClick={() => setOn(true)}
                      {...face(glass)}
                    >
                      {on ? "on" : ""}
                    </button>
                    <span aria-hidden="true">on</span>
                  </div>
                  <div className="og-file" {...face(glass)}>
                    <input
                      className="og-face og-path"
                      aria-label="File path"
                      value={path}
                      onChange={(e) => setPath(e.target.value)}
                    />
                    <button className="og-face" type="button">
                      browse
                    </button>
                  </div>
                </section>
              </div>
              <div className="og-dateblock">
                <div className="og-date" {...face(glass)}>
                  <button
                    className="og-face"
                    type="button"
                    aria-expanded={openCal}
                    aria-label={`Selected date ${dateDisplay}, toggle calendar`}
                    onClick={() => setOpenCal((v) => !v)}
                  >
                    {dateDisplay}
                  </button>
                  <button
                    className="og-face og-icon-btn"
                    type="button"
                    aria-expanded={openCal}
                    aria-label="Toggle calendar"
                    onClick={() => setOpenCal((v) => !v)}
                  >
                    <span aria-hidden="true">▾</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="og-board">
              <section className="og-selects" aria-label="Select and multi-select menus">
                <Select
                  label="Primary option"
                  open={openA}
                  value={selectA}
                  hot={hotA}
                  glass={glass}
                  onOpen={() => setOpenA((v) => !v)}
                  onChange={setSelectA}
                  onHot={setHotA}
                />
                <Select
                  label="Secondary option"
                  open={openB}
                  value={selectB}
                  hot={hotB}
                  glass={glass}
                  onOpen={() => setOpenB((v) => !v)}
                  onChange={setSelectB}
                  onHot={setHotB}
                />
                <Multi
                  open={openC}
                  glass={glass}
                  picked={picked}
                  denied={denied}
                  onOpen={() => setOpenC((v) => !v)}
                  onToggle={(name) => {
                    setPicked((cur) => (cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name]))
                    setDenied((cur) => cur.filter((n) => n !== name))
                  }}
                  onDeny={(name) => {
                    setDenied((cur) => (cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name]))
                    setPicked((cur) => cur.filter((n) => n !== name))
                  }}
                />
              </section>
              <div className="og-east-block">
                <div className="og-east-top">
                  <div className="og-plans" id="support" {...face(glass)}>
                    <h2>Plans</h2>
                    {PLANS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={plan === item}
                        data-active={plan === item}
                        onClick={() => setPlan(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <div className="og-cal-price">
                    {openCal ? (
                      <div className="og-cal" {...face(glass)}>
                        <div className="og-cal-pointer" aria-hidden="true" />
                        <div className="og-cal-head">
                          <button
                            type="button"
                            className="og-face"
                            aria-label="Previous month"
                            onClick={() => setMonthIndex((i) => (i > 0 ? i - 1 : MONTHS.length - 1))}
                          >
                            <span aria-hidden="true">‹</span>
                          </button>
                          <span>{MONTHS[monthIndex]}</span>
                          <button
                            type="button"
                            className="og-face"
                            aria-label="Next month"
                            onClick={() => setMonthIndex((i) => (i + 1) % MONTHS.length)}
                          >
                            <span aria-hidden="true">›</span>
                          </button>
                        </div>
                        <table>
                          <thead>
                            <tr>
                              {WEEKDAYS.map((d) => (
                                <th key={d} scope="col">
                                  {d}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {SEPT_2012.map((row) => (
                              <tr key={row[0]}>
                                {row.map((cell, i) => {
                                  const out = i !== 0 && ((cell > 23 && row[0] === 35) || (cell < 7 && row[0] === 40))
                                  const selected = cell === day && i !== 0 && !out
                                  return (
                                    <td
                                      key={`${row[0]}-${i}`}
                                      className={[
                                        i === 0 ? "wk" : "",
                                        selected ? "sel" : "",
                                        out ? "out" : "",
                                        i === 0 && row[0] === 37 ? "mark" : "",
                                      ]
                                        .filter(Boolean)
                                        .join(" ")}
                                    >
                                      {i === 0 ? (
                                        cell
                                      ) : (
                                        <button
                                          type="button"
                                          aria-label={`${MONTHS[monthIndex]} ${cell}`}
                                          aria-pressed={selected}
                                          onClick={() => setDay(cell)}
                                        >
                                          {cell}
                                        </button>
                                      )}
                                    </td>
                                  )
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                    <div className="og-price" id="access" {...face(glass)}>
                      <span className="og-ribbon-wrap">
                        <span className="og-ribbon">free</span>
                        <i className="og-ribbon-fold" aria-hidden="true" />
                      </span>
                      <div className="og-price-lead">
                        <span>registry open</span>
                        <span>packs soon</span>
                      </div>
                      <div className="og-price-grid">
                        <span>shadcn CLI</span>
                        <span>+ shaders</span>
                        <span>+ team kit</span>
                        <span className="og-pill" data-tone="free">
                          free
                        </span>
                        {waitlistHref ? (
                          <a href={waitlistHref} className="og-pill" data-tone="mid">
                            pro · soon
                          </a>
                        ) : (
                          <span className="og-pill" data-tone="mid">
                            pro · soon
                          </span>
                        )}
                        {waitlistHref ? (
                          <a href={waitlistHref} className="og-pill" data-tone="pro">
                            notify
                          </a>
                        ) : (
                          <span className="og-pill" data-tone="pro">
                            notify
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <nav className="og-pager" aria-label="Pagination">
                  {[
                    { id: "first", aria: "First page", action: () => setPage(1) },
                    { id: "prev", aria: "Previous page", text: "‹", action: () => setPage((p) => Math.max(1, p - 1)) },
                    { id: "01", aria: "Page 1", text: "01", pageNum: 1, action: () => setPage(1) },
                    { id: "02", aria: "Page 2", text: "02", pageNum: 2, action: () => setPage(2) },
                    { id: "03", aria: "Page 3", text: "03", pageNum: 3, action: () => setPage(3) },
                    { id: "next", aria: "Next page", text: "›", action: () => setPage((p) => Math.min(3, p + 1)) },
                    { id: "last", aria: "Last page", action: () => setPage(3) },
                  ].map((item) => {
                    const isCurrent = item.pageNum === page
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="og-face"
                        aria-label={item.aria}
                        aria-current={isCurrent ? "page" : undefined}
                        data-state={isCurrent ? "active" : undefined}
                        onClick={item.action}
                        {...face(glass)}
                      >
                        {item.id === "first" || item.id === "last" ? (
                          <span className="og-dots" aria-hidden="true">
                            <i />
                            <i />
                            <i />
                            <i />
                          </span>
                        ) : (
                          <span aria-hidden={item.id === "prev" || item.id === "next" ? true : undefined}>
                            {item.text}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </nav>
              </div>
            </div>
          </div>
          <p className="og-copy">© 2012 twelve</p>

          <section className="og-lower" id="usage" aria-label="Tabs and accordions">
            <div className="og-tabs" {...face(glass)}>
              <div className="og-tabbar" role="tablist" aria-label="Sample tabs">
                {["Tab 01", "Tab 02", "Tab 03"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={tab === item}
                    data-active={tab === item}
                    onClick={() => setTab(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="og-tab-body" role="tabpanel">
                {tab === "Tab 01" && "Basic Tab Navigation — free twelveux registry showcase."}
                {tab === "Tab 02" && "Switch between classic chrome and GlassStage lens material."}
                {tab === "Tab 03" && "Install with shadcn add and customize every surface."}
              </div>
            </div>
            <div className="og-acc-stack">
              <div className="og-acc og-acc-h" {...face(glass)}>
                {[
                  { id: "Horizontal", body: "This is a really cool addition to the user experience." },
                  { id: "Accordion", body: "Another really cool addition to the user experience." },
                  { id: "Menu", body: "Menus belong in here too. Click the spine." },
                ].map((panel) => {
                  const open = hAcc === panel.id
                  return (
                    <div key={panel.id} className="og-hacc-pane" data-open={open}>
                      <button
                        type="button"
                        className="og-side-label"
                        aria-expanded={open}
                        data-active={open}
                        onClick={() => setHAcc(panel.id)}
                      >
                        {panel.id.toUpperCase()}
                      </button>
                      {open ? <p>{panel.body}</p> : null}
                    </div>
                  )
                })}
              </div>
              <div className="og-acc" {...face(glass)}>
                {["Vertical", "Accordion", "Menu"].map((item) => (
                  <div key={item} className="og-acc-item">
                    <button
                      type="button"
                      aria-expanded={acc === item}
                      onClick={() => setAcc(item)}
                    >
                      {item}
                    </button>
                    {acc === item ? <p>Another really cool addition to the user experience.</p> : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )

  if (!glass) return pageInner

  return (
    <div data-glass-over-scene>
      <img
        data-glass-scene
        src={heroSrc}
        crossOrigin="anonymous"
        alt=""
        className="pointer-events-none fixed inset-0 z-0 h-svh w-full object-cover"
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-black/25" />
      <GlassStage>{pageInner}</GlassStage>
    </div>
  )
}

function face(glass: boolean) {
  if (!glass) return {}
  return { "data-glass-face": true as const }
}

function Select({
  label,
  open,
  value,
  hot,
  glass,
  onOpen,
  onChange,
  onHot,
}: {
  label: string
  open: boolean
  value: string
  hot: string
  glass: boolean
  onOpen: () => void
  onChange: (value: string) => void
  onHot: (value: string) => void
}) {
  return (
    <div className="og-select">
      <button
        type="button"
        className="og-select-head"
        aria-label={`${label}: ${value}`}
        aria-expanded={open}
        onClick={onOpen}
        {...face(glass)}
      >
        <span>{value}</span>
        <em aria-hidden="true">▾</em>
      </button>
      {open ? (
        <div className="og-list" role="listbox" aria-label={label} {...face(glass)}>
          {OPTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected={item === value}
              data-hot={item === hot}
              data-chosen={item === value}
              onMouseEnter={() => onHot(item)}
              onClick={() => onChange(item)}
            >
              <span>{item}</span>
              {item === value ? (
                <span className="og-check" aria-hidden="true">
                  ✓
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function Multi({
  open,
  glass,
  picked,
  denied,
  onOpen,
  onToggle,
  onDeny,
}: {
  open: boolean
  glass: boolean
  picked: string[]
  denied: string[]
  onOpen: () => void
  onToggle: (name: string) => void
  onDeny: (name: string) => void
}) {
  return (
    <div className="og-multi">
      <button
        type="button"
        className="og-select-head"
        aria-label="Multi-select options"
        aria-expanded={open}
        onClick={onOpen}
        {...face(glass)}
      >
        <span>Option 01...</span>
        <em aria-hidden="true">▾</em>
      </button>
      {open ? (
        <div className="og-list" {...face(glass)}>
          {OPTIONS.map((item) => (
            <div key={item} className="og-item">
              <span>{item}</span>
              <span style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className="og-box"
                  onClick={() => onToggle(item)}
                  aria-label={`Allow ${item}`}
                  aria-pressed={picked.includes(item)}
                >
                  {picked.includes(item) ? (
                    <span className="og-check" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                </button>
                <button
                  type="button"
                  className="og-box"
                  onClick={() => onDeny(item)}
                  aria-label={`Deny ${item}`}
                  aria-pressed={denied.includes(item)}
                >
                  {denied.includes(item) ? (
                    <span className="og-x" aria-hidden="true">
                      ✕
                    </span>
                  ) : null}
                </button>
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
