import { HEADER_HEIGHT } from "../components/Header/Header_styles.js"

/**
 * 전역 스타일 + 디자인 토큰
 * 색·간격·이징은 :root 변수로 관리 → 디테일 작업 시 여기서 조정
 */
export const MOBILE_QUERY = "(max-width: 767px)"

export const globalStyles = `
:root{
  --c-bg: #F4F2EC;
  --c-fg: #111111;
  --c-bg-inverse: #111111;
  --c-fg-inverse: #F4F2EC;

  --c-grey: #9A9893;       /* 보조 텍스트 (정보 라벨 등) */
  --c-line: #D4D1CA;       /* 구분선 */

  --fs-ui: 14px;
  --fs-lead: clamp(22px, 2.4vw, 34px);

  /* 타이포 스케일 — .t-* 클래스와 함께 사용 */
  --fs-display: clamp(56px, 8.4vw, 128px);
  --fs-large: clamp(18px, 1.8vw, 26px);
  --fs-main: 15px;
  --fs-small: 12px;

  --gutter: clamp(16px, 2.2vw, 32px);  /* 화면 좌우 여백 */
  --grid-gap: clamp(12px, 1.4vw, 20px); /* 12열 그리드 간격 */
  --pad-v-small: clamp(48px, 6vw, 96px);
  --pad-v-main: clamp(96px, 12vw, 200px);
  --header-h: ${HEADER_HEIGHT}px;
  --drawer-h: clamp(380px, 56vh, 520px);

  --ease-in-out: cubic-bezier(.645, .045, .355,1); /* ≈ power3.inOut */
  --ease-out: cubic-bezier(.215, .61, .355,1);     /* ≈ power3.out */
  --dur-open: 1.2s;
  --dur-close: .7s;
}

html,
body {
  margin: 0;
}

body {
  font-family: var(--font-sans);
  color: var(--c-fg);
  background: var(--c-bg);
  -webkit-font-smoothing: antialiased;
}

.page-view {
  display: block;
}

/* 텍스트 마스크 리빌: [data-open="true"] 조상 아래에서 아래→위로 등장. --d 로 지연 */
.u-mask {
  display: block;
  overflow: hidden;
}

.u-mask > * {
  display: block;
  transform: translate3d(0, 105%, 0);
  transition: transform var(--dur-close) var(--ease-out);
}

[data-open="true"] .u-mask > * {
  transform: none;
  transition: transform var(--dur-open) var(--ease-in-out) var(--d,0s);
}

/* 타이포 유틸리티 */
.t-display {
  font-size: var(--fs-display);
  line-height: .9;
  font-weight: 500;
  letter-spacing: -.04em;
  text-transform: uppercase;
}

.t-large {
  font-size: var(--fs-large);
  line-height: 1.3;
  letter-spacing: -.01em;
  text-wrap: pretty;
}

.t-main {
  font-size: var(--fs-main);
  line-height: 1.4;
}

.t-small {
  font-size: var(--fs-small);
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: .02em;
  text-transform: uppercase;
}

/* 12열 그리드 (768px 미만은 세로 쌓기) */
.u-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0,1fr));
  column-gap: var(--grid-gap);
}

@media (max-width: 767px) {
  .u-grid.is-stack {
    display: flex;
    flex-direction: column;
    row-gap: var(--grid-gap);
  }
}

/* SplitText 줄 마스크 (gsap mask:"lines" 가 만드는 래퍼) */
.split-mask {
  overflow: clip;
  padding-bottom: .08em;
  margin-bottom: -.08em;
}

.u-btn {
  appearance: none;
  border: 0;
  background: none;
  padding: 0;
  margin: 0;
  font: inherit;
  color: inherit;
  cursor :pointer;
  text-align: inherit;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --dur-open: .01s;
    --dur-close: .01s;
  }
}
`
