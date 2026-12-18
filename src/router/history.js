/**
 * URL 읽기/쓰기 — 라우터 모드별 차이를 여기서만 처리
 *   "history": /about       (깔끔한 URL, Framer 페이지를 경로별로 만들어야 새로고침 대응)
 *   "hash":    /#/about     (Framer 페이지 1개로 동작, Framer 라우터와 충돌 여지 없음)
 */
export function readPath(mode) {
    if (typeof window === "undefined") return "/"
    if (mode === "hash")
        return normalize(window.location.hash.replace(/^#/, "") || "/")
    return normalize(window.location.pathname)
}

export function hrefFor(mode, path) {
    return mode === "hash" ? `#${path}` : path
}

export function pushPath(mode, path, idx) {
    window.history.pushState({ idx }, "", hrefFor(mode, path))
    disableNativeRestoration() // 새로 생긴 항목에도 적용 (브라우저가 "auto" 로 되돌려 놓음)
}

/** 현재 history 항목에 순번(idx) 기록 → popstate 때 앞/뒤 방향 판별용 */
export function stampIndex(idx) {
    window.history.replaceState({ ...(window.history.state || {}), idx }, "")
    disableNativeRestoration()
}

/**
 * 브라우저의 자동 스크롤 복원 끄기
 * 켜져 있으면 뒤로가기 순간(전환 애니메이션 전에) 브라우저가 스크롤을 먼저 옮겨버림.
 * 이 값은 history 항목마다 따로 저장되므로 항목을 만들거나 이동할 때마다 다시 설정
 */
export function disableNativeRestoration() {
    if ("scrollRestoration" in window.history)
        window.history.scrollRestoration = "manual"
}

export function normalize(path) {
    const p = path.replace(/\/+$/, "")
    return p === "" ? "/" : p
}
