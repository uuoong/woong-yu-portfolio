import Home from "./pages/Home/Home.jsx"
import Work from "./pages/Work/Work.jsx"
import About from "./pages/About/About.jsx"
import Lab from "./pages/Lab/Lab.jsx"
import WorkDetail from "./pages/WorkDetail/WorkDetail.jsx"
import { getWork } from "./data/works.js"

/**
 * 라우터 모드
 *   "history": /about  — Framer 에 경로별 페이지를 만들고 각각 <App /> 배치
 *   "hash":    /#/about — Framer 페이지 1개(/)에 <App /> 만 배치
 */
export const ROUTER_MODE = "history"

/**
 * 경로 목록 — 페이지 추가 시 여기에 한 줄
 *   nav: true        → 데스크톱 헤더 메뉴 (배열 순서대로 1. 2. 3.)
 *   mobileNav: true  → 모바일 메뉴 (배열 순서대로 01 02 …)
 *   ":slug"          → 동적 세그먼트. 페이지에서 useRouter().params.slug 로 읽음
 *   title            → 문자열 또는 (params) => 문자열
 */
export const routes = [
    {
        path: "/",
        component: Home,
        title: "Juun — UI/UX Designer",
        label: "Home",
        mobileNav: true,
    },
    {
        path: "/work",
        component: Work,
        title: "Work — Juun",
        label: "Work",
        nav: true,
        mobileNav: true,
    },
    {
        path: "/about",
        component: About,
        title: "About — Juun",
        label: "About",
        nav: true,
        mobileNav: true,
    },
    {
        path: "/lab",
        component: Lab,
        title: "Lab — Juun",
        label: "Lab",
        nav: true,
        mobileNav: true,
    },
    {
        path: "/work/:slug",
        component: WorkDetail,
        title: (p) => `${getWork(p.slug)?.title ?? "Work"} — Juun`,
    },
]
