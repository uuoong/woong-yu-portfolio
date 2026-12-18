import { useRef } from "react"
import Link from "../../../../../test/router/Link.jsx"
import { useDialog } from "../../../../../test/hooks/useDialog.js"
import { SITE } from "../../../../../test/data/site.js"
import { mobileNavStyles } from "./MobileNav_styles.js"

function Mask({ delay = 0, className = "", children }) {
    return (
        <span className={`u-mask ${className}`} style={{ "--d": `${delay}s` }}>
            <span>{children}</span>
        </span>
    )
}

/**
 * 모바일 전체 화면 메뉴 (Menu ↔ Close)
 * @param {boolean} open
 * @param {{to,label}[]} links
 * @param {Function} onClose
 * @param {React.RefObject} returnFocusRef
 */
export default function MobileNav({ open, links, onClose, returnFocusRef }) {
    const rootRef = useRef(null)
    const closeRef = useRef(null)
    useDialog({
        open,
        panelRef: rootRef,
        initialFocusRef: closeRef,
        returnFocusRef,
    })

    const base = 0.45 // 배경이 어느 정도 덮인 뒤 콘텐츠 시작

    return (
        <>
            <style>{mobileNavStyles}</style>
            <div
                ref={rootRef}
                id="site-mobile-nav"
                data-lenis-prevent
                className={`mn-root${open ? " is-open" : ""}`}
                data-open={open}
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
            >
                <div className="mn-bg" />
                <div className="mn-inner">
                    <div className="mn-top">
                        <Link to="/" className="mn-wordmark" onClick={onClose}>
                            <Mask delay={base}>{SITE.wordmark}</Mask>
                        </Link>
                        <button
                            ref={closeRef}
                            type="button"
                            className="u-btn mn-close"
                            onClick={onClose}
                        >
                            <Mask delay={base}>Close</Mask>
                        </button>
                    </div>

                    <nav className="mn-nav" aria-label="Mobile">
                        <p className="mn-label">
                            <Mask delay={base}>(Navigation)</Mask>
                        </p>
                        <ul className="mn-list">
                            {links.map((link, i) => {
                                const d = base + i * 0.08
                                return (
                                    <li key={link.to}>
                                        <Link
                                            to={link.to}
                                            className="mn-link"
                                            onClick={onClose}
                                        >
                                            <span
                                                className="mn-line"
                                                style={{ "--d": `${d - 0.1}s` }}
                                            />
                                            <Mask delay={d} className="mn-text">
                                                {link.label}
                                            </Mask>
                                            <Mask
                                                delay={d + 0.08}
                                                className="mn-num"
                                            >
                                                {String(i + 1).padStart(2, "0")}
                                            </Mask>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </nav>

                    <div className="mn-bottom">
                        <p>
                            <Mask delay={base + 0.5}>
                                <a href={`mailto:${SITE.email}`}>
                                    {SITE.email}
                                </a>
                            </Mask>
                        </p>
                        <ul className="mn-socials">
                            {SITE.socials.map((s, i) => (
                                <li key={s.label}>
                                    <Mask delay={base + 0.55 + i * 0.05}>
                                        <a
                                            href={s.href}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {s.label}
                                        </a>
                                    </Mask>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </>
    )
}
