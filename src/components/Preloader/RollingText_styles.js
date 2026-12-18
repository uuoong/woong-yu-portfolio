import { EASING } from "./Preloader_config.js"

/* RollingText + RollingWord 공용 스타일 */
export const rollingTextStyles = `
.jpl-stage {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: clamp(36px, 7.2vw, 128px);
}

.jpl-line {
    display: flex;
    align-items: center;
}

.jpl-slot {
    position: relative;
    display: block;
    flex: none;
    height: 1.18em;
    perspective: 1200px;
    transition-property: width;
    transition-timing-function: ${EASING.roll};
}

.jpl-rcube {
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
}

.jpl-rcube.is-rolling {
    transform-origin: calc(var(--wa) * .5) 50% calc(var(--wa) * -.5);
    animation: jpl-roll 600ms ${EASING.roll} forwards;
}

@keyframes jpl-roll {
    from {
        transform: rotateY(0deg);
    }
    to {
        transform: rotateY(-90deg);
    }
}

.jpl-word {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    display: flex;
    align-items: center;
    padding: 0 .2em;
    white-space: nowrap;
    line-height: 1;
    letter-spacing: -.02em;
    background: var(--bg);
    color: var(--fg);
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
}

.jpl-word.is-next {
    transform-origin: 0 50%;
    transform: rotateY(90deg);
}

.jpl-measure {
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    visibility: hidden;
    pointer-events: none;
}

.jpl-measure .jpl-word {
    position: static;
    height: auto;
}

@media (prefers-reduced-motion: reduce) {
    .jpl-rcube {
        animation: none !important;
    }
    
    .jpl-slot {
        transition: none !important;
    }
}
`
