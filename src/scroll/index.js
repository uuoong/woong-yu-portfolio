/**
 * 스크롤 시스템 공개 API — 다른 파일은 여기서만 import
 *   import { scrollTo, useFrame, PRIORITY } from "../../scroll/index.js"
 */
export {
    PRIORITY,
    initScroll,
    destroyScroll,
    addFrame,
    onScroll,
    getScroll,
    getLenis,
    lockScroll,
    unlockScroll,
    resetScroll,
    refreshScroll,
    scrollTo,
} from "./core.js"
export { useFrame, useScrollEvent } from "./hooks.js"
export { default as SmoothScroll } from "./SmoothScroll.jsx"
