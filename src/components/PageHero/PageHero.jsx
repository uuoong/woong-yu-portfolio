import { HEADER_HEIGHT } from "../Header/Header_styles.js"

const styles = `
.ph-root{
  box-sizing:border-box;min-height:100vh;display:flex;flex-direction:column;justify-content:center;
  padding:var(--gutter);padding-top:${HEADER_HEIGHT}px;background:var(--ph-bg);color:var(--c-fg);
}
.ph-title{margin:0 0 .4em;font-size:clamp(44px,8.5vw,140px);line-height:.95;font-weight:500;letter-spacing:-.04em}
.ph-text{max-width:36em;margin:0;font-size:18px;line-height:1.5}
`

/**
 * 임시 페이지 상단 영역 (About · Work · Lab 공용)
 * 각 페이지의 실제 디자인이 정해지면 교체
 */
export default function PageHero({
    title,
    text,
    background = "#DCD6CC",
    children,
}) {
    return (
        <>
            <style>{styles}</style>
            <section className="ph-root" style={{ "--ph-bg": background }}>
                <h1 className="ph-title">{title}</h1>
                {text && <p className="ph-text">{text}</p>}
                {children}
            </section>
        </>
    )
}
