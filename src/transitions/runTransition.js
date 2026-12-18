/**
 * 전환 엔진 — 어떤 전환이든 같은 순서로 실행
 *
 *   leaving  → 현재 페이지를 덮음 (transition.leave)
 *   covered  → swap(): URL 변경 + 새 페이지 렌더
 *   entering → 새 페이지를 드러냄 (transition.enter)
 *   idle     → 인라인 애니메이션 제거, 레이어 숨김
 *
 * 레이어의 data-state 로 클릭 차단 등을 CSS 에서 처리.
 * leave/enter 는 Animation(Web Animations API) 하나 또는 배열을 반환.
 */
export async function runTransition({
    transition,
    layer,
    content,
    direction,
    reducedMotion,
    swap,
}) {
    if (!transition || !layer || !content || reducedMotion) {
        swap()
        return
    }

    const ctx = {
        layer,
        panel: layer.querySelector("[data-panel]"),
        content,
        direction, // "forward" | "back"
    }

    layer.dataset.state = "leaving"
    const leave = toList(transition.leave(ctx))
    await finished(leave)

    layer.dataset.state = "covered"
    swap()
    if (transition.prepare) transition.prepare(ctx)

    layer.dataset.state = "entering"
    const enter = toList(transition.enter(ctx))
    leave.forEach((a) => a.cancel()) // enter 가 시작된 뒤 제거 → 깜빡임 없음
    await finished(enter)
    enter.forEach((a) => a.cancel()) // 인라인 상태 제거 → CSS 원래 상태로

    layer.dataset.state = "idle"
}

/** +1 앞으로, -1 뒤로 — 움직임에 곱하면 뒤로가기에서 좌우 반전 */
export const sign = (ctx) => (ctx.direction === "back" ? -1 : 1)

const toList = (x) => (x ? (Array.isArray(x) ? x : [x]) : [])
const finished = (anims) =>
    Promise.all(anims.map((a) => a.finished.catch(() => {})))
