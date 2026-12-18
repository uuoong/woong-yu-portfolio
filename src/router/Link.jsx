import { useRouter } from "./RouterProvider.jsx"

/**
 * 내부 링크. 클릭을 가로채 페이지 전환으로 이동.
 * 새 탭(⌘/Ctrl 클릭, target=_blank)은 브라우저 기본 동작 그대로.
 * 현재 페이지면 aria-current="page" → 스타일에서 활성 표시
 *
 * @param {boolean} partial  true 면 하위 경로에서도 활성 (/work 가 /work/runic 에서도 활성)
 */
export default function Link({
    to,
    partial = false,
    children,
    onClick,
    ...rest
}) {
    const { navigate, path, hrefFor } = useRouter()
    const active =
        path === to || (partial && to !== "/" && path.startsWith(`${to}/`))

    const handleClick = (e) => {
        if (onClick) onClick(e)
        if (
            e.defaultPrevented ||
            e.button !== 0 ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey ||
            rest.target === "_blank"
        )
            return
        e.preventDefault()
        navigate(to)
    }

    return (
        <a
            {...rest}
            href={hrefFor(to)}
            aria-current={active ? "page" : undefined}
            onClick={handleClick}
        >
            {children}
        </a>
    )
}
