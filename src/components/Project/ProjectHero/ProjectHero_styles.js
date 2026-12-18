/*
 * 프로젝트 hero
 *   전체 높이 180svh = 첫 화면(100svh: 제목 + 하단 정보줄) + 콘텐츠(개요 + 상세 정보)
 *   배경 이미지는 hero 전체에 깔리고 이미지 높이는 110% (parallax 여유)
 *   오버레이 2겹: 고정 틴트(.45) + 스크롤에 따라 짙어지는 검정(0 → .3, JS)
 */
export const projectHeroStyles = `
.pjh{position:relative;isolation:isolate;min-height:180svh;overflow:hidden;color:#fff;background:#1d1c1a}

.pjh-cover{position:absolute;inset:0;z-index:-1;display:flex;justify-content:center;align-items:flex-start;overflow:hidden}
/* parallax(y)는 래퍼, 등장 scale 은 이미지 — transform 을 나눠 서로 덮어쓰지 않게 */
.pjh-media{width:100%;height:110%;flex:none;will-change:transform}
.pjh-img{display:block;width:100%;height:100%;object-fit:cover}
.pjh-tint{position:absolute;inset:0;z-index:1;background:rgba(8,8,7,.45);pointer-events:none}
.pjh-shade{position:absolute;inset:0;z-index:2;background:#000;opacity:0;pointer-events:none}

/* 첫 화면 */
.pjh-hero{position:relative;box-sizing:border-box;height:100svh;padding:var(--gutter);display:flex;flex-direction:column;justify-content:flex-end}
.pjh-title{margin:0 0 var(--pad-v-small);max-width:10ch}
.pjh-bottom{width:100%}
.pjh-cell{overflow:hidden}
.pjh-cell p{margin:0}
.pjh-cell.is-location{grid-column:span 6}
.pjh-cell.is-country{grid-column:span 2}
.pjh-cell.is-scroll{grid-column:span 4;text-align:right;white-space:nowrap}

/* 콘텐츠: 12열 중 오른쪽 절반(7~12열) */
.pjh-content{position:relative;margin-top:var(--pad-v-small);padding:0 var(--gutter) 56px}
.pjh-content-wrap{grid-column:7 / 13}
.pjh-paragraph{max-width:38ch;margin:0 0 72px;text-wrap:balance}
.pjh-details{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--gutter);row-gap:64px}
.pjh-detail{display:flex;flex-direction:column;gap:12px}
.pjh-detail dt{color:var(--c-grey)}
.pjh-detail dd{margin:0;display:flex;flex-direction:column;gap:4px}
.pjh-detail a{color:inherit;text-decoration:none;width:fit-content}
.pjh-detail a:hover{text-decoration:underline;text-underline-offset:3px}

@media (max-width:767px){
  .pjh-bottom{display:flex;justify-content:space-between;gap:var(--grid-gap)}
  .pjh-cell.is-location,.pjh-cell.is-country,.pjh-cell.is-scroll{grid-column:auto}
}
@media (max-width:479px){
  .pjh-bottom{flex-wrap:wrap;row-gap:4px}
  .pjh-details{row-gap:40px}
}
`
