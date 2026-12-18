import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react"
import { flushSync } from "react-dom"
import {
    disableNativeRestoration,
    hrefFor,
    normalize,
    pushPath,
    readPath,
    stampIndex,
} from "./history.js"
import { compileRoutes, matchRoute } from "./match.js"
import { runTransition } from "../transitions/runTransition.js"
import { prefersReducedMotion, useIsoLayoutEffect } from "../utils/dom.js"
import {
    lockScroll,
    refreshScroll,
    resetScroll,
    unlockScroll,
} from "../scroll/index.js"
import {
    checkExternalNavigation,
    session,
} from "../../Test/test/app/session.js"

const RouterContext = createContext(null)

export function useRouter() {
    const ctx = useContext(RouterContext)
    if (!ctx) throw new Error("useRouter must be used inside <RouterProvider>")
    return ctx
}

/**
 * 클라이언트 라우터 + 페이지 전환 실행
 *
 * 흐름: navigate(to) → transition.leave(현재 페이지 덮기)
 *        → URL 변경 + 새 페이지 즉시 렌더(flushSync) → transition.enter(드러내기)
 *
 * @param {{path,component,title}[]} routes
 * @param {"history"|"hash"} mode
 * @param {object} transition  transitions/ 의 전환 객체 ({ leave, enter })
 */
export default function RouterProvider({
    routes,
    mode = "history",
    transition,
    children,
}) {
    // SSR·하이드레이션 첫 렌더는 항상 첫 경로 → 페인트 전에 실제 URL 로 교정 (불일치 경고 방지)
    const [path, setPath] = useState(routes[0].path)
    const pathRef = useRef(path)
    pathRef.current = path

    const contentRef = useRef(null) // <main> (PageView)
    const layerRef = useRef(null) // 전환 레이어 (TransitionLayer)
    const busyRef = useRef(false)
    const idxRef = useRef(0)
    const mountedRef = useRef(false)
    const lockedRef = useRef(false) // 전환 중 스크롤 잠금 여부

    const compiled = useMemo(() => compileRoutes(routes), [routes])
    const { route, params } = useMemo(
        () => matchRoute(compiled, path),
        [compiled, path]
    )

    useIsoLayoutEffect(() => {
        const actual = readPath(mode)
        checkExternalNavigation(actual)
        session.routerPath = actual // 라우터가 렌더하는 경로 기록 → 다음 마운트 때 비교
        idxRef.current = window.history.state?.idx ?? 0
        stampIndex(idxRef.current)
        if (actual !== pathRef.current) setPath(actual)
    }, [mode])

    // 안전장치: 전환 도중 언마운트(예: Framer 가 페이지를 교체)돼도 스크롤 잠금이 남지 않게
    useEffect(() => {
        mountedRef.current = true
        return () => {
            mountedRef.current = false
            releaseLock()
        }
    }, [])

    function releaseLock() {
        if (lockedRef.current) {
            lockedRef.current = false
            unlockScroll()
        }
    }

    // 동기 커밋: 이 함수가 끝나면 DOM 은 이미 새 페이지. y = 이동 후 스크롤 위치
    const commit = useCallback((next, y = 0) => {
        if (!mountedRef.current) return
        session.routerPath = next
        flushSync(() => setPath(next))
        resetScroll(y)
        refreshScroll()
    }, [])

    // 떠나는 history 항목의 스크롤 위치 저장
    const savePosition = (idx) =>
        session.scrollPositions.set(idx, window.scrollY)

    const go = useCallback(
        async (next, direction, writeUrl, restoreY = 0) => {
            busyRef.current = true
            lockedRef.current = true
            lockScroll() // 전환 중 휠·터치 스크롤 차단
            try {
                await runTransition({
                    transition,
                    layer: layerRef.current,
                    content: contentRef.current,
                    direction,
                    reducedMotion: prefersReducedMotion(),
                    swap: () => {
                        if (!mountedRef.current) return
                        if (writeUrl) writeUrl()
                        commit(next, restoreY)
                    },
                })
            } finally {
                busyRef.current = false
                releaseLock()
            }
            if (!mountedRef.current) return
            refreshScroll()
            // 전환 도중 뒤로가기 등으로 URL 이 또 바뀌었다면 전환 없이 맞춤
            const actual = readPath(mode)
            if (actual !== pathRef.current) commit(actual)
        },
        [transition, mode, commit]
    )

    const navigate = useCallback(
        (to) => {
            const next = normalize(to)
            if (busyRef.current || next === pathRef.current) return
            savePosition(idxRef.current)
            go(next, "forward", () => {
                idxRef.current += 1
                pushPath(mode, next, idxRef.current)
            })
        },
        [go, mode]
    )

    // 브라우저 뒤로/앞으로
    useEffect(() => {
        const onPop = (e) => {
            disableNativeRestoration()
            const newIdx = e.state?.idx ?? 0
            const direction = newIdx < idxRef.current ? "back" : "forward"
            const next = readPath(mode)
            if (busyRef.current || next === pathRef.current) {
                idxRef.current = newIdx
                return // 진행 중이면 끝난 뒤 go() 가 동기화
            }
            savePosition(idxRef.current) // 떠나는 페이지 위치 (앞으로가기로 돌아올 때 복원)
            idxRef.current = newIdx
            go(next, direction, null, session.scrollPositions.get(newIdx) || 0)
        }
        window.addEventListener("popstate", onPop)
        return () => window.removeEventListener("popstate", onPop)
    }, [go, mode])

    // title 은 문자열 또는 (params) => 문자열
    useEffect(() => {
        const t =
            typeof route?.title === "function"
                ? route.title(params)
                : route?.title
        if (t) document.title = t
    }, [route, params])

    const value = useMemo(
        () => ({
            path,
            route,
            params,
            routes,
            navigate,
            hrefFor: (p) => hrefFor(mode, p),
            contentRef,
            layerRef,
        }),
        [path, route, params, routes, navigate, mode]
    )

    return (
        <RouterContext.Provider value={value}>
            {children}
        </RouterContext.Provider>
    )
}
