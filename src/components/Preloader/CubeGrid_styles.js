import { EASING } from "./Preloader_config.js"

/*
 * 셀 = 가로 회전 큐브. 면 1(단어) → 면 2(라임)
 * 핑크 면은 배경과 같아서 렌더하지 않음
 * 색상 변수(--block, --block-text, --lime)는 Preloader 루트에서 상속
 */
export const cubeGridStyles = `
.jpl-grid {
    position: absolute;
    inset: 0;
    overflow: hidden;
}

.jpl-row {
    display: flex;
    white-space: nowrap;
}

.jpl-cell {
    --w: 0px;
    position: relative;
    flex: none;
    height: 100%;
    perspective: 900px;
}

.jpl-cell.is-off {
    visibility: hidden;
}

.jpl-sizer {
    display: block;
    height: 100%;
    padding: 0 .28em;
    visibility: hidden;
    text-transform: uppercase;
}

.jpl-cube {
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
    transform: translateZ(calc(var(--w) * -.5));
}

.jpl-face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
}

.jpl-f1 {
  display: flex; 
  align-items: center;
  justify-content: center;
  text-transform: uppercase;
  background: var(--block);
  color: var(--block-text);
  transform: rotateY(90deg) translateZ(calc(var(--w) * .5));
}

.jpl-f2 {
    inset: -1px;
    background: var(--lime);
    transform: rotateY(180deg) translateZ(calc(var(--w) * .5));
}

.jpl-grid.is-playing .jpl-cell:not(.is-off) .jpl-cube {
    animation:
    jpl-a var(--dur) ${EASING.roll} var(--dA) forwards,
    jpl-b var(--dur) ${EASING.roll} var(--dB) forwards;
}

@keyframes jpl-a {
    from {
        transform: translateZ(calc(var(--w) * -.5)) rotateY(0deg);
    }
    to {
        transform: translateZ(calc(var(--w) * -.5)) rotateY(-90deg);
    }
}

@keyframes jpl-b {
    from {
        transform: translateZ(calc(var(--w) * -.5)) rotateY(-90deg);
    }
    to {
        transform: translateZ(calc(var(--w) * -.5)) rotateY(-180deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .jpl-cube {
        animation: none !important;
    }
}
`
