import { useState } from "react"
import RouterProvider from "./router/RouterProvider.jsx"
import PageView from "./router/PageView.jsx"
import TransitionLayer from "./transitions/TransitionLayer.jsx"
import { transitions, TRANSITION_CONFIG } from "./transitions/index.js"
import { SmoothScroll } from "./scroll/index.js"
import Header from "./components/Header/Header.jsx"
import Preloader from "./components/Preloader/Preloader.jsx"
import { PreloaderContext } from "./components/Preloader/PreloaderContext.js"
import { session } from "../Test/test/app/session.js"
import { routes, ROUTER_MODE } from "./routes.js"
import { globalStyles } from "./styles/global_styles.js"

/**
 * 사이트 루트 — Framer 페이지에 배치하는 컴포넌트
 *
 *   SmoothScroll    전역 스크롤 (Lenis + 공유 루프). 싱글톤
 *   Header          고정, 전환되지 않음
 *   PageView        <main> — 현재 경로의 페이지 (전환 대상)
 *   TransitionLayer 전환 패널 (z 1000)
 *   Preloader       첫 로드에만 재생 (z 9999)
 *
 * 프리로더 완료 여부는 session(모듈 스코프)에도 기록 → App 이 다시 마운트돼도 재생되지 않음
 */
export default function App() {
    const [revealed, setRevealed] = useState(() => session.preloaderDone)

    const handleReveal = () => {
        session.preloaderDone = true
        setRevealed(true)
    }

    return (
        <PreloaderContext.Provider value={revealed}>
            <style>{globalStyles}</style>
            <SmoothScroll />
            <RouterProvider
                routes={routes}
                mode={ROUTER_MODE}
                transition={transitions[TRANSITION_CONFIG.name]}
            >
                <Header />
                <PageView />
                <TransitionLayer color={TRANSITION_CONFIG.color} />
            </RouterProvider>
            <Preloader skip={session.preloaderDone} onReveal={handleReveal} />
        </PreloaderContext.Provider>
    )
}
