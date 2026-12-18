/*
 * 열기: 어두운 배경이 위에서 아래로 와이프(clip-path) → 링크 선이 그어지고 라벨·번호가 마스크 리빌
 * 닫기: 배경이 위로 걷히며 역재생
 */
export const mobileNavStyles = `
.mn-root{
  display:none;position:fixed;inset:0;z-index:200;height:100svh;
  color:var(--c-fg-inverse);font-size:var(--fs-ui);
  visibility:hidden;pointer-events:none;transition:visibility 0s linear var(--dur-close);
}
.mn-root.is-open{visibility:visible;pointer-events:auto;transition-delay:0s}
@media (max-width:767px){.mn-root{display:block}}

.mn-bg{position:absolute;inset:0;background:var(--c-bg-inverse);clip-path:inset(0 0 100% 0);transition:clip-path var(--dur-close) var(--ease-out)}
.is-open .mn-bg{clip-path:inset(0 0 0 0);transition:clip-path var(--dur-open) var(--ease-in-out)}

.mn-inner{position:relative;box-sizing:border-box;height:100%;display:flex;flex-direction:column;padding:0 var(--gutter) var(--gutter)}
.mn-top{height:var(--header-h);display:flex;align-items:center;justify-content:space-between}
.mn-wordmark{color:inherit;text-decoration:none;text-transform:uppercase;font-weight:600;letter-spacing:.02em}
.mn-close{position:relative}
.mn-close::after{
  content:"";position:absolute;left:0;right:0;bottom:-2px;height:1px;background:currentColor;
  transform:scaleX(0);transform-origin:left;transition:transform var(--dur-close) var(--ease-out);
}
.is-open .mn-close::after{transform:none;transition:transform var(--dur-open) var(--ease-in-out) .5s}

.mn-nav{margin-top:clamp(40px,10vh,88px)}
.mn-label{margin:0 0 .75em;opacity:.5}
.mn-list{margin:0;padding:0;list-style:none}
.mn-link{
  position:relative;display:flex;justify-content:space-between;align-items:baseline;
  padding:.4em 0;color:inherit;text-decoration:none;
  font-size:clamp(30px,9vw,44px);line-height:1.1;letter-spacing:-.02em;
}
.mn-link[aria-current="page"] .mn-text{opacity:.5}
.mn-num{font-size:var(--fs-ui);letter-spacing:0;opacity:.5}
.mn-line{
  position:absolute;top:0;left:0;right:0;height:1px;background:currentColor;opacity:.3;
  transform:scaleX(0);transform-origin:left;transition:transform var(--dur-close) var(--ease-out);
}
.is-open .mn-line{transform:none;transition:transform var(--dur-open) var(--ease-in-out) var(--d,0s)}

.mn-bottom{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:var(--gutter)}
.mn-bottom p,.mn-socials{margin:0}
.mn-socials{padding:0;list-style:none;display:flex;gap:1em}
.mn-bottom a{color:inherit;text-decoration:none}
`
