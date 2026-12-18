import Link from "../../../router/Link.jsx"
import RevealImage from "../../RevealImage/RevealImage.jsx"

const styles = `
.pjn{padding:var(--gutter);border-top:1px solid var(--c-line)}
.pjn-deco{display:flex;justify-content:space-between;align-items:center}
.pjn-plus{font-size:32px;line-height:1;font-weight:300;color:var(--c-grey)}
.pjn-project{margin:var(--pad-v-main) 0;display:flex;flex-direction:column;align-items:center}
.pjn-heading{margin:0 0 56px;max-width:16ch;text-align:center}
.pjn-link{display:block;width:50%;color:inherit}
.pjn-image{aspect-ratio:4/3}
@media (max-width:767px){.pjn-link{width:80%}}
`

/**
 * 다음 프로젝트 — 기본 레이아웃
 * 이미지 클릭 시 페이지 전환으로 이동
 *
 * @param {object} work  다음 작업물 (data/works.js 항목)
 */
export default function ProjectNext({ work }) {
    if (!work) return null
    return (
        <>
            <style>{styles}</style>
            <section className="pjn" aria-label="Next project">
                <div className="pjn-deco">
                    <span className="pjn-plus" aria-hidden="true">
                        +
                    </span>
                    <span className="t-small">(Next project)</span>
                    <span className="pjn-plus" aria-hidden="true">
                        +
                    </span>
                </div>
                <div className="pjn-project">
                    <h2 className="pjn-heading t-display">{work.title}</h2>
                    <Link
                        to={`/work/${work.slug}`}
                        className="pjn-link"
                        aria-label={`Next project: ${work.title}`}
                    >
                        <RevealImage
                            className="pjn-image"
                            src={work.cover.src}
                            alt=""
                        />
                    </Link>
                </div>
                <div className="pjn-deco" aria-hidden="true">
                    <span className="pjn-plus">+</span>
                    <span className="pjn-plus">+</span>
                </div>
            </section>
        </>
    )
}
