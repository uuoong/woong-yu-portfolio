/**
 * 헤더 글자색 전환 — 어두운 영역(예: 프로젝트 hero) 위에 있을 때 밝게
 * <html data-header-theme="light"> 를 토글하고, Header.styles 가 이에 반응
 */
export function setHeaderTheme(light) {
    if (typeof document === "undefined") return
    if (light) document.documentElement.dataset.headerTheme = "light"
    else delete document.documentElement.dataset.headerTheme
}
