export const navigationStyles = `
.nav-list{display:flex;gap:clamp(20px,2.6vw,40px);margin:0;padding:0;list-style:none}
.nav-link{display:inline-flex;align-items:baseline;gap:.4em;color:inherit;text-decoration:none}
.nav-num{opacity:.5;font-variant-numeric:tabular-nums}
.nav-label{position:relative}
.nav-label::after{
  content:"";position:absolute;left:0;right:0;bottom:-2px;height:1px;background:currentColor;
  transform:scaleX(0);transform-origin:right;transition:transform .5s var(--ease-out);
}
.nav-link:hover .nav-label::after,
.nav-link[aria-current="page"] .nav-label::after{transform:scaleX(1);transform-origin:left}
`
