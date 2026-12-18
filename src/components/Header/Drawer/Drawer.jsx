import { useRef } from "react"
import { useDialog } from "../../../../../test/hooks/useDialog.js"
import { SITE } from "../../../../../test/data/site.js"
import { drawerStyles } from "./Drawer_styles.js"

/** 마스크 텍스트 한 줄 — delay(초)로 등장 순서 조절 */
function Mask({ delay = 0, as: Tag = "span", children }) {
    return (
        <Tag className="u-mask" style={{ "--d": `${delay}s` }}>
            <span>{children}</span>
        </Tag>
    )
}

/**
 * 데스크톱 Contact Drawer (기본 레이아웃)
 * @param {boolean} open
 * @param {Function} onClose
 * @param {React.RefObject} returnFocusRef  닫힌 뒤 포커스를 돌려줄 버튼
 */
export default function Drawer({ open, onClose, returnFocusRef }) {
    const rootRef = useRef(null)
    const closeRef = useRef(null)
    useDialog({
        open,
        panelRef: rootRef,
        initialFocusRef: closeRef,
        returnFocusRef,
    })

    const year = new Date().getFullYear()

    return (
        <>
            <style>{drawerStyles}</style>
            <div
                ref={rootRef}
                id="site-drawer"
                data-lenis-prevent
                className={`dr-root${open ? " is-open" : ""}`}
                data-open={open}
                role="dialog"
                aria-modal="true"
                aria-label="Contact"
            >
                <div className="dr-panel">
                    <div className="dr-bg" />
                    <div className="dr-content">
                        <button
                            ref={closeRef}
                            type="button"
                            className="u-btn dr-close"
                            onClick={onClose}
                        >
                            <Mask delay={0.35}>(Close)</Mask>
                        </button>

                        <div className="dr-top">
                            <div>
                                <p className="dr-label">
                                    <Mask delay={0.35}>
                                        {SITE.contact.label}
                                    </Mask>
                                </p>
                                <p className="dr-lead">
                                    <Mask delay={0.45}>
                                        {SITE.contact.lead}
                                    </Mask>
                                </p>
                            </div>
                            <div>
                                <p className="dr-label">
                                    <Mask delay={0.4}>(Elsewhere)</Mask>
                                </p>
                                <ul className="dr-list">
                                    {SITE.socials.map((s, i) => (
                                        <li key={s.label}>
                                            <Mask delay={0.45 + i * 0.06}>
                                                <a
                                                    href={s.href}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    {s.label} ↗
                                                </a>
                                            </Mask>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="dr-bottom">
                            <p>
                                <Mask delay={0.8}>{SITE.role}</Mask>
                            </p>
                            <p>
                                <Mask delay={0.84}>{SITE.status}</Mask>
                            </p>
                            <p>
                                <Mask delay={0.88}>
                                    <a href={`mailto:${SITE.email}`}>
                                        {SITE.email}
                                    </a>
                                </Mask>
                            </p>
                            <p className="dr-end">
                                <Mask delay={0.92}>
                                    © {year} {SITE.wordmark}
                                </Mask>
                            </p>
                        </div>
                    </div>
                </div>
                <div className="dr-overlay" onClick={onClose} />
            </div>
        </>
    )
}
