import RevealImage from "../../RevealImage/RevealImage.jsx"

const styles = `
.pjg{padding:var(--gutter)}
.pjg-list{margin:0;padding:0;list-style:none;grid-auto-flow:dense;row-gap:var(--grid-gap)}
.pjg-item.is-landscape{grid-column:span 12}
.pjg-item.is-portrait{grid-column:span 6}
.pjg-item.is-landscape .pjg-image{aspect-ratio:3/2}
.pjg-item.is-portrait .pjg-image{aspect-ratio:4/5}
`

/**
 * 프로젝트 이미지 갤러리
 *   가로(landscape) 이미지는 한 줄 전체, 세로(portrait)는 두 장씩 나란히
 *   grid-auto-flow:dense → 순서 중간에 세로 이미지가 하나만 있어도 빈칸을 다음 세로 이미지로 채움
 *   768px 미만은 한 줄에 한 장
 *
 * @param {{src,alt,orientation:"landscape"|"portrait"}[]} images
 */
export default function ProjectGallery({ images }) {
    if (!images?.length) return null
    return (
        <>
            <style>{styles}</style>
            <section className="pjg" aria-label="Gallery">
                <ul className="pjg-list u-grid is-stack">
                    {images.map((img, i) => (
                        <li
                            key={`${img.src}-${i}`}
                            className={`pjg-item is-${img.orientation || "landscape"}`}
                        >
                            <RevealImage
                                className="pjg-image"
                                src={img.src}
                                alt={img.alt}
                            />
                        </li>
                    ))}
                </ul>
            </section>
        </>
    )
}
