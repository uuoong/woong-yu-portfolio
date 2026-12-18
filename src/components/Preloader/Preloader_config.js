/**
 * Preloader 설정 — 단어 / 색상 / 타이밍은 여기서만 수정
 */
export const EASING = {
    roll: "cubic-bezier(.7,0,.3,1)",
    exit: "cubic-bezier(.76,0,.24,1)",
}

export const PRELOADER_CONFIG = {
    colors: {
        pink: "#FF3E9A", // 1단계 배경
        lime: "#CCFF00", // 3단계 이후 배경
        block: "#2B2BFF", // 블록 배경
        blockText: "#CCFF00", // 블록 글자
    },
    fontFamily: '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif',

    // 2단계: 그리드에 랜덤 배치될 단어
    gridWords: [
        "Design",
        "Interface",
        "Motion",
        "Pixel",
        "System",
        "Layout",
        "Prototype",
        "Typography",
        "Grid",
        "Flow",
        "Brand",
        "Research",
    ],

    // 4~6단계: headline → roles 순서대로 교체 → name
    headline: ["I", "am"],
    roles: ["Designer", "Thinker", "Maker"],
    name: "Juun",

    // roles 블록 색 (순서대로 순환). 첫 번째는 headline 과 같아 하나의 바처럼 보임
    rollPalette: [
        { bg: "#2B2BFF", fg: "#CCFF00" },
        { bg: "#111111", fg: "#CCFF00" },
        { bg: "#2B2BFF", fg: "#CCFF00" },
    ],
    namePalette: { bg: "#FF3E9A", fg: "#FFFFFF" },

    // grid: 초(s)
    grid: {
        dur: 0.62, // 블록 1회 회전
        spreadA: 0.95, // 단어 면이 중앙→가장자리로 퍼지는 시간
        startB: 0.85, // 라임 면 회전 시작
        spreadB: 0.95, // 라임 면이 퍼지는 시간
        jitter: 0.18, // 셀별 랜덤 지연
        minHold: 0.12, // 단어 면 최소 노출
    },
    // text: 밀리초(ms)
    text: {
        startDelay: 250,
        rollDur: 620,
        wordStagger: 170,
        hold: 380,
        finalHold: 850,
    },
    exitDur: 1100, // 오버레이 슬라이드 아웃 (ms)
    maxWait: 10000, // window load 대기 상한 (ms)
    oncePerSession: false, // true: 같은 탭 세션에서 1회만 재생
}
