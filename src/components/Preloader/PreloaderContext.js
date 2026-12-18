import { createContext, useContext } from "react"

/** 프리로더 퇴장 이후 true. Provider 밖(프리로더 없는 환경)에서는 true */
export const PreloaderContext = createContext(true)

export const usePreloaderRevealed = () => useContext(PreloaderContext)
