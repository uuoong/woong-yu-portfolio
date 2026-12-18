/**
 * Lenis 진입점 — utils/gsap.js 와 같은 방식 (Framer: URL import, 버전 고정)
 * 1.3.26 (2026-08) 고정. 업데이트 시 이 한 줄만 변경
 */
import Lenis from "https://esm.sh/lenis@1.3.26"

export default Lenis

/* Lenis 권장 CSS (lenis/dist/lenis.css 와 동일 내용) */
export const lenisStyles = `
html.lenis,
html.lenis body {
    height: auto;
}

.lenis:not(.lenis-autoToggle).lenis-stopped {
    overflow: clip;
}

.lenis [data-lenis-prevent],
.lenis [data-lenis-prevent-wheel],
.lenis [data-lenis-prevent-touch],
.lenis [data-lenis-prevent-vertical],
.lenis [data-lenis-prevent-horizontal] {
    overscroll-behavior: contain;
}

.lenis.lenis-smooth iframe {
    pointer-events: none; 
}
`
