import { HEADER_HEIGHT as NAV_HEIGHT } from "../Header/Header_styles.js"

const EASE = "cubic-bezier(.76,0,.24,1)"

export const sampleLandingStyles = `
.sl-root{
  box-sizing:border-box;min-height:100vh;display:flex;flex-direction:column;
  padding:clamp(20px,3vw,40px);padding-top:${NAV_HEIGHT}px; /* fixed 내비 높이만큼 */
  background:#F4F2EC;color:#111;
  font-family:"Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
}
.sl-title{margin:auto 0;font-size:clamp(44px,8.5vw,140px);line-height:.95;font-weight:500;letter-spacing:-.04em}
.sl-row{display:flex;justify-content:space-between;font-size:14px;letter-spacing:.01em}
.sl-line{display:block;overflow:hidden;padding-bottom:.06em}
.sl-line>span{
  display:block;transform:translate3d(0,110%,0);
  transition:transform 1.1s ${EASE};transition-delay:calc(.45s + var(--i) * .08s);
}
.sl-root.is-revealed .sl-line>span{transform:none}
.sl-fade{opacity:0;transition:opacity .8s ease .9s}
.sl-root.is-revealed .sl-fade{opacity:1}
@media (prefers-reduced-motion: reduce){.sl-line>span{transition:none;transform:none}}
`
