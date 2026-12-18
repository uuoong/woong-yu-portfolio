import { useEffect } from "react"
import { lockScroll, unlockScroll } from "../scroll/index.js"

/** active 동안 페이지 스크롤 잠금 */
export function useScrollLock(active) {
    useEffect(() => {
        if (!active) return
        lockScroll()
        return unlockScroll
    }, [active])
}
