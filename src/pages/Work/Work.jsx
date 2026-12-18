import Link from "../../router/Link.jsx"
import PageHero from "../../components/PageHero/PageHero.jsx"
import { WORKS } from "../../data/works.js"

const styles = `
.wk-list{margin:2em 0 0;padding:0;list-style:none;max-width:36em}
.wk-list a{display:flex;justify-content:space-between;padding:.8em 0;border-top:1px solid rgba(0,0,0,.2);color:inherit;text-decoration:none;font-size:20px}
.wk-list a:hover{opacity:.6}
.wk-list small{opacity:.5;font-size:14px}
`

/** /work — 임시 목록 (상세 페이지 이동 테스트용) */
export default function Work() {
    return (
        <>
            <style>{styles}</style>
            <PageHero title="Work" background="#E6E1D8">
                <ul className="wk-list">
                    {WORKS.map((w) => (
                        <li key={w.slug}>
                            <Link to={`/work/${w.slug}`}>
                                <span>{w.title}</span>
                                <small>{w.subtitle}</small>
                            </Link>
                        </li>
                    ))}
                </ul>
            </PageHero>
        </>
    )
}
