export const HEADER_HEIGHT = 56 // 페이지 상단 여백 계산용 (토큰 --header-h 와 동일)

/*
 * 3열 그리드: 로고 | 메뉴(정확히 중앙) | Contact
 * Drawer 가 열리면 헤더가 Drawer 높이만큼 함께 내려감 (데스크톱)
 */
export const headerStyles = `
.hd-root{
  position:fixed;top:0;left:0;right:0;z-index:100;
  box-sizing:border-box;height:var(--header-h);padding:0 var(--gutter);
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;
  font-size:var(--fs-ui);color:var(--c-fg);
  opacity:0;
  transition:opacity .8s ease .9s, transform var(--dur-close) var(--ease-out), color .3s ease;
}
/* 어두운 hero 위 (headerTheme.js 가 토글) */
:root[data-header-theme="light"] .hd-root{color:#fff}
.hd-root.is-revealed{opacity:1}
.hd-root.is-drawer-open{
  transform:translate3d(0,var(--drawer-h),0);
  transition:opacity .8s ease .9s, transform var(--dur-open) var(--ease-in-out), color .3s ease;
}
.hd-left{justify-self:start}
.hd-right{justify-self:end}
.hd-wordmark{color:inherit;text-decoration:none;text-transform:uppercase;font-weight:600;letter-spacing:.02em}
.hd-menu{display:none}

@media (max-width:767px){
  .hd-root{grid-template-columns:1fr auto}
  .hd-center,.hd-contact{display:none}
  .hd-menu{display:inline-block}
  .hd-root.is-drawer-open{transform:none}
}
`
