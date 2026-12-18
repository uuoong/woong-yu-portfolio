import { useEffect, useRef, useState } from "react"
import { cubeGridStyles } from "./CubeGrid_styles.js"
import { pickRandom, useIsoLayoutEffect, waitFonts } from "../../utils/dom.js"

/**
 * 2~3단계: 화면 중앙→가장자리로 블록이 회전하며 랜덤 단어 노출 → 라임 면으로 덮임
 *
 * @param {string[]} words   그리드에 랜덤 배치할 단어
 * @param {object}   timing  { dur, spreadA, startB, spreadB, jitter, minHold } (초)
 * @param {Function} onDone  모든 블록이 라임 면이 되면 호출
 */
export default function CubeGrid({ words, timing, onDone }) {
    const rootRef = useRef(null)
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    const [layout, setLayout] = useState(null)
    const [playing, setPlaying] = useState(false)

    // 1) 레이아웃 생성 — 클라이언트에서만 (SSR 하이드레이션 불일치 방지)
    useEffect(() => {
        setLayout(buildLayout(words, window.innerWidth, window.innerHeight))
    }, [words])

    // 2) 측정(읽기 1회) → CSS 변수 주입(쓰기 1회) → 재생
    useIsoLayoutEffect(() => {
        if (!layout) return
        let cancelled = false
        let timer = 0
        let raf = 0

        waitFonts().then(() => {
            const root = rootRef.current
            if (cancelled || !root) return
            const end = applyDelays(root, timing)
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
        <>
            <style>{cubeGridStyles}</style>
            <div
                ref={rootRef}
                className={`jpl-grid${playing ? " is-playing" : ""}`}
                aria-hidden="true"
                style={
                    layout
                        ? {
                              fontSize: layout.fontSize,
                              lineHeight: `${layout.rowH}px`,
                              "--dur": `${timing.dur}s`,
                          }
                        : undefined
                }
            >
                {layout &&
                    layout.rows.map((row, r) => (
                        <div
                            key={r}
                            className="jpl-row"
                            style={{
                                height: layout.rowH,
                                marginLeft: -row.offset,
                            }}
                        >
                            {row.cells.map((w, c) => (
                                <span key={c} className="jpl-cell">
                                    <span className="jpl-sizer">{w}</span>
                                    <span className="jpl-cube">
                                        <span className="jpl-face jpl-f1">
                                            {w}
                                        </span>
                                        <span className="jpl-face jpl-f2" />
                                    </span>
                                </span>
                            ))}
                        </div>
                    ))}
            </div>
        </>
    )
}

/* ---------- helpers ---------- */

/** 화면을 덮을 만큼 행/단어 생성. 행마다 시작 위치를 어긋나게 */
function buildLayout(words, vw, vh) {
    const rowCount = Math.max(8, Math.round(vh / (vw < 640 ? 40 : 66)))
    const rowH = Math.ceil(vh / rowCount)
    const fontSize = Math.round(rowH * 0.72)
    const rows = []

    for (let r = 0; r < rowCount; r++) {
        const offset = Math.round(
            fontSize * (r % 2 ? 2.4 : 0.6) + Math.random() * fontSize
        )
        const need = vw + offset + fontSize * 4
        const cells = []
        let est = 0
        let prev
        while (est < need) {
            const w = pickRandom(words, prev)
            prev = w
            cells.push(w)
            est += (w.length * 0.56 + 0.56) * fontSize // 넉넉하게 추정 (부족하면 빈 곳 생김)
        }
        rows.push({ offset, cells })
    }
    return { rows, rowH, fontSize }
}

/** 셀별 폭/지연 계산 후 CSS 변수로 주입. 전체 종료 시간(초) 반환 */
function applyDelays(root, g) {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const cx = vw / 2
    const cy = vh / 2
    const cells = root.querySelectorAll(".jpl-cell")
    const rects = Array.from(cells, (el) => el.getBoundingClientRect()) // 읽기
    let end = 0

    cells.forEach((el, i) => {
        // 쓰기
        const r = rects[i]
        if (r.right <= 0 || r.left >= vw) {
            el.classList.add("is-off") // 화면 밖: 애니메이션 제외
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
    return end
}
