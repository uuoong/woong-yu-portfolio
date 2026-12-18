import Link from "../../router/Link.jsx"
import { navigationStyles } from "./Navigation_styles.js"

/**
 * 데스크톱 메뉴 — "1. Work" 처럼 번호 + 라벨
 * 현재 페이지는 Link 가 aria-current="page" 로 표시
 *
 * @param {{to,label}[]} links
 * @param {string} className  배치용 클래스 (Header 에서 전달)
 */
export default function Navigation({ links, className = "" }) {
    return (
        <>
            <style>{navigationStyles}</style>
            <nav className={`nav-root ${className}`} aria-label="Main">
                <ul className="nav-list">
                    {links.map((link, i) => (
                        <li key={link.to}>
                            <Link to={link.to} className="nav-link" partial>
                                <span className="nav-num">{i + 1}.</span>
                                <span className="nav-label">{link.label}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </>
    )
}
