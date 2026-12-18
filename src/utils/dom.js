import { useEffect, useLayoutEffect } from "react"

/** SSR 환경에서는 useEffect, 브라우저에서는 useLayoutEffect */
export const useIsoLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect

/** 웹폰트 로드 대기 (측정 전 필수). timeout 으로 상한 */
export function waitFonts(timeout = 1500) {
    const ready =
        typeof document !== "undefined" && document.fonts
            ? document.fonts.ready
            : Promise.resolve()
    return Promise.race([ready, new Promise((r) => setTimeout(r, timeout))])
}

/** window load 대기. timeout 이 지나면 그냥 resolve */
export function waitForPageLoad(timeout = 10000) {
    return new Promise((resolve) => {
        if (document.readyState === "complete") return resolve()
        const onLoad = () => {
            clearTimeout(timer)
            resolve()
        }
        const timer = setTimeout(() => {
            window.removeEventListener("load", onLoad)
            resolve()
        }, timeout)
        window.addEventListener("load", onLoad, { once: true })
    })
}

export function prefersReducedMotion() {
    return !!(
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
}

/** 목록에서 랜덤 선택 (직전 값과 중복 방지) */
export function pickRandom(list, prev) {
    let item
    do {
        item = list[(Math.random() * list.length) | 0]
    } while (list.length > 1 && item === prev)
    return item
}
