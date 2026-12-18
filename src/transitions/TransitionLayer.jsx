import { useRouter } from "../router/RouterProvider.jsx"

const styles = `
.tl-root {
    position: fixed;
    inset: 0;
    z-index: 1000;
    overflow: hidden;
    visibility: hidden;
    pointer-events: none;
}

/* 전환 중에는 보이고, 아래 페이지 클릭 차단 */
.tl-root:is([data-state="leaving"],
[data-state="covered"],
[data-state="entering"]) {
    visibility: visible;
    pointer-events: auto;
}

.tl-panel {
    position: absolute;
    inset: 0;
    background: var(--tl-color);
    transform: translate3d(100%, 0, 0);
} 
`

/**
 * 페이지 위에 항상 떠 있는 전환 레이어 (페이지가 바뀌어도 유지)
 * 전환 파일은 ctx.panel 을 움직임
 */
export default function TransitionLayer({ color = "#111111" }) {
    const { layerRef } = useRouter()
    return (
        <>
            <style>{styles}</style>
            <div
                ref={layerRef}
                className="tl-root"
                aria-hidden="true"
                style={{ "--tl-color": color }}
            >
                <div className="tl-panel" data-panel />
            </div>
        </>
    )
}
