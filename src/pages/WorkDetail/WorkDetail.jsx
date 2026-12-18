import { useRouter } from "../../router/RouterProvider.jsx"
import Link from "../../router/Link.jsx"
import { getNextWork, getWork } from "../../data/works.js"
import PageHero from "../../components/PageHero/PageHero.jsx"
import ProjectHero from "../../components/Project/ProjectHero/ProjectHero.jsx"
import ProjectGallery from "../../components/Project/ProjectGallery/ProjectGallery.jsx"
import ProjectNext from "../../components/Project/ProjectNext/ProjectNext.jsx"

/**
 * /work/:slug — 작업물 상세
 *   1. ProjectHero     hero + 개요·상세 정보
 *   2. ProjectGallery  이미지 갤러리
 *   3. ProjectNext     다음 프로젝트
 *   4. Footer          (예정)
 */
export default function WorkDetail() {
    const { params } = useRouter()
    const work = getWork(params.slug)

    if (!work) {
        return (
            <PageHero title="Not found" text="This project doesn’t exist.">
                <p>
                    <Link to="/work">← All work</Link>
                </p>
            </PageHero>
        )
    }

    return (
        <>
            <ProjectHero work={work} />
            <ProjectGallery images={work.gallery} />
            <ProjectNext work={getNextWork(work.slug)} />
        </>
    )
}
