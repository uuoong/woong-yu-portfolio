/*
 * 열기: 배경 패널이 위에서 아래로 펼쳐짐(scaleY) + 페이지 오버레이 + 텍스트 마스크 리빌
 * 닫기: 더 짧고 시차 없이 역재생
 * 닫힌 뒤에는 visibility:hidden (닫기 애니메이션이 끝난 다음 적용)
 */
export const drawerStyles = `
.dr-root{
  position:fixed;inset:0;z-index:200;visibility:hidden;pointer-events:none;
  transition:visibility 0s linear var(--dur-close);
}
.dr-root.is-open{visibility:visible;pointer-events:auto;transition-delay:0s}

.dr-overlay{position:absolute;inset:0;background:var(--c-bg);opacity:0;transition:opacity var(--dur-close) var(--ease-out)}
.is-open .dr-overlay{opacity:.5;transition:opacity var(--dur-open) var(--ease-in-out)}

.dr-panel{position:relative;z-index:1;box-sizing:border-box;height:var(--drawer-h);padding:var(--gutter);color:var(--c-fg-inverse);font-size:var(--fs-ui)}
.dr-bg{
  position:absolute;inset:0;background:var(--c-bg-inverse);
  transform:scaleY(0);transform-origin:top;transition:transform var(--dur-close) var(--ease-out);
}
.is-open .dr-bg{transform:none;transition:transform var(--dur-open) var(--ease-in-out)}

.dr-content{position:relative;height:100%;display:flex;flex-direction:column;justify-content:space-between}
.dr-close{position:absolute;top:0;right:0}

.dr-top{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:var(--gutter);padding-right:6em}
.dr-label{margin:0 0 1em;opacity:.5}
.dr-lead{margin:0;max-width:15em;font-size:var(--fs-lead);line-height:1.2;letter-spacing:-.01em}
.dr-list{margin:0;padding:0;list-style:none;display:grid;gap:.35em}
.dr-list a,.dr-bottom a{color:inherit;text-decoration:none}
.dr-list a:hover,.dr-bottom a:hover{text-decoration:underline;text-underline-offset:3px}

.dr-bottom{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--gutter);align-items:end}
.dr-bottom p{margin:0}
.dr-bottom .dr-end{text-align:right}

@media (max-width:767px){.dr-root{display:none}}
`
