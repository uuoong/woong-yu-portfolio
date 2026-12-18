import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react"

/**
 * Preloader.jsx — 3D Cube Rolling Preloader → Landing
 *
 * 시퀀스
 *  1. 핑크 빈 화면
 *  2. 화면 중앙에서 바깥으로 블록들이 큐브처럼 회전하며 랜덤 단어 노출
 *  3. 블록이 다시 회전하며 라임 면으로 덮임 → 라임 빈 화면
 *  4. 중앙에 "I" "am" "Designer" 가 단어별로 큐브 롤링 등장
 *  5. 마지막 단어가 roles 순서대로 롤링 교체
 *  6. 마지막 롤링으로 이름 등장
 *  7. 오버레이가 위로 슬라이드 아웃 → 랜딩 등장
 *
 * 성능 설계
 *  - 의존성: React만 사용 (framer-motion 등 애니메이션 라이브러리 없음)
 *  - 모든 롤링은 CSS keyframes + transform(3D) 으로 GPU 합성 처리 → 재생 중 JS/리렌더 0
 *  - 그리드 셀 위치·폭은 "읽기 1회 → 쓰기 1회" 배치로 측정 (레이아웃 스래싱 없음)
 *  - 화면 밖 셀은 visibility:hidden 처리해 레이어 생성·애니메이션 제외
 *  - 핑크 면은 배경과 같으므로 렌더하지 않음 → 셀당 면 2개만 사용
 *  - 랜덤 그리드는 마운트 후 생성 (SSR 하이드레이션 불일치 방지)
 *  - 오버레이 contain:strict 로 내부 변화가 페이지 레이아웃에 영향 X
 *  - window load 완료 전이면 시퀀스 후 대기 (maxWait 상한), 종료 후 오버레이 언마운트
 *  - prefers-reduced-motion 대응
 */

/* =========================================================
 * CONFIG — 여기만 수정하면 됩니다
 * ======================================================= */
export const CONFIG = {
    colors: {
        pink: "#FF3E9A", // 1단계 배경
        lime: "#CCFF00", // 3단계 이후 배경
        block: "#2B2BFF", // 블록 배경
        blockText: "#CCFF00", // 블록 글자
    },
    fontFamily: '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif',

    // 2단계: 그리드에 랜덤 배치될 단어들
    gridWords: [
        "Design",
        "Interface",
        "Motion",
        "Pixel",
        "System",
        "Layout",
        "Prototype",
        "Typography",
        "Grid",
        "Flow",
        "Brand",
        "Research",
    ],

    // 4~6단계: headline 이 먼저 나오고, roles 가 차례로 교체된 뒤 name 으로 끝남
    headline: ["I", "am"],
    roles: ["Designer", "Thinker", "Maker"],
    name: "Juun",

    // roles 의 블록 색 (순서대로 순환). 첫 번째는 headline 과 같아 하나의 바처럼 보임
    rollPalette: [
        { bg: "#2B2BFF", fg: "#CCFF00" },
        { bg: "#111111", fg: "#CCFF00" },
        { bg: "#2B2BFF", fg: "#CCFF00" },
    ],
    namePalette: { bg: "#FF3E9A", fg: "#FFFFFF" },

    // 타이밍 — grid 는 초(s), text 는 밀리초(ms)
    grid: {
        dur: 0.62, // 블록 1회 회전 시간
        spreadA: 0.95, // 단어 면 노출이 중앙→가장자리로 퍼지는 시간
        startB: 0.85, // 라임 면 회전 시작 시점
        spreadB: 0.95, // 라임 면이 퍼지는 시간
        jitter: 0.18, // 셀별 랜덤 지연
        minHold: 0.12, // 단어 면이 최소한 보이는 시간
    },
    text: {
        startDelay: 250, // 라임 화면 후 첫 단어까지
        rollDur: 620, // 단어 1회 롤링 시간
        wordStagger: 170, // headline 단어 간 간격
        hold: 380, // roles 사이 멈춤
        finalHold: 850, // 이름 등장 후 멈춤
    },
    exitDur: 1100, // 오버레이 슬라이드 아웃 (ms)
    maxWait: 10000, // window load 대기 상한 (ms)
    oncePerSession: false, // true 면 같은 탭 세션에서 1회만 재생
}

