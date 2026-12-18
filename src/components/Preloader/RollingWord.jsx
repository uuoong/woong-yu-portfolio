import { useState } from "react"

/**
 * 폭이 다른 두 면을 가진 큐브 한 칸.
 * index 가 바뀌면 다음 면이 오른쪽에서 회전해 들어와 현재 면을 대체.
 *
 * 원리: 다음 면(폭 Wb)은 현재 면(폭 Wa)의 오른쪽 모서리에 90° 로 붙어 있고,
 * 큐브 전체가 (Wa/2, 깊이 -Wa/2) 축을 중심으로 -90° 회전 → 다음 면이 z=0 정면에 안착.
 *
 * @param {(string|null)[]} items   면 목록. null = 빈 면(투명)
 * @param {({bg,fg}|null)[]} colors  면별 색
 * @param {number[]}        widths  면별 측정 폭(px)
 * @param {number}          index   현재 보여줄 면
 * @param {number}          dur     회전 시간(ms)
 * @param {boolean}         instant true 면 애니메이션 없이 즉시 전환
 */
export default function RollingWord({
    items,
    colors,
    widths,
    index,
    dur,
    instant,
}) {
    const [shown, setShown] = useState(index)
    const from = instant ? index : shown
    const to = index
    const rolling = from !== to

    const firstW = widths.find((w) => w > 0) || 0
    const wTo = widths[to] || firstW
    const wFrom = items[from] == null ? wTo : widths[from]
    // 빈 상태에서도 첫 단어 폭을 미리 확보 → 단어가 나타날 때 줄이 흔들리지 않음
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
                    <Face
                        key={from}
                        text={items[from]}
                        color={colors[from]}
                        width={widths[from]}
                    />
                )}
                {rolling && items[to] != null && (
                    <Face
                        key={to}
                        text={items[to]}
                        color={colors[to]}
                        width={wTo}
                        left={wFrom}
                        next
                    />
                )}
            </span>
        </span>
    )
}

function Face({ text, color, width, left = 0, next = false }) {
    return (
        <span
            className={`jpl-word${next ? " is-next" : ""}`}
            style={{ width, left, "--bg": color.bg, "--fg": color.fg }}
        >
            {text}
        </span>
    )
}
