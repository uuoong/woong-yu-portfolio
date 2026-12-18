import { useRef } from "react"
import { gsap, ScrollTrigger, SplitText, EASE } from "../../../utils/gsap.js"
import {
    prefersReducedMotion,
    useIsoLayoutEffect,
    waitFonts,
} from "../../../utils/dom.js"
import { usePreloaderRevealed } from "../../Preloader/PreloaderContext.js"
import { setHeaderTheme } from "../../Header/headerTheme.js"
import { HEADER_HEIGHT } from "../../Header/Header_styles.js"
import { projectHeroStyles } from "./ProjectHero_styles.js"

/* 연출 설정 */
const SHADE_TO = 0.3 // 스크롤 오버레이 최종 불투명도 (hero 끝까지 스크롤했을 때)
const PARALLAX = 0.5 // hero 를 지나는 동안 이미지가 내려가는 거리 = hero 높이 × 0.5
const PARALLAX_QUERY = "(min-width: 768px)" // 모바일은 parallax 없음
const INTRO = {
    duration: 1,
    stagger: 0.0825,
    imageDuration: 1.8,
    detailsAt: 0.3,
}

/**
 * 프로젝트 상세 hero
 *
 * 등장 (페이지가 보이는 순간 1회 — 첫 로드는 프리로더가 끝난 뒤, 이동 시에는 전환과 함께)
 *   이미지 scale 1.05 → 1, 제목 줄 단위로 아래→위, 하단 정보줄 순차 등장
 * 스크롤
 *   이미지 parallax (768px 이상), 오버레이 점점 짙게, hero 위에서는 헤더 글자 흰색
 *
 * @param {object} work  data/works.js 항목
 */
export default function ProjectHero({ work }) {
    const revealed = usePreloaderRevealed()
    const rootRef = useRef(null)
    const mediaRef = useRef(null) // parallax 대상
    const imgRef = useRef(null) // 등장 scale 대상
    const shadeRef = useRef(null)
    const titleRef = useRef(null)
    const introDone = useRef(false)

    // 스크롤 연출 + 등장 전 초기 상태 (페인트 전에 적용 → 깜빡임 없음)
    useIsoLayoutEffect(() => {
        const root = rootRef.current
        const reduce = prefersReducedMotion()
        const mm = gsap.matchMedia()

        const ctx = gsap.context(() => {
            ScrollTrigger.create({
                trigger: root,
                start: "top bottom",
                end: `bottom top+=${HEADER_HEIGHT}`,
                onToggle: (self) => setHeaderTheme(self.isActive),
                onRefresh: (self) => setHeaderTheme(self.isActive),
            })

            gsap.to(shadeRef.current, {
                opacity: SHADE_TO,
                ease: "none",
                scrollTrigger: {
                    trigger: root,
                    start: "top top",
                    end: "bottom bottom",
                    scrub: true,
                },
            })

            if (reduce) return

            mm.add(PARALLAX_QUERY, () => {
                gsap.fromTo(
                    mediaRef.current,
                    { y: 0 },
                    {
                        y: () => root.offsetHeight * PARALLAX,
                        ease: "none",
                        scrollTrigger: {
                            trigger: root,
                            start: "top top",
                            end: "bottom top",
                            scrub: 0,
                            invalidateOnRefresh: true,
                        },
                    }
                )
            })

            if (!introDone.current) {
                gsap.set(imgRef.current, { scale: 1.05 })
                gsap.set(titleRef.current, { autoAlpha: 0 })
                gsap.set("[data-detail]", { yPercent: 200 })
            }
        }, root)

        return () => {
            ctx.revert()
            mm.revert()
            setHeaderTheme(false)
        }
    }, [])

    // 등장 — 페이지가 보일 때 (revealed) 1회
    useIsoLayoutEffect(() => {
        if (!revealed || introDone.current || prefersReducedMotion()) return
        const root = rootRef.current
        let split = null
        let tl = null
        let cancelled = false

        waitFonts().then(() => {
            if (cancelled) return
            introDone.current = true
            // 줄 나누기는 폰트 로드 후 (줄바꿈 위치가 정확해야 함). 등장이 끝나면 원래 텍스트로 복구
            split = SplitText.create(titleRef.current, {
                type: "lines",
                mask: "lines",
                linesClass: "split",
            })
            gsap.set(split.lines, { yPercent: 120 })
            gsap.set(titleRef.current, { autoAlpha: 1 })

            tl = gsap.timeline({
                defaults: { ease: EASE.secondary, duration: INTRO.duration },
                onComplete: () => split.revert(),
            })
            tl.to(
                imgRef.current,
                { scale: 1, duration: INTRO.imageDuration },
                0
            )
                .to(
                    split.lines,
                    { yPercent: 0, rotate: 0.001, stagger: INTRO.stagger },
                    0
                )
                .to(
                    root.querySelectorAll("[data-detail]"),
                    { yPercent: 0, rotate: 0.001, stagger: INTRO.stagger },
                    INTRO.detailsAt
                )
        })

        return () => {
            cancelled = true
            tl?.kill()
            split?.revert()
        }
    }, [revealed])

    return (
        <>
            <style>{projectHeroStyles}</style>
            <section ref={rootRef} className="pjh">
                <div className="pjh-cover" aria-hidden="true">
                    <div ref={shadeRef} className="pjh-shade" />
                    <div className="pjh-tint" />
                    <div ref={mediaRef} className="pjh-media">
                        <img
                            ref={imgRef}
                            className="pjh-img"
                            src={work.cover.src}
                            alt=""
                            loading="eager"
                            decoding="async"
                            fetchPriority="high"
                        />
                    </div>
                </div>

                <div className="pjh-hero">
                    <h1 ref={titleRef} className="pjh-title t-display">
                        {work.title}
                    </h1>
                    <div className="pjh-bottom u-grid">
                        <div className="pjh-cell is-location">
                            <p className="t-small" data-detail>
                                {work.location}
                            </p>
                        </div>
                        <div className="pjh-cell is-country">
                            <p className="t-small" data-detail>
                                {work.country}
                            </p>
                        </div>
                        <div className="pjh-cell is-scroll">
                            <p className="t-small" data-detail>
                                (Scroll to explore)
                            </p>
                        </div>
                    </div>
                </div>

                <div className="pjh-content u-grid is-stack">
                    <div className="pjh-content-wrap">
                        {work.summary && (
                            <p className="pjh-paragraph t-large">
                                {work.summary}
                            </p>
                        )}
                        <dl className="pjh-details">
                            {work.details.map((d) => (
                                <div key={d.label} className="pjh-detail">
                                    <dt className="t-main">{d.label}</dt>
                                    <dd className="t-small">
                                        {d.items.map((item) =>
                                            item.href ? (
                                                <a
                                                    key={item.label}
                                                    href={item.href}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    {item.label}
                                                </a>
                                            ) : (
                                                <span key={item.label}>
                                                    {item.label}
                                                </span>
                                            )
                                        )}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </section>
        </>
    )
}