/* ========================================================= */

const EASE = "cubic-bezier(.7,0,.3,1)"
const EASE_OUT = "cubic-bezier(.76,0,.24,1)"
const SESSION_KEY = "juun-preloader-seen"
const useIsoLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect

function pick(list, prev) {
    let w
    do {
        w = list[(Math.random() * list.length) | 0]
    } while (list.length > 1 && w === prev)
    return w
}

// 폰트 로드 전 측정하면 폭이 틀어지므로 대기 (상한 있음)
function waitFonts(ms = 1500) {
    const ready =
        typeof document !== "undefined" && document.fonts
            ? document.fonts.ready
            : Promise.resolve()
    return Promise.race([ready, new Promise((r) => setTimeout(r, ms))])
}

/* ---------------------------------------------------------
 * 2~3단계: Cube Grid
 *   셀 = 가로 회전 큐브. 면 1(단어) → 면 2(라임)
 *   애니메이션 A: rotateY 0 → -90 (단어 면 정면)
 *   애니메이션 B: rotateY -90 → -180 (라임 면 정면)
 * ------------------------------------------------------- */
function RollGrid({ cfg, onDone }) {
    const rootRef = useRef(null)
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    const [layout, setLayout] = useState(null)
    const [playing, setPlaying] = useState(false)

    // 레이아웃 생성 (클라이언트에서만)
    useEffect(() => {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const targetRow = vw < 640 ? 40 : 66
        const rowCount = Math.max(8, Math.round(vh / targetRow))
        const rowH = Math.ceil(vh / rowCount)
        const fontSize = Math.round(rowH * 0.72)
        const rows = []
        for (let r = 0; r < rowCount; r++) {
            // 행마다 시작 위치를 어긋나게 (참고 영상의 "ATION ANIMATION" 패턴)
            const offset = Math.round(
                fontSize * (r % 2 ? 2.4 : 0.6) + Math.random() * fontSize
            )
            const need = vw + offset + fontSize * 4
            const cells = []
            let est = 0
            let prev
            while (est < need) {
                const w = pick(cfg.gridWords, prev)
                prev = w
                cells.push(w)
                est += (w.length * 0.56 + 0.56) * fontSize
            }
            rows.push({ offset, cells })
        }
        setLayout({ rows, rowH, fontSize })
    }, [cfg.gridWords])

    // 측정(읽기 1회) → CSS 변수 주입(쓰기 1회) → 재생
    useIsoLayoutEffect(() => {
        if (!layout) return
        let cancelled = false
        let timer = 0
        let raf = 0
        waitFonts().then(() => {
            const root = rootRef.current
            if (cancelled || !root) return
            const g = cfg.grid
            const vw = window.innerWidth
            const vh = window.innerHeight
            const cx = vw / 2
            const cy = vh / 2
            const cells = root.querySelectorAll(".jpl-cell")
            const rects = Array.from(cells, (el) => el.getBoundingClientRect())
            let end = 0
            cells.forEach((el, i) => {
                const r = rects[i]
                if (r.right <= 0 || r.left >= vw) {
                    el.classList.add("is-off")
                    return
                }
                const dx = Math.abs(r.left + r.width / 2 - cx) / cx
                const dy = Math.abs(r.top + r.height / 2 - cy) / cy
                const d = Math.min(1, dx * 0.55 + dy * 0.7) // 중앙에서 퍼지는 다이아몬드형
                const dA = d * g.spreadA + Math.random() * g.jitter
                const dB = Math.max(
                    g.startB + d * g.spreadB + Math.random() * g.jitter,
                    dA + g.dur + g.minHold
                )
                el.style.setProperty("--w", `${r.width}px`)
                el.style.setProperty("--dA", `${dA.toFixed(3)}s`)
                el.style.setProperty("--dB", `${dB.toFixed(3)}s`)
                if (dB + g.dur > end) end = dB + g.dur
            })
            raf = requestAnimationFrame(() => {
                setPlaying(true)
                timer = setTimeout(() => doneRef.current(), end * 1000 + 60)
            })
        })
        return () => {
            cancelled = true
            cancelAnimationFrame(raf)
            clearTimeout(timer)
        }
    }, [layout])

    return (
        <div
            ref={rootRef}
            className={`jpl-grid${playing ? " is-playing" : ""}`}
            aria-hidden="true"
            style={
                layout
                    ? {
                          fontSize: layout.fontSize,
                          lineHeight: `${layout.rowH}px`,
                      }
                    : undefined
            }
        >
            {layout &&
                layout.rows.map((row, r) => (
                    <div
                        key={r}
                        className="jpl-row"
                        style={{ height: layout.rowH, marginLeft: -row.offset }}
                    >
                        {row.cells.map((w, c) => (
                            <span key={c} className="jpl-cell">
                                <span className="jpl-sizer">{w}</span>
                                <span className="jpl-cube">
                                    <span className="jpl-face jpl-f1">{w}</span>
                                    <span className="jpl-face jpl-f2" />
                                </span>
                            </span>
                        ))}
                    </div>
                ))}
        </div>
    )
}

