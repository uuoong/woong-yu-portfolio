/**
 * 전역 스크롤 시스템 (싱글톤, React 와 무관하게 동작)
 *
 * ┌ gsap.ticker (사이트 전체의 유일한 requestAnimationFrame 루프) ┐
 * │ 1. lenis.raf()          부드러운 스크롤 위치 계산               │
 * │    └ scroll 이벤트 → ScrollTrigger.update() + 스크롤 구독자     │
 * │ 2. frame 구독자 (priority 오름차순)                              │
 * │    animation(10) → render(100: WebGL 렌더는 여기)                │
 * └─────────────────────────────────────────────────────────────────┘
 *
 * 루프가 하나라서 DOM 스크롤, ScrollTrigger, (추후) WebGL 이 같은 프레임의
 * 같은 스크롤 값을 사용 → WebGL 메시가 DOM 보다 한 프레임 늦게 따라오는 문제 방지
 *
 * 모션 줄이기 설정이면 Lenis 없이 네이티브 스크롤 (나머지 API 는 동일하게 동작)
 */
import { gsap, ScrollTrigger } from "../utils/gsap.js"
import Lenis from "../utils/lenis.js"
import { prefersReducedMotion } from "../utils/dom.js"

export const PRIORITY = {
    animation: 10, // 일반 프레임 애니메이션
    render: 100, // WebGL 렌더 (항상 마지막)
}

const DEFAULT_OPTIONS = {
    lerp: 0.1, // 낮을수록 더 미끄러짐 (0~1)
    wheelMultiplier: 1,
    // 터치 기기는 네이티브 관성 스크롤 유지 (Lenis 기본값, iOS 안정성)
}

/** 현재 스크롤 상태 — 매 프레임 갱신. React 리렌더 없이 읽기 (WebGL 등) */
const state = { y: 0, velocity: 0, progress: 0, direction: 0, limit: 0 }

let lenis = null
let started = false
let locks = 0
const frames = [] // { fn, priority }
const scrollSubs = new Set()

/* ---------- 초기화 ---------- */

export function initScroll(options = {}) {
    if (started || typeof window === "undefined") return
    started = true

    // 스크롤 위치 복원은 라우터가 담당 (브라우저 자동 복원과 충돌 방지)
    // ScrollTrigger 는 refresh 때마다 등록 시점 값("auto")으로 되돌리므로 공식 API 로 기억값 자체를 변경
    ScrollTrigger.clearScrollMemory("manual")

    if (!prefersReducedMotion()) {
        lenis = new Lenis({ ...DEFAULT_OPTIONS, ...options })
        lenis.on("scroll", handleLenisScroll)
        if (locks > 0) lenis.stop()
    } else {
        window.addEventListener("scroll", handleNativeScroll, { passive: true })
    }

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0) // 프레임이 밀려도 스크롤 애니메이션 지연 없음 (Lenis 권장)
}

export function destroyScroll() {
    if (!started) return
    gsap.ticker.remove(tick)
    window.removeEventListener("scroll", handleNativeScroll)
    lenis?.destroy()
    lenis = null
    started = false
}

function tick(time, deltaTime) {
    if (lenis) lenis.raf(time * 1000)
    for (let i = 0; i < frames.length; i++) frames[i].fn(time, deltaTime)
}

function handleLenisScroll(l) {
    state.y = l.scroll
    state.velocity = l.velocity
    state.progress = l.progress
    state.direction = l.direction
    state.limit = l.limit
    ScrollTrigger.update()
    scrollSubs.forEach((fn) => fn(state))
}

function handleNativeScroll() {
    const limit = document.documentElement.scrollHeight - window.innerHeight
    state.direction = Math.sign(window.scrollY - state.y)
    state.y = window.scrollY
    state.limit = limit
    state.progress = limit > 0 ? state.y / limit : 0
    scrollSubs.forEach((fn) => fn(state))
}

/* ---------- 구독 ---------- */

/** 매 프레임 실행. 반환값 = 해제 함수 */
export function addFrame(fn, priority = PRIORITY.animation) {
    const item = { fn, priority }
    frames.push(item)
    frames.sort((a, b) => a.priority - b.priority)
    return () => {
        const i = frames.indexOf(item)
        if (i > -1) frames.splice(i, 1)
    }
}

/** 스크롤될 때 실행 (state 전달). 반환값 = 해제 함수 */
export function onScroll(fn) {
    scrollSubs.add(fn)
    return () => scrollSubs.delete(fn)
}

export const getScroll = () => state
export const getLenis = () => lenis

/* ---------- 제어 ---------- */

/** 스크롤 잠금 — 여러 곳에서 동시에 잠가도 모두 풀려야 해제 (프리로더·Drawer·전환) */
export function lockScroll() {
    locks += 1
    if (locks === 1) {
        lenis?.stop()
        document.documentElement.style.overflow = "hidden"
    }
}

export function unlockScroll() {
    if (locks === 0) return
    locks -= 1
    if (locks === 0) {
        lenis?.start()
        document.documentElement.style.overflow = ""
    }
}

/** 즉시 이동 (잠금 중이어도). 페이지 교체 시 맨 위 또는 저장된 위치로 */
export function resetScroll(y = 0) {
    lenis?.resize() // 새 페이지 높이 반영 후 이동 (안 하면 이전 페이지 높이로 잘림)
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
    else window.scrollTo(0, y)
}

/** 레이아웃이 바뀐 뒤 위치 재계산 (페이지 교체, 이미지 로드 등) */
export function refreshScroll() {
    lenis?.resize()
    ScrollTrigger.refresh()
}

/** 부드럽게 이동. target: 숫자 | 선택자 | 요소. 옵션은 Lenis scrollTo 와 동일 */
export function scrollTo(target, options) {
    if (lenis) lenis.scrollTo(target, options)
    else {
        const y =
            typeof target === "number"
                ? target
                : (typeof target === "string"
                      ? document.querySelector(target)
                      : target
                  )?.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: y || 0 })
    }
}
