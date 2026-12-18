/**
 * 작업물 데이터 — /work 목록과 /work/:slug 상세 페이지가 함께 사용
 * (내용·이미지는 임시값. 실제 프로젝트로 교체하세요)
 *
 *   cover    hero 배경 이미지 (Framer 에 업로드한 이미지 URL 로 교체 권장)
 *   summary  hero 하단 개요 문단 (없으면 생략)
 *   details  hero 하단 정보 — 2열 그리드. items 에 href 가 있으면 링크
 *   gallery  orientation: "landscape"(한 줄 전체) | "portrait"(두 장씩)
 *   목록 순서 = "다음 프로젝트" 순서 (마지막 다음은 첫 번째)
 */
const img = (id, w = 2000) =>
    `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format`

export const WORKS = [
    {
        slug: "aurora",
        title: "Aurora",
        subtitle: "Banking App",
        location: "Seoul",
        country: "Korea",
        cover: { src: img("photo-1487958449943-2429e8be8625", 2400), alt: "" },
        summary:
            "A redesign of the everyday banking flow focused on clarity, speed and trust. Placeholder text — replace with the real project overview.",
        details: [
            { label: "Year", items: [{ label: "2026" }] },
            {
                label: "Role",
                items: [{ label: "UX Research" }, { label: "UI Design" }],
            },
            {
                label: "Team",
                items: [
                    { label: "PM ×1" },
                    { label: "Developer ×3" },
                    { label: "Designer ×2" },
                ],
            },
            {
                label: "Tools",
                items: [
                    { label: "Figma", href: "https://www.figma.com" },
                    { label: "Framer", href: "https://www.framer.com" },
                ],
            },
        ],
        gallery: [
            {
                src: img("photo-1487958449943-2429e8be8625"),
                alt: "",
                orientation: "landscape",
            },
            {
                src: img("photo-1600585154340-be6161a56a0c", 1200),
                alt: "",
                orientation: "portrait",
            },
            {
                src: img("photo-1518005020951-eccb494ad742", 1200),
                alt: "",
                orientation: "portrait",
            },
            {
                src: img("photo-1600585154340-be6161a56a0c"),
                alt: "",
                orientation: "landscape",
            },
        ],
    },
    {
        slug: "meridian",
        title: "Meridian",
        subtitle: "Travel Platform",
        location: "Busan",
        country: "Korea",
        cover: { src: img("photo-1600585154340-be6161a56a0c", 2400), alt: "" },
        summary: "Placeholder text — replace with the real project overview.",
        details: [
            { label: "Year", items: [{ label: "2025" }] },
            { label: "Role", items: [{ label: "Product Design" }] },
            {
                label: "Team",
                items: [{ label: "Designer ×1" }, { label: "Developer ×2" }],
            },
            {
                label: "Tools",
                items: [{ label: "Figma" }, { label: "Protopie" }],
            },
        ],
        gallery: [
            {
                src: img("photo-1518005020951-eccb494ad742"),
                alt: "",
                orientation: "landscape",
            },
            {
                src: img("photo-1487958449943-2429e8be8625", 1200),
                alt: "",
                orientation: "portrait",
            },
            {
                src: img("photo-1600585154340-be6161a56a0c", 1200),
                alt: "",
                orientation: "portrait",
            },
        ],
    },
]

export const getWork = (slug) => WORKS.find((w) => w.slug === slug) || null

/** 다음 프로젝트 (마지막이면 첫 번째로). 작업물이 1개뿐이면 null */
export function getNextWork(slug) {
    if (WORKS.length < 2) return null
    const i = WORKS.findIndex((w) => w.slug === slug)
    return WORKS[(i + 1) % WORKS.length]
}
