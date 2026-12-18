import { useEffect, useRef } from "react"
import { addFrame, onScroll, PRIORITY } from "./core.js"

/**
 * 공유 루프에서 매 프레임 실행 (리렌더 없음)
 *
 *   useFrame((time, delta) => { mesh.rotation.y = time })
 *   useFrame(() => renderer.render(scene, camera), PRIORITY.render)   // WebGL
 *
 * 콜백은 ref 로 보관 → 매 렌더 새 함수여도 재등록 없음
 */
export function useFrame(callback, priority = PRIORITY.animation) {
    const ref = useRef(callback)
    ref.current = callback
    useEffect(() => addFrame((t, d) => ref.current(t, d), priority), [priority])
}

/**
 * 스크롤될 때 실행 (리렌더 없음). state: { y, velocity, progress, direction, limit }
 *
 *   useScrollEvent(({ velocity }) => { el.style.transform = `skewY(${velocity * 0.1}deg)` })
 */
export function useScrollEvent(callback) {
    const ref = useRef(callback)
    ref.current = callback
    useEffect(() => onScroll((s) => ref.current(s)), [])
}