/* ---------------------------------------------------------
 * 4~6단계: Roller (폭이 다른 두 면을 가진 큐브)
 *   현재 면 폭 Wa, 다음 면 폭 Wb.
 *   다음 면은 현재 면의 오른쪽 모서리에 90° 로 붙어 있고,
 *   큐브 전체가 (Wa/2, -Wa/2) 축을 중심으로 -90° 회전 →
 *   다음 면이 정확히 원래 자리(z=0)에 정면으로 안착.
 *   (참고 영상처럼 두 면이 모서리를 공유하며 회전)
 * ------------------------------------------------------- */
function Roller({ items, colors, widths, index, dur, instant }) {
    const [shown, setShown] = useState(index)
    const from = instant ? index : shown
    const to = index
    const rolling = from !== to
    const firstW = widths.find((w) => w > 0) || 0
    const wTo = widths[to] || firstW
    const wFrom = items[from] == null ? wTo : widths[from]
    const slotW = rolling ? wTo : items[from] == null ? firstW : widths[from]

    return (
        <span
            className="jpl-slot"
            style={{ width: slotW, transitionDuration: `${dur}ms` }}
        >
            <span
                className={`jpl-rcube${rolling ? " is-rolling" : ""}`}
                style={{ "--wa": `${wFrom}px`, animationDuration: `${dur}ms` }}
                onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) setShown(to)
                }}
            >
                {items[from] != null && (
                    <span
                        key={from}
                        className="jpl-word"
                        style={{
                            width: widths[from],
                            "--bg": colors[from].bg,
                            "--fg": colors[from].fg,
                        }}
                    >
                        {items[from]}
                    </span>
                )}
                {rolling && items[to] != null && (
                    <span
                        key={to}
                        className="jpl-word is-next"
                        style={{
                            width: wTo,
                            left: wFrom,
                            "--bg": colors[to].bg,
                            "--fg": colors[to].fg,
                        }}
                    >
                        {items[to]}
                    </span>
                )}
            </span>
        </span>
    )
}

