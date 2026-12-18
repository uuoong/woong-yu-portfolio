import { useRef } from "react"
import { gsap, ScrollTrigger, EASE } from "../../utils/gsap.js"
import { prefersReducedMotion, useIsoLayoutEffect } from "../../utils/dom.js"

const styles = `
.ri{position:relative;overflow:hidden;background:var(--ri-bg,#1d1c1a)}
.ri-img{display:block;width:100%;height:100%;object-fit:cover}
.ri-cover{position:absolute;inset:0;z-index:1;background:var(--ri-cover,#111);pointer-events:none;visibility:hidden}
`

/**
 * 스크롤로 화면에 들어올 때 1회 등장하는 이미지
 *   검정 커버가 사라지고(0.6s) 이미지가 1.05 → 1 로 돌아옴(1.2s)
 *   이미지가 아직 로딩 중이면 로드된 뒤 재생
 *
 * @param {string} src
 * @param {string} alt
 * @param {string} className   크기·비율은 바깥에서 지정 (예: aspect-ratio)
 * @param {string} start       ScrollTrigger 시작 지점 (기본: 요소 윗변이 화면 90% 지점)
 */
export default function RevealImage({
    src,
    alt = "",
    className = "",
    start = "top 90%",
    loading = "lazy",
}) {
    const rootRef = useRef(null)
    const imgRef = useRef(null)
    const coverRef = useRef(null)

    useIsoLayoutEffect(() => {
        if (prefersReducedMotion()) return
        const img = imgRef.current
        const ctx = gsap.context(() => {
            gsap.set(coverRef.current, { autoAlpha: 1 })
            gsap.set(img, { scale: 1.05 })
            ScrollTrigger.create({
                trigger: rootRef.current,
                start,
                once: true,
                onEnter: () => {
                    const play = () =>
                        gsap
                            .timeline()
                            .to(
                                img,
                                {
                                    scale: 1,
                                    duration: 1.2,
                                    ease: EASE.secondary,
                                },
                                0
                            )
                            .to(
                                coverRef.current,
                                { autoAlpha: 0, duration: 0.6 },
                                0
                            )
                    if (img.complete) play()
                    else img.addEventListener("load", play, { once: true })
                },
            })
        }, rootRef)
        return () => ctx.revert()
    }, [start])

    return (
        <>
            <style>{styles}</style>
            <div ref={rootRef} className={`ri ${className}`}>
                <div ref={coverRef} className="ri-cover" />
                <img
                    ref={imgRef}
                    className="ri-img"
                    src={src}
                    alt={alt}
                    loading={loading}
                    decoding="async"
                />
            </div>
        </>
    )
}
