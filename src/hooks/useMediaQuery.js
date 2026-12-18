import { useEffect, useState } from "react"

/** 미디어쿼리 일치 여부. SSR·첫 렌더는 false */
export function useMediaQuery(query) {
    const [matches, setMatches] = useState(false)

    useEffect(() => {
        const mql = window.matchMedia(query)
        const update = () => setMatches(mql.matches)
        update()
        mql.addEventListener("change", update)
        return () => mql.removeEventListener("change", update)
    }, [query])

    return matches
}
