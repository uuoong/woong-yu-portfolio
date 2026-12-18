/**
 * 경로 매칭 — "/work/:slug" 같은 동적 세그먼트 지원
 * routes 배열 순서대로 검사하므로 고정 경로를 동적 경로보다 위에 둘 것
 */
export function compileRoutes(routes) {
    return routes.map((route) => {
        const keys = []
        const pattern = route.path.replace(/:([^/]+)/g, (_, key) => {
            keys.push(key)
            return "([^/]+)"
        })
        return { route, keys, re: new RegExp(`^${pattern}$`) }
    })
}

export function matchRoute(compiled, path) {
    for (const { route, keys, re } of compiled) {
        const m = path.match(re)
        if (m) {
            const params = {}
            keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])))
            return { route, params }
        }
    }
    return { route: null, params: {} }
}
