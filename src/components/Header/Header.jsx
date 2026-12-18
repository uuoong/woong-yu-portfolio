import { useEffect, useRef, useState } from "react"
import Link from "../../router/Link.jsx"
import { useRouter } from "../../router/RouterProvider.jsx"
import Navigation from "../Navigation/Navigation.jsx"
import Drawer from "../../../Test/test/components/Header/Drawer/Drawer.jsx"
import MobileNav from "../../../Test/test/components/Header/MobileNav/MobileNav.jsx"
import { usePreloaderRevealed } from "../Preloader/PreloaderContext.js"
import { useMediaQuery } from "../../hooks/useMediaQuery.js"
import { useScrollLock } from "../../hooks/useScrollLock.js"
import { MOBILE_QUERY } from "../../styles/global_styles.js"
import { SITE } from "../../data/site.js"
import { headerStyles } from "./Header_styles.js"

/**
 * 사이트 공통 헤더
 *   데스크톱: 워드마크 | 1. Work 2. About 3. Lab (중앙) | Contact → Drawer
 *   모바일:   워드마크 | Menu → MobileNav (Close 로 닫기)
 *
 * 메뉴 항목은 routes.js 에서 생성 (nav: 데스크톱, mobileNav: 모바일)
 */
export default function Header() {
    const { routes } = useRouter()
    const revealed = usePreloaderRevealed()
    const isMobile = useMediaQuery(MOBILE_QUERY)

    const [drawerOpen, setDrawerOpen] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const contactBtnRef = useRef(null)
    const menuBtnRef = useRef(null)

    const toLinks = (list) => list.map((r) => ({ to: r.path, label: r.label }))
    const desktopLinks = toLinks(routes.filter((r) => r.nav))
    const mobileLinks = toLinks(routes.filter((r) => r.mobileNav))

    const closeAll = () => {
        setDrawerOpen(false)
        setMobileOpen(false)
    }

    // 브레이크포인트가 바뀌면 열려 있던 패널 닫기
    useEffect(closeAll, [isMobile])

    // Esc 로 닫기
    useEffect(() => {
        if (!drawerOpen && !mobileOpen) return
        const onKey = (e) => e.key === "Escape" && closeAll()
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [drawerOpen, mobileOpen])

    useScrollLock(drawerOpen || mobileOpen)

    const className =
        "hd-root" +
        (revealed ? " is-revealed" : "") +
        (drawerOpen ? " is-drawer-open" : "")

    return (
        <>
            <style>{headerStyles}</style>
            <header className={className}>
                <div className="hd-left">
                    <Link to="/" className="hd-wordmark">
                        {SITE.wordmark}
                    </Link>
                </div>

                <Navigation links={desktopLinks} className="hd-center" />

                <div className="hd-right">
                    <button
                        ref={contactBtnRef}
                        type="button"
                        className="u-btn hd-contact"
                        aria-expanded={drawerOpen}
                        aria-controls="site-drawer"
                        onClick={() => setDrawerOpen(true)}
                    >
                        Contact
                    </button>
                    <button
                        ref={menuBtnRef}
                        type="button"
                        className="u-btn hd-menu"
                        aria-expanded={mobileOpen}
                        aria-controls="site-mobile-nav"
                        onClick={() => setMobileOpen(true)}
                    >
                        Menu
                    </button>
                </div>
            </header>

            <Drawer
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                returnFocusRef={contactBtnRef}
            />
            <MobileNav
                open={mobileOpen}
                links={mobileLinks}
                onClose={() => setMobileOpen(false)}
                returnFocusRef={menuBtnRef}
            />
        </>
    )
}
