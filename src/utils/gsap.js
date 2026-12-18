/**
 * GSAP 진입점 — 모든 컴포넌트는 여기서 import
 *   import { gsap, ScrollTrigger, SplitText, EASE } from "../../utils/gsap.js"
 *
 * Framer 코드 파일은 npm 설치가 없으므로 ESM CDN(URL) 으로 불러옴.
 * 버전 고정(@3.15.0, 2026-04) — 3.13 부터 SplitText·CustomEase 등 모든 플러그인이 무료 포함.
 * 바꿀 땐 아래 네 줄 모두 같은 버전으로.
 */
import gsap from "https://esm.sh/gsap@3.15.0"
import { ScrollTrigger } from "https://esm.sh/gsap@3.15.0/ScrollTrigger"
import { SplitText } from "https://esm.sh/gsap@3.15.0/SplitText"
import { CustomEase } from "https://esm.sh/gsap@3.15.0/CustomEase"

/** 사이트 공용 이징 — gsap 에서는 이름 문자열로 사용: ease: EASE.secondary */
export const EASE = {
    primary: "ease-primary", // 강한 in-out
    secondary: "ease-secondary", // 빠르게 시작해 길게 감속 (등장 애니메이션 기본)
    transition: "ease-transition",
}

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase)
    CustomEase.create(EASE.primary, "0.87, 0, 0.13, 1")
    CustomEase.create(EASE.secondary, "0.16, 1, 0.35, 1")
    CustomEase.create(EASE.transition, "0.76, 0, 0.24, 1")
}

export { gsap, ScrollTrigger, SplitText }