function TextStage({ cfg, reduce, onDone }) {
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    const measureRef = useRef(null)

    const slots = useMemo(() => {
        const base = { bg: cfg.colors.block, fg: cfg.colors.blockText }
        const head = cfg.headline.map((w) => ({
            items: [null, w],
            colors: [null, base],
        }))
        const roll = [...cfg.roles, cfg.name]
        const colors = roll.map((_, i) =>
            i === roll.length - 1
                ? cfg.namePalette
                : cfg.rollPalette[i % cfg.rollPalette.length]
        )
        return [...head, { items: [null, ...roll], colors: [null, ...colors] }]
    }, [cfg])

    const [widths, setWidths] = useState(null)
    const [idx, setIdx] = useState(() => slots.map(() => 0))

    // 모든 단어 폭 1회 측정
    useIsoLayoutEffect(() => {
        let cancelled = false
        waitFonts().then(() => {
            const m = measureRef.current
            if (cancelled || !m) return
            setWidths(
                slots.map((s, si) =>
                    s.items.map((it, ii) => {
                        if (it == null) return 0
                        const el = m.querySelector(`[data-k="${si}-${ii}"]`)
                        return el ? el.getBoundingClientRect().width : 0
                    })
                )
            )
        })
        return () => {
            cancelled = true
        }
    }, [slots])

    // 타임라인
    useEffect(() => {
        if (!widths) return
        const T = cfg.text
        if (reduce) {
            setIdx(slots.map((s) => s.items.length - 1))
            const t = setTimeout(() => doneRef.current(), 900)
            return () => clearTimeout(t)
        }
        const timers = []
        const bump = (slot, at) =>
            timers.push(
                setTimeout(() => {
                    setIdx((prev) => {
                        const next = prev.slice()
                        next[slot] += 1
                        return next
                    })
                }, at)
            )
        const last = slots.length - 1
        let t = T.startDelay
        for (let s = 0; s < last; s++) {
            bump(s, t)
            t += T.wordStagger
        }
        const rolls = slots[last].items.length - 1
        for (let k = 0; k < rolls; k++) {
            bump(last, t)
            t += T.rollDur + (k === rolls - 1 ? T.finalHold : T.hold)
        }
        timers.push(setTimeout(() => doneRef.current(), t))
        return () => timers.forEach(clearTimeout)
    }, [widths])

    const finalSentence = [...cfg.headline, cfg.name].join(" ")

    return (
        <div className="jpl-stage">
            <div ref={measureRef} className="jpl-measure" aria-hidden="true">
                {slots.map((s, si) =>
                    s.items.map((it, ii) =>
                        it == null ? null : (
                            <span
                                key={`${si}-${ii}`}
                                data-k={`${si}-${ii}`}
                                className="jpl-word"
                            >
                                {it}
                            </span>
                        )
                    )
                )}
            </div>
            {widths && (
                <div className="jpl-line" aria-label={finalSentence}>
                    {slots.map((s, si) => (
                        <Roller
                            key={si}
                            items={s.items}
                            colors={s.colors}
                            widths={widths[si]}
                            index={idx[si]}
                            dur={cfg.text.rollDur}
                            instant={reduce}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

/* ---------------------------------------------------------
 * Preloader (default export)
 *   <Preloader><YourLanding /></Preloader>
 *   children 이 없으면 SampleLanding 표시
 * ------------------------------------------------------- */
export default function Preloader({ children, config }) {
    const cfg = useMemo(() => ({ ...CONFIG, ...config }), [config])
    // idle: SSR/첫 페인트 (핑크 빈 화면) → grid → text → exit → done
    const [phase, setPhase] = useState("idle")
    const [reduce, setReduce] = useState(false)
    const loadedRef = useRef(false)
    const startRef = useRef(0)
    const waitRef = useRef(0)

    useIsoLayoutEffect(() => {
        const r = !!(
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
        let seen = false
        if (cfg.oncePerSession) {
            try {
                seen = !!sessionStorage.getItem(SESSION_KEY)
            } catch (e) {}
        }
        startRef.current = performance.now()
        setReduce(r)
        setPhase(seen ? "done" : r ? "text" : "grid")
    }, [])

    // 실제 페이지 로드 추적
    useEffect(() => {
        if (document.readyState === "complete") {
            loadedRef.current = true
            return
        }
        const on = () => (loadedRef.current = true)
        window.addEventListener("load", on, { once: true })
        return () => window.removeEventListener("load", on)
    }, [])

    // 로딩 중 스크롤 잠금
    const locked = phase !== "done"
    useEffect(() => {
        if (!locked) return
        const el = document.documentElement
        const prev = el.style.overflow
        el.style.overflow = "hidden"
        return () => {
            el.style.overflow = prev
        }
    }, [locked])

    useEffect(() => () => clearInterval(waitRef.current), [])

    const onGridDone = useCallback(() => setPhase("text"), [])
    const onTextDone = useCallback(() => {
        const go = () => setPhase("exit")
        if (loadedRef.current) return go()
        const deadline = startRef.current + cfg.maxWait
        waitRef.current = setInterval(() => {
            if (loadedRef.current || performance.now() > deadline) {
                clearInterval(waitRef.current)
                go()
            }
        }, 100)
    }, [cfg.maxWait])

    const onOverlayEnd = (e) => {
        if (e.target !== e.currentTarget || phase !== "exit") return
        setPhase("done")
        try {
            sessionStorage.setItem(SESSION_KEY, "1")
        } catch (err) {}
    }

    const vars = {
        "--pink": cfg.colors.pink,
        "--lime": cfg.colors.lime,
        "--block": cfg.colors.block,
        "--block-text": cfg.colors.blockText,
        "--font": cfg.fontFamily,
        "--dur": `${cfg.grid.dur}s`,
        "--exit-dur": `${cfg.exitDur}ms`,
    }

    const isText = phase === "text" || phase === "exit"
    const revealed = phase === "exit" || phase === "done"
    const overlayClass =
        "jpl-root" +
        (isText ? " is-lime" : "") +
        (phase === "exit" ? " is-exiting" : "") +
        (reduce ? " is-reduced" : "")

    return (
        <>
            <style>{CSS}</style>
            {/* 랜딩은 처음부터 마운트 → 프리로더 재생 중 이미지 등 에셋이 함께 로드됨 */}
            <div
                className={`jpl-landing${revealed ? " is-revealed" : ""}`}
                aria-hidden={!revealed}
                style={vars}
            >
                {children ?? <SampleLanding name={cfg.name} />}
            </div>
            {phase !== "done" && (
                <div
                    className={overlayClass}
                    style={vars}
                    role="status"
                    aria-label="Loading"
                    onTransitionEnd={onOverlayEnd}
                >
                    {phase === "grid" && (
                        <RollGrid cfg={cfg} onDone={onGridDone} />
                    )}
                    {isText && (
                        <TextStage
                            cfg={cfg}
                            reduce={reduce}
                            onDone={onTextDone}
                        />
                    )}
                </div>
            )}
        </>
    )
}

/* ---------------------------------------------------------
 * 샘플 랜딩 (실제 랜딩으로 교체하세요)
 * 부모의 .is-revealed 클래스에 반응해 등장
 * ------------------------------------------------------- */
export function SampleLanding({ name = "Juun" }) {
    const lines = ["UI/UX Designer", "crafting calm,", "useful interfaces."]
    return (
        <main className="jpl-sample">
            <nav className="jpl-s-row jpl-s-fade">
                <strong>{name}</strong>
                <span className="jpl-s-links">
                    <a href="#work">Work</a>
                    <a href="#about">About</a>
                    <a href="#contact">Contact</a>
                </span>
            </nav>
            <h1 className="jpl-s-title">
                {lines.map((l, i) => (
                    <span key={l} className="jpl-s-line">
                        <span style={{ "--i": i }}>{l}</span>
                    </span>
                ))}
            </h1>
            <footer className="jpl-s-row jpl-s-fade">
                <span>Selected work</span>
                <span>Scroll ↓</span>
            </footer>
        </main>
    )
}

/* ---------------------------------------------------------
 * Styles
 * ------------------------------------------------------- */
const CSS = `
.jpl-root,.jpl-root *{box-sizing:border-box}
.jpl-root{
  position:fixed;inset:0;z-index:9999;overflow:hidden;contain:strict;
  background:var(--pink);font-family:var(--font);font-weight:400;
  -webkit-font-smoothing:antialiased;
}
.jpl-root.is-lime{background:var(--lime)}
.jpl-root.is-exiting{transform:translate3d(0,-100%,0);transition:transform var(--exit-dur) ${EASE_OUT} .1s}
.jpl-root.is-exiting.is-reduced{transform:none;opacity:0;transition:opacity .4s ease}

/* ---- grid ---- */
.jpl-grid{position:absolute;inset:0;overflow:hidden}
.jpl-row{display:flex;white-space:nowrap}
.jpl-cell{--w:0px;position:relative;flex:none;height:100%;perspective:900px}
.jpl-cell.is-off{visibility:hidden}
.jpl-sizer{display:block;height:100%;padding:0 .28em;visibility:hidden;text-transform:uppercase}
.jpl-cube{position:absolute;inset:0;transform-style:preserve-3d;transform:translateZ(calc(var(--w) * -.5))}
.jpl-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.jpl-f1{
  display:flex;align-items:center;justify-content:center;text-transform:uppercase;
  background:var(--block);color:var(--block-text);
  transform:rotateY(90deg) translateZ(calc(var(--w) * .5));
}
.jpl-f2{inset:-1px;background:var(--lime);transform:rotateY(180deg) translateZ(calc(var(--w) * .5))}
.jpl-grid.is-playing .jpl-cell:not(.is-off) .jpl-cube{
  animation:
    jpl-a var(--dur) ${EASE} var(--dA) forwards,
    jpl-b var(--dur) ${EASE} var(--dB) forwards;
}
@keyframes jpl-a{
  from{transform:translateZ(calc(var(--w) * -.5)) rotateY(0deg)}
  to{transform:translateZ(calc(var(--w) * -.5)) rotateY(-90deg)}
}
@keyframes jpl-b{
  from{transform:translateZ(calc(var(--w) * -.5)) rotateY(-90deg)}
  to{transform:translateZ(calc(var(--w) * -.5)) rotateY(-180deg)}
}

/* ---- headline ---- */
.jpl-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:clamp(36px,7.2vw,128px)}
.jpl-line{display:flex;align-items:center}
.jpl-slot{position:relative;display:block;flex:none;height:1.18em;perspective:1200px;transition-property:width;transition-timing-function:${EASE}}
.jpl-rcube{position:absolute;inset:0;transform-style:preserve-3d}
.jpl-rcube.is-rolling{
  transform-origin:calc(var(--wa) * .5) 50% calc(var(--wa) * -.5);
  animation:jpl-roll 600ms ${EASE} forwards;
}
@keyframes jpl-roll{from{transform:rotateY(0deg)}to{transform:rotateY(-90deg)}}
.jpl-word{
  position:absolute;top:0;left:0;height:100%;
  display:flex;align-items:center;padding:0 .2em;white-space:nowrap;
  line-height:1;letter-spacing:-.02em;
  background:var(--bg);color:var(--fg);
  backface-visibility:hidden;-webkit-backface-visibility:hidden;
}
.jpl-word.is-next{transform-origin:0 50%;transform:rotateY(90deg)}
.jpl-measure{position:absolute;left:0;top:0;display:flex;visibility:hidden;pointer-events:none}
.jpl-measure .jpl-word{position:static;height:auto}

/* ---- landing ---- */
.jpl-landing{position:relative;min-height:100vh}
.jpl-sample{
  box-sizing:border-box;min-height:100vh;display:flex;flex-direction:column;justify-content:space-between;
  padding:clamp(20px,3vw,40px);background:#F4F2EC;color:#111;font-family:var(--font);
}
.jpl-s-row{display:flex;justify-content:space-between;font-size:14px;letter-spacing:.01em}
.jpl-s-links{display:flex;gap:24px}
.jpl-s-links a{color:inherit;text-decoration:none}
.jpl-s-title{margin:0;font-size:clamp(44px,8.5vw,140px);line-height:.95;font-weight:500;letter-spacing:-.04em}
.jpl-s-line{display:block;overflow:hidden;padding-bottom:.06em}
.jpl-s-line>span{
  display:block;transform:translate3d(0,110%,0);
  transition:transform 1.1s ${EASE_OUT};transition-delay:calc(.45s + var(--i) * .08s);
}
.is-revealed .jpl-s-line>span{transform:none}
.jpl-s-fade{opacity:0;transition:opacity .8s ease .9s}
.is-revealed .jpl-s-fade{opacity:1}

@media (prefers-reduced-motion: reduce){
  .jpl-cube,.jpl-rcube{animation:none !important}
  .jpl-slot{transition:none !important}
  .jpl-s-line>span{transition:none;transform:none}
}
`
