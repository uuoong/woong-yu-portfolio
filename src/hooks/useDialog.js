import { useEffect } from "react"

/**
 * 오버레이 패널(Drawer, MobileNav) 공통 접근성 처리
 *  - 닫혀 있으면 inert → 탭 이동·스크린리더에서 제외
 *  - 열리면 initialFocusRef 로 포커스
 *  - 닫히면 포커스를 열었던 버튼(returnFocusRef)으로 되돌림
 */
export function useDialog({ open, panelRef, initialFocusRef, returnFocusRef }) {
    useEffect(() => {
        const el = panelRef.current
        if (!el) return

        if (open) {
            el.removeAttribute("inert")
            const t = setTimeout(
                () => initialFocusRef.current?.focus({ preventScroll: true }),
                60
            )
            return () => clearTimeout(t)
        }

        const hadFocus = el.contains(document.activeElement)
        el.setAttribute("inert", "")
        if (hadFocus) returnFocusRef.current?.focus({ preventScroll: true })
    }, [open])
}
