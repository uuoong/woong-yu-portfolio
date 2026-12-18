import SampleLanding from "../../components/Landing/Landing.jsx"
import { usePreloaderRevealed } from "../../components/Preloader/PreloaderContext.js"

export default function Home() {
    const revealed = usePreloaderRevealed()
    return <SampleLanding revealed={revealed} />
}
