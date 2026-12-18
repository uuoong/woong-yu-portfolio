import { wipe } from "./wipe.js"

/** 전환 목록 — 새 전환은 파일을 만들고 여기에 등록 */
export const transitions = { wipe }

export const TRANSITION_CONFIG = {
    name: "wipe", // 사용할 전환
    color: "#111111", // 패널 색
}
