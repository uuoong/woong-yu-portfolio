import { useEffect, useMemo, useRef, useState } from "react"
import RollingWord from "./RollingWord.jsx"
import { rollingTextStyles } from "./RollingText_styles.js"
import { useIsoLayoutEffect, waitFonts } from "../../utils/dom.js"

/**
 * 4~6단계: headline 단어가 차례로 등장 → 마지막 칸이 roles 순서대로 교체 → name
 *
 * @param {string[]} headline     예: ["I", "am"]
 * @param {string[]} roles        예: ["Designer", "Thinker", "Maker"]
 * @param {string}   name         예: "Juun"
 * @param {{bg,fg}}  baseColor    headline 블록 색
 * @param {{bg,fg}[]} rollPalette roles 블록 색 (순환)
 * @param {{bg,fg}}  nameColor    name 블록 색
 * @param {object}   timing       { startDelay, rollDur, wordStagger, hold, finalHold } (ms)
 * @param {boolean}  reduce       모션 줄이기
 * @param {Function} onDone       이름 등장 + finalHold 후 호출
 */
export default function RollingText({
    headline,
    roles,
    name,
    baseColor,
    rollPalette,
    nameColor,
    timing,
    reduce,
    onDone,
}) {
    const doneRef = useRef(onDone)
    doneRef.current = onDone
    const measureRef = useRef(null)

    // 칸(slot) 구성: headline 단어마다 1칸 + 마지막 롤링 칸
    const slots = useMemo(() => {
        const head = headline.map((w) => ({
            items: [null, w],
            colors: [null, baseColor],
        }))
        const roll = [...roles, name]
        const colors = roll.map((_, i) =>
            i === roll.length - 1
                ? nameColor
                : rollPalette[i % rollPalette.length]
        )
        return [...head, { items: [null, ...roll], colors: [null, ...colors] }]
    }, [headline, roles, name, baseColor, rollPalette, nameColor])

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

        if (reduce) {
            setIdx(slots.map((s) => s.items.length - 1))
            const t = setTimeout(() => doneRef.current(), 900)
            return () => clearTimeout(t)
        }

        const timers = []
        const advance = (slot, at) =>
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
        let t = timing.startDelay
        for (let s = 0; s < last; s++) {
            advance(s, t)
            t += timing.wordStagger
        }
        const rolls = slots[last].items.length - 1
        for (let k = 0; k < rolls; k++) {
            advance(last, t)
            t +=
                timing.rollDur +
                (k === rolls - 1 ? timing.finalHold : timing.hold)
        }
        timers.push(setTimeout(() => doneRef.current(), t))
        return () => timers.forEach(clearTimeout)
    }, [widths])

    return (
        <>
            <style>{rollingTextStyles}</style>
            <div className="jpl-stage">
                {/* 폭 측정용 (보이지 않음) */}
                <div
                    ref={measureRef}
                    className="jpl-measure"
                    aria-hidden="true"
                >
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
                    <div
                        className="jpl-line"
                        aria-label={[...headline, name].join(" ")}
                    >
                        {slots.map((s, si) => (
                            <RollingWord
                                key={si}
                                items={s.items}
                                colors={s.colors}
                                widths={widths[si]}
                                index={idx[si]}
                                dur={timing.rollDur}
                                instant={reduce}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    )
}
