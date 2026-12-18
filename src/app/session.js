/**
 * 세션 상태 — 모듈 스코프라 "새로고침 전까지" 유지됨
 * 컴포넌트가 다시 마운트돼도 남으므로, Framer 가 App 을 교체해도
 * 프리로더가 다시 재생되지 않는 등 사이트가 깨지지 않음 (안전장치)
 */
export const session = {
    preloaderDone: false, // 프리로더를 이미 봤는지
    routerPath: null, // 라우터가 마지막으로 렌더한 경로
    scrollPositions: new Map(), // history 항목(idx)별 스크롤 위치 → 뒤로/앞으로 때 복원
    warned: false,
}

/**
 * Framer 라우터 개입 감지 (안전장치 · 진단용) — RouterProvider 가 마운트될 때 호출
 *
 * 정상: 라우터는 첫 로드에 한 번만 마운트되고, 이후 이동은 우리 라우터가 처리.
 * 이상: URL 이 우리 라우터를 거치지 않고 바뀐 채로 다시 마운트됨 → Framer 가 페이지를 교체했다는 뜻.
 *
 * 이 경우에도 사이트는 동작함 (URL 을 읽어 올바른 페이지 표시, 프리로더 생략).
 * 전환 애니메이션만 빠지므로 콘솔에 한 번 경고 → 반복되면 ROUTER_MODE="hash" 검토.
 * (React StrictMode 의 개발용 재마운트는 경로가 같아서 경고하지 않음)
 */
export function checkExternalNavigation(currentPath) {
    const prev = session.routerPath
    if (prev !== null && prev !== currentPath && !session.warned) {
        session.warned = true
        console.warn(
            `[App] "${prev}" → "${currentPath}" 이동이 앱 라우터를 거치지 않고 일어났습니다. ` +
                `Framer 라우터가 페이지를 교체했을 수 있습니다. 반복되면 routes.js 의 ROUTER_MODE 를 "hash" 로 바꾸세요.`
        )
    }
}
