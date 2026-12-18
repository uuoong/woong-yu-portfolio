import { useEffect } from "react"
import { initScroll } from "./core.js"
import { lenisStyles } from "../utils/lenis.js"

/**
 * 전역 스크롤 시작 — App 에 한 번 배치
 * 싱글톤이라 컴포넌트가 다시 마운트돼도 Lenis 는 새로 만들어지지 않음
 * (일부러 언마운트 시 destroy 하지 않음: Framer 가 App 을 재마운트해도 스크롤 유지)
 *
 * @param {object} options  Lenis 옵션 (lerp, wheelMultiplier 등)
 */
export default function SmoothScroll({ options }) {
    useEffect(() => {
        initScroll(options)
    }, [])
    return <style>{lenisStyles}</style>
}
