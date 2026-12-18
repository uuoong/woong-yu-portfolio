/**
 * Wipe — 패널이 오른쪽에서 들어와 페이지를 왼쪽으로 밀며 덮고,
 * 계속 왼쪽으로 빠져나가며 새 페이지가 뒤따라 들어옴. 뒤로가기는 좌우 반전.
 *
 * codrops/interlude 의 wipe 전환(MIT)을 GSAP 없이 Web Animations API 로 옮김
 * https://github.com/codrops/interlude
 */
import { sign } from "./runTransition.js"

const LEAVE = { duration: 900, easing: "cubic-bezier(.45,0,.55,1)" } // ≈ power2.inOut
const ENTER = { duration: 900, easing: "cubic-bezier(.5,1,.89,1)" } // ≈ power2.out
const PUSH = 80 // 페이지가 밀리는 거리(px)

const x = (v) => ({ transform: `translate3d(${v},0,0)` })

export const wipe = {
    name: "wipe",

    leave(ctx) {
        const s = sign(ctx)
        return [
            ctx.panel.animate([x(`${100 * s}%`), x("0")], {
                ...LEAVE,
                fill: "forwards",
            }),
            ctx.content.animate(
                [
                    { ...x("0"), opacity: 1 },
                    { ...x(`${-PUSH * s}px`), opacity: 0 },
                ],
                { ...LEAVE, fill: "forwards" }
            ),
        ]
    },

    enter(ctx) {
        const s = sign(ctx)
        return [
            ctx.panel.animate([x("0"), x(`${-100 * s}%`)], {
                ...ENTER,
                fill: "both",
            }),
            ctx.content.animate(
                [
                    { ...x(`${PUSH * s}px`), opacity: 0 },
                    { ...x("0"), opacity: 1 },
                ],
                { ...ENTER, fill: "both" }
            ),
        ]
    },
}
