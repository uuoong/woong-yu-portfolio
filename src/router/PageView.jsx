import { useRouter } from "./RouterProvider.jsx"

/**
 * 현재 경로의 페이지를 <main> 안에 렌더.
 * <main> 요소 자체는 페이지가 바뀌어도 유지 → 전환이 이 요소를 움직임
 * key={path}: 같은 컴포넌트(/work/a → /work/b)여도 새로 마운트 → 스크롤 연출 등 초기화
 */
export default function PageView() {
    const { route, path, contentRef } = useRouter()
    const Page = route ? route.component : NotFound

    return (
        <main ref={contentRef} className="page-view">
            <Page key={path} />
        </main>
    )
}

function NotFound() {
    return (
        <section
            style={{
                minHeight: "100vh",
                display: "grid",
                placeItems: "center",
            }}
        >
            <p>Page not found</p>
        </section>
    )
}
