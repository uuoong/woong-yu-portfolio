import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import CubeGrid from "./CubeGrid.jsx"
import RollingText from "./RollingText.jsx"
import { PRELOADER_CONFIG } from "./Preloader_config.js"
import { preloaderStyles } from "./Preloader_styles.js"
import { useScrollLock } from "../../hooks/useScrollLock.js"
import {
    prefersReducedMotion,
    useIsoLayoutEffect,
    waitForPageLoad,
} from "../../utils/dom.js"

const SESSION_KEY = "juun-preloader-seen"

/**
 * 프리로더 오버레이 — 단계 진행만 담당
 *   idle(핑크 빈 화면) → grid → text → exit → done
 *
 * @param {object}   config      PRELOADER_CONFIG 일부 덮어쓰기 (선택)
 * @param {Function} onReveal    퇴장 시작 시점 → 랜딩 등장 애니메이션 트리거
 * @param {Function} onComplete  오버레이 완전히 제거된 후
 */
export default function Preloader({ config, onReveal, onComplete }) {
    const cfg = useMemo(() => ({ ...PRELOADER_CONFIG, ...config }), [config])
    const [phase, setPhase] = useState("idle")
    const [reduce, setReduce] = useState(false)
    const startRef = useRef(0)
    const aliveRef = useRef(true)
    const revealedRef = useRef(false)
    const cbRef = useRef({ onReveal, onComplete })
    cbRef.current = { onReveal, onComplete }

    useEffect(() => {
        aliveRef.current = true
        return () => {
            aliveRef.current = false
        }
    }, [])

    // 시작: 모션 줄이기 / 세션 1회 재생 여부 판단 (페인트 전)
    useIsoLayoutEffect(() => {
        const r = prefersReducedMotion()
        let seen = false
        if (cfg.oncePerSession) {
            try {
                seen = !!sessionStorage.getItem(SESSION_KEY)
            } catch (e) {}
        }
        startRef.current = performance.now()
        setReduce(r)
        setPhase(seen ? "done" : r ? "text" : "grid")
    }, [])

    // 부모에 단계 알림
    useEffect(() => {
        if ((phase === "exit" || phase === "done") && !revealedRef.current) {
            revealedRef.current = true
            cbRef.current.onReveal?.()
        }
        if (phase === "done") cbRef.current.onComplete?.()
    }, [phase])

    useScrollLock(phase !== "done")

    const handleGridDone = useCallback(() => setPhase("text"), [])

    // 시퀀스가 끝나도 페이지 로드 전이면 대기 (maxWait 상한)
    const handleTextDone = useCallback(() => {
        const remaining = Math.max(
            0,
            cfg.maxWait - (performance.now() - startRef.current)
        )
        waitForPageLoad(remaining).then(() => {
            if (aliveRef.current) setPhase("exit")
        })
    }, [cfg.maxWait])

    const handleOverlayEnd = (e) => {
        if (e.target !== e.currentTarget || phase !== "exit") return
        setPhase("done")
        try {
            sessionStorage.setItem(SESSION_KEY, "1")
        } catch (err) {}
    }

    if (phase === "done") return null

    const isText = phase === "text" || phase === "exit"
    const className =
        "jpl-root" +
        (isText ? " is-lime" : "") +
        (phase === "exit" ? " is-exiting" : "") +
        (reduce ? " is-reduced" : "")

    const cssVars = {
        "--pink": cfg.colors.pink,
        "--lime": cfg.colors.lime,
        "--block": cfg.colors.block,
        "--block-text": cfg.colors.blockText,
        "--font": cfg.fontFamily,
        "--exit-dur": `${cfg.exitDur}ms`,
    }

    return (
        <>
            <style>{preloaderStyles}</style>
            <div
                className={className}
                style={cssVars}
                role="status"
                aria-label="Loading"
                onTransitionEnd={handleOverlayEnd}
            >
                {phase === "grid" && (
                    <CubeGrid
                        words={cfg.gridWords}
                        timing={cfg.grid}
                        onDone={handleGridDone}
                    />
                )}
                {isText && (
                    <RollingText
                        headline={cfg.headline}
                        roles={cfg.roles}
                        name={cfg.name}
                        baseColor={{
                            bg: cfg.colors.block,
                            fg: cfg.colors.blockText,
                        }}
                        rollPalette={cfg.rollPalette}
                        nameColor={cfg.namePalette}
                        timing={cfg.text}
                        reduce={reduce}
                        onDone={handleTextDone}
                    />
                )}
            </div>
        </>
    )
}
