const styles = `
.pc-root{background:var(--c-bg);color:var(--c-fg);padding:clamp(64px,10vw,140px) var(--gutter)}
.pc-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:var(--gutter);margin-bottom:clamp(48px,8vw,120px)}
.pc-label{margin:0;font-size:14px;opacity:.5}
.pc-text{margin:0;max-width:28em;font-size:var(--fs-lead);line-height:1.25;letter-spacing:-.01em}
.pc-media{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--gutter)}
.pc-ph{background:#DCD6CC;aspect-ratio:4/5}
.pc-ph.is-wide{grid-column:1/-1;aspect-ratio:16/9}
@media (max-width:767px){.pc-row{grid-template-columns:1fr}.pc-media{grid-template-columns:1fr}}
`

/**
 * 콘텐츠 섹션 — 임시 레이아웃 (개요 텍스트 + 이미지 자리)
 * 실제 콘텐츠 구조가 정해지면 교체
 */
export default function ProjectContent({ work }) {
    return (
        <>
            <style>{styles}</style>
            <section className="pc-root">
                <div className="pc-row">
                    <p className="pc-label">(Overview)</p>
                    <p className="pc-text">{work.summary}</p>
                </div>
                <div className="pc-media">
                    <div className="pc-ph is-wide" />
                    <div className="pc-ph" />
                    <div className="pc-ph" />
                </div>
            </section>
        </>
    )
}
