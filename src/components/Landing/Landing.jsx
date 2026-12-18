import { sampleLandingStyles } from "./Landing_styles.js"

const LINES = ["UI/UX Designer", "crafting calm,", "useful interfaces."]

/**
 * 샘플 랜딩 (히어로 섹션) — 실제 랜딩으로 교체하세요
 * 내비게이션은 components/Navigation 에서 별도 관리
 * @param {boolean} revealed  true 가 되면 등장 애니메이션
 */
export default function SampleLanding({ revealed = false }) {
    return (
        <>
            <style>{sampleLandingStyles}</style>
            <main
                className={`sl-root${revealed ? " is-revealed" : ""}`}
                aria-hidden={!revealed}
            >
                <h1 className="sl-title">
                    {LINES.map((line, i) => (
                        <span key={line} className="sl-line">
                            <span style={{ "--i": i }}>{line}</span>
                        </span>
                    ))}
                </h1>
                <footer className="sl-row sl-fade">
                    <span>Selected work</span>
                    <span>Scroll ↓</span>
                </footer>
            </main>
        </>
    )
}
