import { EASING } from "./Preloader_config.js"

/* 오버레이 (배경 전환 + 퇴장) */
export const preloaderStyles = `
.jpl-root,
.jpl-root * {
    box-sizing: border-box;
}

.jpl-root {
    position: fixed;
    inset: 0;
    z-index: 9999;
    overflow: hidden;
    contain: strict;
    background: var(--pink);
    font-family: var(--font);
    font-weight: 500;
    -webkit-font-smoothing: antialiased;
}

.jpl-root.is-lime {
    background: var(--lime);
}

.jpl-root.is-exiting {
    transform: translate3d(0, -100%, 0);
    transition: transform var(--exit-dur) ${EASING.exit} .1s;
}

.jpl-root.is-exiting.is-reduced {
    transform: none;
    opacity: 0;
    transition: opacity .4s ease;
}
`
