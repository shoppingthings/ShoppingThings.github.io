# One UI Component Specifications (전체 UI 컴포넌트 정의서 — 25종)

> **기준 파일:** `One UI Design Kit (Community)` v4.0 (`1hJB1Q4ui5xTa2FmUQSj7D`, Page: `App Components 13:32`)
> **선행 문서:** 컬러·타이포·블러·브레이크포인트·기본 버튼 토큰은 [`one-ui-design-system.md`](./one-ui-design-system.md)의 `--oui-*` 변수를 참조합니다.
>
> **Claude Code 활용:** `CLAUDE.md`에 아래와 같이 함께 참조하면 토큰과 25종 컴포넌트 명세를 동시에 인식합니다.
> ```markdown
> @one-ui-design-system.md
> @one-ui-components.md
> ```

---

## 빠른 인덱스 (요청 25종 전체 매핑)

| # | 컴포넌트명 | 카테고리 | Figma 배지 | 사용 정책 | 섹션 |
| :-: | :--- | :--- | :---: | :---: | :--- |
| 1 | **Containers** *(Containers / Panels)* | 레이아웃 · 표면 | `Alternative Styles` | 권장 | [1.1 Containers](#11-containers) |
| 2 | **Card** *(Single / Grouped)* | 레이아웃 · 표면 | 기본 | 권장 | [1.2 Card](#12-card) |
| 3 | **Enlarged Header** | 레이아웃 · 표면 | `Updated` | 권장 | [1.3 Enlarged Header](#13-enlarged-header) |
| 4 | **Top App Bar** | 내비게이션 | `Updated` | 권장 | [2.1 Top App Bar](#21-top-app-bar) |
| 5 | **Top Navigation** | 내비게이션 | `New` `Alternative Styles` | 권장 | [2.2 Top Navigation](#22-top-navigation) |
| 6 | **Carousel Navigation** | 내비게이션 | 기본 | 권장 | [2.3 Carousel Navigation](#23-carousel-navigation) |
| 7 | **In-App Navigation** | 내비게이션 | `Updated` `Alternative Styles` | 권장 | [2.4 In-App Navigation](#24-in-app-navigation) |
| 8 | **Navigation Rails** | 내비게이션 | `Updated` `Beta` | 권장 (태블릿/PC) | [2.5 Navigation Rails](#25-navigation-rails) |
| 9 | **Slide navigation** | 내비게이션 | `Legacy` | **비권장(구버전)** | [2.6 Slide navigation](#26-slide-navigation-legacy) |
| 10 | **Action Bar** | 버튼 · 액션 바 | `New` | 권장 | [3.1 Action Bar](#31-action-bar) |
| 11 | **Floating Toolbar** | 버튼 · 액션 바 | 기본 | 권장 | [3.2 Floating Toolbar](#32-floating-toolbar) |
| 12 | **Button Grid** | 버튼 · 액션 바 | `New` | 권장 | [3.3 Button Grid](#33-button-grid) |
| 13 | **Simple Lower Bar** | 버튼 · 액션 바 | `Legacy` | **비권장(구버전)** | [3.4 Simple Lower Bar](#34-simple-lower-bar-legacy) |
| 14 | **Outlined Button** | 버튼 · 액션 바 | `Legacy` | **비권장(구버전)** | [3.5 Outlined Button](#35-outlined-button-legacy) |
| 15 | **Search Bars** *(Standard / Galaxy AI)* | 입력 · 선택 | 기본 | 권장 | [4.1 Search Bars](#41-search-bars) |
| 16 | **Collapsed Search** | 입력 · 선택 | 기본 | 권장 | [4.2 Collapsed Search](#42-collapsed-search) |
| 17 | **Large Chips** | 입력 · 선택 | `Updated` | 권장 | [4.3 Large Chips](#43-large-chips) |
| 18 | **Switches** | 입력 · 선택 | `Alternative Styles` | 권장 | [4.4 Switches](#44-switches) |
| 19 | **Sliders** *(Continuous / Discrete)* | 입력 · 선택 | 기본 | 권장 | [4.5 Sliders](#45-sliders) |
| 20 | **Shapes** *(Slot Primitives)* | 입력 · 선택 | 기본 | 권장 | [4.6 Shapes](#46-shapes) |
| 21 | **Dialog** | 오버레이 · 피드백 | `Alternative Styles` | 권장 | [5.1 Dialog](#51-dialog) |
| 22 | **Drop Down Menu** | 오버레이 · 피드백 | `Updated` | 권장 | [5.2 Drop Down Menu](#52-drop-down-menu) |
| 23 | **Menu** *(Gallery Menu / Internet Menu)* | 오버레이 · 피드백 | `Updated` `Alternative Styles` | 권장 | [5.3 Menu](#53-menu-gallery-menu--internet-menu) |
| 24 | **Selection Menu** | 오버레이 · 피드백 | 기본 | 권장 | [5.4 Selection Menu](#54-selection-menu) |
| 25 | **Toast** | 오버레이 · 피드백 | 기본 | 권장 | [5.5 Toast](#55-toast) |

> **치수 표기 기준:** 모든 `Figma 실측` 수치는 `App Components (13:32)` 원본 1:1(`scale=1`, `Android Compact 412px` 기준) PNG 및 노드 JSON에서 검증된 값입니다. 태블릿(`768–1279px`)·PC(`≥1280px`) 대응 및 인터랙션 상태·ARIA 규칙은 `[확장 규칙]`으로 통합 정의했습니다.

---

## 1. 레이아웃 & 표면 구조 (Layout & Surfaces)

### 1.1 Containers
- **Figma 노드 / 배지:** `547:3004` (`Containers Info`) · `Alternative Styles` · **상태: Active**
- **역할:** One UI 화면의 최상위 뼈대(Page Shell). 상단에서 하단(`top-to-bottom`)으로 콘텐츠를 수직 적층하며, 일반 앱 화면용 **Container**와 지도·카메라 등 배경 콘텐츠가 주인공인 **Panel(Bottom Sheet)** 두 가지 유형으로 나뉜다.
- **해부학 (Anatomy):**
  ```text
  [Container]                        [Panel (Overlay Sheet)]
  ┌──────────────────────────┐       ┌──────────────────────────┐
  │ Status Bar (OS / optional)│       │         ───  (Handle)    │
  │ Enlarged Header / TopBar │       │ Title              🔍 ⋮  │
  │ ┌──────────────────────┐ │       │ ┌──────────────────────┐ │
  │ │ Slot: Cards / Lists  │ │       │ │ Slot: Grouped Cards  │ │
  │ └──────────────────────┘ │       │ └──────────────────────┘ │
  │ Bottom Nav / Action Bar  │       │ Panel Bottom Tabs (opt.) │
  └──────────────────────────┘       └──────────────────────────┘
  ```
- **디자인 스펙:**

| 속성 | Container | Panel (Sheet) | 토큰 |
| :--- | :---: | :---: | :--- |
| 기준 폭 (Mobile 1:1) | `412px` (실측 `412×955px`) | `448px` (모바일 `100%`) | `width: 100%` |
| 배경색 (Light / Dark) | `#F1F1F3` / `#010102` | `#F1F1F3` / `#010102` | `--oui-bg` |
| 내부 카드 표면 | `#FCFCFF` / `#17171A` | `#FCFCFF` / `#17171A` | `--oui-container` |
| 외곽 곡률 | 기기 프레임 (웹 `0px`) | 상단 `28–30px` (모달 시 4면 `28px`) | `--oui-radius-panel` |
| Panel 드래그 핸들 | 없음 | `~36 × 4px` pill, 중앙 정렬 | `--oui-component` |
| 수직 섹션 간격 | `12px` ~ `16px` | `12px` | `--oui-grid-gap` |
| 좌우 패딩 | `0–16px` *(카드 풀블리드 가능)* | `12–16px` | `--oui-page-px` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiContainerProps {
    variant: 'container' | 'panel';
    maxWidth?: 'list' | 'wide' | 'full'; // 800px | 1200px | 100%
    showHandle?: boolean;                // panel 전용
    snapPoints?: ('peek' | 'half' | 'full')[]; // panel 전용
    header?: React.ReactNode;
    footer?: React.ReactNode;
    children: React.ReactNode;
  }
  ```
- **상태:**
  - `Container`: 스크롤 위치(`scrollY === 0` vs `> 16px`)를 컨텍스트로 내려 `Top App Bar` 캡슐화 트리거.
  - `Panel`: `collapsed(peek)` / `half` / `expanded(full)` / `dismissed` + 드래그 제스처(`touch-action: none` on handle).
- **반응형 대응:**
  - **Mobile (`<768px`):** `Container`는 전체 폭(`100%`), `Panel`은 하단 시트(`bottom: 0; border-radius: 28px 28px 0 0`).
  - **Tablet (`768–1279px`):** 좌측 `Navigation Rail (88px)` 우측에 배치. `Panel`은 하단 시트 또는 좌/우측 플로팅 사이드 패널(`width: 380–420px`).
  - **PC (`≥1280px`):** `Navigation Rail (260–320px)` 우측 중앙 정렬(`list: 800px`, `wide: 1200px`). `Panel`은 **좌/우측 플로팅 카드 패널**(`width: 380–420px`, `margin: 16px`, `radius: 28px`, `--oui-shadow-float`)으로 전환해 지도/캔버스 가시성을 확보.
- **접근성:** `Container`는 `<main>` 랜드마크, `Panel`은 모달일 때 `role="dialog" aria-modal="true"`, 비모달일 때 `role="region" aria-label="..."` + 핸들에 키보드 단계 토글 지원.
- **주의사항:** `Container` 위에 바로 텍스트를 길게 나열하기보다 **`Card` 그룹으로 묶어 배치**하는 것이 One UI 핵심 리듬.

---

### 1.2 Card
- **Figma 노드 / 배지:** `547:3008` (`Card Info`) · 기본 · **상태: Active**
- **역할:** One UI에서 가장 유연한 핵심 리스트·설정·컨트롤 컨테이너. 단독 1행 카드(Singular)로 쓰거나, 여러 항목을 `gap: 0`으로 결합해 **그룹 카드(Grouped Card)**로 구성한다.
- **해부학 (Anatomy):**
  ```text
  ┌─────────────────────────────────────────────────────┐  r: 30px
  │ [Leading Slot]  Title (Subheading 18px)   [│][Trail]│  min-h: 64px (1줄)
  │ (Icon/Radio)    Info  (Body 14px, muted)  (opt)     │  min-h: 85px (2줄)
  ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤  1px divider (inset)
  │ [Leading Slot]  Title                     [Trailing]│  middle radius: 0
  └─────────────────────────────────────────────────────┘  r: 30px
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 기준 폭 (Mobile) | `412px` (`100%`) | `width: 100%` |
| 1줄 높이 (`showInfo=false`) | **`64px`** | `min-height: 64px` (PC `52–56px`) |
| 2줄 높이 (`showInfo=true`) | **`85px`** | `min-height: 85px` (PC `68–72px`) |
| 코너 반경 (단독 / 그룹 상·하단) | **`30px`** (`cornerSmoothing: 0.62`) | `--oui-radius-card` |
| 그룹 내 항목 간 간격 | **`0px`** *(Figma `Sides` 토글 규칙)* | `gap: 0` |
| 배경 (Light / Dark) | `#FCFCFF` / `#17171A` | `--oui-container` |
| 행 사이 구분선 (`1px`) | Light **`#F3F3F5`** / Dark `rgba(255,255,255,0.08)` | `--oui-divider` (좌측 inset: 아이콘 유 `56px` / 무 `20px`) |
| 분할 액션 수직 구분선 | `1px × 20–24px` (행 클릭 + 스위치 분리 시) | `--oui-divider-strong` |
| 내부 패딩 | `14px 20px` (2줄 `18px 20px`) | `padding` |
| 아이콘-텍스트 간격 | `16px` | `gap: 16px` |
| 텍스트 스타일 | Title: `Subheading (18px/400)` · Info: `Body (14px/400)` | `--oui-text-primary` / `--oui-text-secondary(-aa)` |

- **Props & Variants (TS):**
  ```ts
  export type CardLeadingType = 'none' | 'icon' | 'avatar' | 'radio' | 'checkbox' | 'emoji';
  export type CardTrailingType = 'none' | 'switch' | 'chevron' | 'badge' | 'action';

  export interface OuiCardItemProps {
    title: string;
    info?: string;                 // showInfo 토글 대응
    leadingType?: CardLeadingType;
    leading?: React.ReactNode;
    trailingType?: CardTrailingType;
    trailing?: React.ReactNode;
    splitAction?: boolean;         // 텍스트 영역과 trailing 스위치 사이 수직 구분선
    selected?: boolean;            // radio/checkbox용
    disabled?: boolean;
    onClick?: () => void;
  }

  export interface OuiCardGroupProps {
    label?: string;                // 그룹 상단 소제목 (optional)
    children: React.ReactNode;     // gap: 0, 첫/마지막 자식만 r: 30px
  }
  ```
- **상태:** `Default` / `Hover` (클릭 가능 행만 `--oui-state-hover`) / `Pressed` (`--oui-state-active`) / `Focus-visible` (인셋 2px 링) / `Selected` (라디오·체크박스 `#387AFF`) / `Disabled` (`opacity: 0.4`).
- **반응형 대응:**
  - **Mobile:** 단일 컬럼, 카드 간 수직 간격 `12–16px`.
  - **Tablet:** 설정형은 1열(`max-w: 760px`), 대시보드/요약형은 2열 그리드.
  - **PC:** 설정/리스트형 `max-w: 800px` 중앙 정렬, 행 높이 컴팩트화(`52–56px` / `68–72px`), 마스터-디테일 2단 분할 가능.
- **접근성:** 클릭 가능한 행은 `<button>` 또는 `<a>` 사용. `splitAction`이 `true`면 중첩 `<button>` 금지 — 좌측 `<button>`과 우측 `<button role="switch">`를 형제 요소로 분리.
- **주의사항:** **Don't** — 그룹 카드의 마지막 항목 아래에 구분선을 표시하지 않는다(`Card + Card` 선택자 사용). 테두리(`border: 1px solid`) 대신 배경 톤 차이로 구분.

---

### 1.3 Enlarged Header
- **Figma 노드 / 배지:** `App Components (x:3399, y:1863)` · `Updated` · **상태: Active**
- **역할:** One UI 시그니처 상단 **Viewing Area** 헤더. 페이지 진입 시 중앙 정렬된 큰 타이틀·앱 아이콘·보조 문구·컴팩트 버튼을 보여주어 시선을 모으고, 아래 콘텐츠를 엄지가 닿는 위치로 내려 준다.
- **해부학 (Anatomy):**
  ```text
  ┌──────────────────────────────────┐
  │            ┌──────┐              │  Squircle App Icon (70×70px, opt.)
  │            │ icon │              │
  │            └──────┘              │
  │        Enlarged headers          │  Title (36px / 700 Bold)
  │    This is text inside a header. │  Body  (14px / 400 Regular, muted)
  │           ( Button )             │  Compact Pill Button (h: 38px, opt.)
  └──────────────────────────────────┘
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 아이콘 플레이스홀더 | **`70 × 69px`** squircle (`#D9D9D9`) | `70 × 70px`, `r: ~24px` (One UI squircle) |
| 타이틀 | `Title` (`36px / 700 Bold`) | `--oui-fs-title`, 중앙 정렬 |
| 보조 설명 | `Body` (`14px / 400 Regular`) | `--oui-fs-body`, `--oui-text-secondary` |
| 컴팩트 버튼 | **`hug × 38–39px`** (`66~102px` 실측) | `--oui-btn-h-sm`, `r: 9999px`, Dark `#17171A` / Light `#FCFCFF` |
| 요소 간 수직 간격 | 아이콘→타이틀 `16px`, 타이틀→설명 `8px`, 설명→버튼 `14px` | `flex-direction: column; align-items: center` |
| 헤더 전체 높이 (Mobile) | 뷰포트의 약 `25%–32%` (`220–280px`) | 스크롤 시 `Top App Bar`로 축소 전환 |

- **Props & Variants (TS):**
  ```ts
  export interface OuiEnlargedHeaderProps {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;        // 70×70 squircle 권장
    actionLabel?: string;          // Compact pill button
    onActionClick?: () => void;
    collapsible?: boolean;         // 스크롤 시 Top App Bar로 축소 여부
    align?: 'center' | 'left';     // Mobile: center, PC: left 권장
  }
  ```
- **상태:** `Expanded` (초기 / 상단 당겨 내림 overscroll) → `Collapsing` (스크롤 진행도 `0→1`에 따라 opacity/scale 보간) → `Collapsed` (`Top App Bar` 인라인 타이틀 또는 숨김).
- **반응형 대응:**
  - **Mobile:** 중앙 정렬, 높이 `220–280px` (`25–30vh`), 상단에서 아래로 당길 때 확장 인터랙션 지원.
  - **Tablet:** 높이 축소(`140–180px`), 중앙 또는 좌측 정렬.
  - **PC:** **`align="left"` 컴팩트 인라인 배너**(`padding: 28px 0 20px`, 아이콘 `48–56px` 수평 배치, 버튼 우측 배치)로 전환하여 스크롤 낭비 방지.
- **접근성:** 타이틀은 페이지 내 유일한 `<h1>` 사용. 축소 시 시각적으로 숨길 때 `aria-hidden`과 `Top App Bar` 타이틀을 교차 전환해 스크린리더 중복 낭독 방지.
- **주의사항:** 서브페이지·폼 모달처럼 즉시 입력이 필요한 화면에서는 `Enlarged Header`를 생략하고 일반 `Top App Bar`만 사용.

---

## 2. 내비게이션 (Navigation)

### 2.1 Top App Bar
- **Figma 노드 / 배지:** `App Components (x:612, y:1639)` + `One UI 8.5 Top Bars (1023:16783)` · `Updated` · **상태: Active**
- **역할:** 화면 최상단 탐색·제목·주요 유틸리티 액션(검색, 더보기)을 제공. **One UI 8.5의 핵심 규칙인 스크롤 연동 버튼 캡슐화**를 담당한다.
- **해부학 (Anatomy):**
  ```text
  [Rest — scrollY === 0 (비캡슐 Solid)]
  ┌──────────────────────────────────────────┐
  │  ≡    Title                        🔍  ⋮ │  h: 56px, 투명 아이콘
  │       Subtitle                           │
  └──────────────────────────────────────────┘

  [Scrolled — scrollY > 16px (캡슐화 + Gradient Fade)]
  ┌──────────────────────────────────────────┐
  │ ( ≡ )  [Title: 모바일 숨김]       (🔍  ⋮) │  단일 원형 + 다중 통합 캡슐
  └░░░░░░░░░ soft gradient fade ░░░░░░░░░░░░░┘
  ```
- **4가지 Figma 변형 (실측):**
  1. **Dark Scrolled (Gradient + Glass):** `#010102 → transparent` 페이드 + Dark Glass 원형/캡슐 버튼
  2. **Light Scrolled (Gradient + Glass):** `#F1F1F3 → transparent` 페이드 + Light Glass 원형/캡슐 버튼
  3. **Light Solid (Rest):** `#F1F1F3` 불투명 바(`h: ~53–56px`), 비캡슐 아이콘(`#000000`)
  4. **Dark Solid (Rest):** `#010102` 불투명 바(`h: ~53–56px`), 비캡슐 아이콘(`#FFFFFF`)
- **디자인 스펙:**

| 속성 | 값 / 실측 | 토큰 |
| :--- | :---: | :--- |
| 바 높이 | Rest `56px` (실측 `53px`) · PC `64px` | `height` |
| 좌측 단일 버튼 | `44 × 44px` 원형 (`≡` / `<`) | `border-radius: 50%` |
| 우측 액션 그룹 | 1개: 원형 `44×44px` · 2~3개: **단일 통합 Pill 캡슐** (`h: 44px`, 아이콘 간격 `8–12px`) | `border-radius: 9999px` |
| 타이틀 / 서브타이틀 | `Subtitle (20px/700)` / `Body (13–14px/400)` | `--oui-text-primary` / `--oui-text-secondary` |
| 아이콘 크기 | `20–24px` (스트로크 `1.75–2px`) | `currentColor` |
| 전환 트랜지션 | `220ms cubic-bezier(0.22, 1, 0.36, 1)` | `--oui-duration-normal` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiTopAppBarProps {
    title: string;
    subtitle?: string;
    leadingAction?: { icon: React.ReactNode; label: string; onClick: () => void };
    trailingActions?: Array<{ id: string; icon: React.ReactNode; label: string; onClick: () => void }>;
    scrolled?: boolean;            // true일 때만 버튼 캡슐화
    hideTitleOnScroll?: boolean;   // Mobile/Tablet 기본 true, PC 기본 false
    surface?: 'solid' | 'gradient';
  }
  ```
- **상태:** `AtTop (scrolled=false)` / `Scrolled (scrolled=true)` / 개별 버튼 `Hover`·`Active`·`Focus-visible`.
- **반응형 대응:**
  - **Mobile:** `scrolled=true`일 때 버튼 캡슐화 + **타이틀 숨김** + 뒤쪽 콘텐츠 그라데이션 페이드. 우측 액션 최대 2~3개(초과는 `⋮` `Drop Down Menu`로 수납).
  - **Tablet:** `Navigation Rail` 사용 시 좌측 `≡` 숨기거나 레일 토글에 연결.
  - **PC:** 높이 `64px` 스티키 바, **타이틀 항상 유지(`hideTitleOnScroll=false`)**, 우측에 인라인 검색창·Primary CTA 버튼 직접 배치 가능.
- **접근성:** `<header>` 내부, 아이콘 전용 버튼에 `aria-label` 필수.
- **주의사항:** **⚠️ 최상단(`scrollY === 0`)에서 버튼을 절대 캡슐화하지 말 것** (Figma `1023:16783` 원문 강조).

---

### 2.2 Top Navigation
- **Figma 노드 / 배지:** `App Components (x:1080, y:1639)` · `New` `Alternative Styles` · **상태: Active (One UI 9 — Samsung Health 도입)**
- **역할:** 미디어·컬러 배경이나 상단 헤더 아래에 floating 형태로 배치되는 **초경량 리퀴드 글래스 아이콘 탭 바**. 같은 계층의 3~6개 뷰를 빠르게 전환한다.
- **해부학 (Anatomy):**
  ```text
  ╭─────────┬──────────────────────────────────────────────╮
  │ ( [▷] ) │   [▷]      [▷]      [▷]      [▷]      [▷]   │  h: 44–48px, 1px specular border
  ╰─────────┴──────────────────────────────────────────────╯
   Active frosted pill (flush edge)   Inactive icons (65% opacity)
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 바 폭 × 높이 | `~364 × 45–48px` (6탭 기준) | `height: 44–48px`, `r: 9999px` |
| 바 배경 | 초투명 글래스 (사진·그라데이션 위) | `rgba(255,255,255,0.14)` + `blur(24px)` (Solid 대체 시 `--oui-container`) |
| 외곽 보더 | `1px` 반투명 스페큘러 림 | `rgba(255,255,255,0.35)` (Light 배경: `rgba(0,0,0,0.10)`) |
| 활성 탭 Pill | 바 높이에 밀착(`inset: 0` 또는 `2px`), 폭 `~60px` | `rgba(255,255,255,0.28)` + 미세 테두리 |
| 아이콘 (활성 / 비활성) | `20×20px` · `#FFFFFF` (`100%` / `65%`) | Light 배경 위에서는 `#000000` (`100%` / `55%`) |

- **Props & Variants (TS):**
  ```ts
  export interface OuiTopNavItem {
    id: string;
    icon: React.ReactNode;
    label: string;        // Tooltip + aria-label (PC/대체 스타일에서 표시 가능)
    badge?: number | boolean;
  }
  export interface OuiTopNavigationProps {
    items: OuiTopNavItem[];        // 권장 3~6개
    activeId: string;
    onChange: (id: string) => void;
    variant?: 'glass' | 'solid';   // Alternative Styles
    showLabelsOnDesktop?: boolean; // PC 가독성 확장
  }
  ```
- **상태:** `Inactive` / `Active` (슬라이딩 pill 인디케이터 `220ms`) / `Hover` (`rgba(255,255,255,0.12)`) / `Focus-visible`.
- **반응형 대응:**
  - **Mobile:** 좌우 패딩 `16–20px` 내 균등 분할(`flex: 1`), 아이콘 전용(최대 6개).
  - **Tablet:** 중앙 정렬 `max-width: 480px`.
  - **PC:** 아이콘만으로는 의미 추측이 어려우므로 **hover `tooltip` 필수** 또는 `showLabelsOnDesktop`으로 아이콘+짧은 텍스트 세그먼트 탭으로 확장(`max-width: fit-content`).
- **접근성:** `role="tablist"`, 각 탭 `role="tab" aria-selected aria-label`, `ArrowLeft`/`ArrowRight`/`Home`/`End` 키보드 이동.
- **주의사항:** 7개 이상 항목은 탭이 지나치게 좁아지므로 `Carousel Navigation`이나 `Navigation Rails`를 사용.

---

### 2.3 Carousel Navigation
- **Figma 노드 / 배지:** `App Components (x:1080, y:1855)` · 기본 · **상태: Active**
- **역할:** 카메라 모드(`사진 · 동영상 · 인물 · 프로`)나 가로 스크롤 가능한 카테고리 목록처럼 **중앙 선택 항목을 강조**하고 좌우로 스와이프해 전환하는 텍스트 캐러셀 바.
- **해부학 (Anatomy):**
  ```text
  ┌─────────────────────────────────────────────────────────┐
  │  Option 1   Option 2    Selected    Option 3   Option 4 │  h: ~48–56px (프레임 내부 71px)
  └─────────────────────────────────────────────────────────┘
     fade/muted  muted     Bold, large    muted    fade/muted
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 컨테이너 폭 × 높이 | `425 × 71px` (실제 인터랙션 바 `48–56px`) | `background: transparent` 또는 `--oui-bg` |
| 선택된 항목 (`Selected`) | **`18–20px` / `700 Bold`** | `--oui-text-primary` (`#FFFFFF` / `#000000`) |
| 비선택 항목 (`Option N`) | **`13–14px` / `400 Regular`** | `--oui-text-secondary` (`#848487`, 외곽은 opacity `0.5` 페이드) |
| 항목 간 수평 간격 | `20px` ~ `24px` | `gap: 20px` |
| 좌우 끝 마스크 | 수평 알파 페이드 | `mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiCarouselNavigationProps {
    options: Array<{ id: string; label: string }>;
    value: string;
    onChange: (id: string) => void;
    snapAlign?: 'center' | 'start'; // 기본 'center'
    showArrowsOnDesktop?: boolean;
  }
  ```
- **상태:** `Selected` (항상 중앙으로 부드럽게 `scrollIntoView` 스냅) / `Unselected` / `Dragging` (`scroll-snap-type: x mandatory`) / `Hover` (PC: 비선택 opacity 상승).
- **반응형 대응:**
  - **Mobile:** 터치 가로 스와이프 + CSS `scroll-snap-align: center`.
  - **Tablet:** 동일 + 클릭 시 즉시 중앙 이동.
  - **PC:** 마우스 드래그 대신 **직접 클릭 + 휠 가로 스크롤 + 좌우 화살표 버튼(항목 초과 시)** 제공.
- **접근성:** `role="tablist" aria-orientation="horizontal"`, `ArrowLeft`/`ArrowRight`로 이전/다음 모드 즉시 전환.
- **주의사항:** 선택 항목이 바뀔 때 Bold 폰트 폭 변화로 옆 항목이 떨리지 않도록 고정 패딩이나 `transform: scale()` 활용 권장.

---

### 2.4 In-App Navigation
- **Figma 노드 / 배지:** `1495:10175` (ComponentSet `1495:9649`) · `Updated` `Alternative Styles` · **상태: Active (One UI 8.5 / 9)**
- **역할:** **모바일 전용** 하단 플로팅 블러 내비게이션 바. 3~5개 최상위 앱 섹션을 전환하며, **One UI 9부터 우측에 분리형 원형 FAB(`+`) 슬롯을 옵션으로 결합**할 수 있다.
- **해부학 (Anatomy):**
  ```text
  [With Labels + Detached FAB]
  ╭──────────────────────────────────────────╮   ╭─────╮
  │ ( [🖼] )   [📁]       [⚑]       [🔍]     │   │  +  │  h: 57px, gap: 12px
  │ (Images)   Album     Stories    Search   │   ╰─────╯
  ╰──────────────────────────────────────────╯
  [Icon Only (Alternative)]
  ╭──────────────────────────────────────────╮   ╭─────╮
  │ ( [🖼] )   [📁]       [⚑]       [🔍]     │   │  +  │  h: 63px (또는 56px)
  ╰──────────────────────────────────────────╯   ╰─────╯
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 (`1495:10175`) | 토큰 / 값 |
| :--- | :---: | :--- |
| 바 폭 (4~5탭) | `269px` (FAB 포함 시 `~340px`, 5탭 `~350px`) | `max-width: calc(100% - 32px)` |
| 바 높이 (라벨 포함 / 아이콘 전용) | **`57px`** / **`63px`** | 권장 통일 `56–60px`, `r: 9999px` |
| 분리형 FAB (옵션) | 바 높이와 동일 **`57 × 57px`** 원형 | `r: 50%`, 바와의 간격 `12px` |
| 표면 (Dark / Light) | Glass Blur (`#17171A` @60% / `#FCFCFF` @50%) | `.oui-glass` (`blur(24px)`) |
| 활성 탭 캡슐 | 바 내부 `4px` 인셋 필 | Dark `rgba(255,255,255,0.14)` / Light `rgba(0,0,0,0.07)` |
| 아이콘 / 라벨 | `20–22px` / `Micro (11px / 600 active, 400 inactive)` | 활성 `--oui-text-primary`, 비활성 `65%` |
| 하단 고정 위치 | `bottom: calc(16px + env(safe-area-inset-bottom))` | `z-index: var(--oui-z-floating)` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiInAppNavProps {
    items: Array<{ id: string; label: string; icon: React.ReactNode; activeIcon?: React.ReactNode; badge?: number | boolean }>; // 3~5개
    activeId: string;
    onChange: (id: string) => void;
    showLabels?: boolean;          // true: 아이콘+라벨, false: 아이콘 전용
    styleVariant?: 'glass' | 'solid'; // Alternative Styles
    fab?: { icon: React.ReactNode; label: string; onClick: () => void }; // One UI 9 분리형 FAB
    hideOnScrollDown?: boolean;
  }
  ```
- **상태:** `Active` (채워진 아이콘 + 내부 pill 하이라이트) / `Inactive` (아웃라인 또는 65% opacity) / `Pressed` (`scale(0.94)`) / `ScrollHidden` (`translateY(120%)`).
- **반응형 대응:**
  - **Mobile (`<768px`):** 기본 표시. 본문 하단에 `padding-bottom: 96px` 확보하여 마지막 카드가 가려지지 않게 처리.
  - **Tablet (`768–1279px`):** **숨기고 `Navigation Rails (88px)`로 자동 전환**.
  - **PC (`≥1280px`):** **숨기고 확장형 `Navigation Rails (260–320px)`로 자동 전환**.
- **접근성:** `<nav aria-label="Primary navigation">`, 활성 항목 `aria-current="page"`. 아이콘 전용 모드에서는 `aria-label` 필수.
- **주의사항:** 탭은 **최소 2개, 최대 5개** (FAB 포함 시 바 내부는 **최대 4개** 권장). PC 화면에 하단 플로팅 탭바를 그대로 노출하지 않는다.

---

### 2.5 Navigation Rails
- **Figma 노드 / 배지:** `1589:4496` (`Containers Info` 우측) · `Updated` `Beta` · **상태: Active (One UI 9 Transparent 추가)**
- **역할:** **태블릿·PC 등 대화면 전용** 좌측 수직 내비게이션. 모바일 `In-App Navigation`을 대체한다.
- **해부학 (Anatomy):**
  ```text
  [Collapsed: 88px]     [Expanded: 260–320px (Figma max 361px)]
  ┌───────┐             ┌───────────────────────────┐
  │   ≡•  │             │  ≡                     ⚙• │  Header (+ orange dot badge)
  │ ┌───┐ │             │ ┌───────────────────────┐ │
  │ │ ⌂ │ │ 54×49px     │ │ ⌂   Home              │ │  Active item (h: 49px, r: 14px)
  │ └───┘ │             │ └───────────────────────┘ │
  │   ↓   │             │   ↓   Downloads           │
  │ ┄┄┄┄┄ │             │ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄ │  Dotted group divider
  │   ↓   │             │   ↓   Archive             │
  └───────┘             └───────────────────────────┘
  ```
- **디자인 스펙:**

| 속성 | Collapsed (접힘) | Expanded (펼침) | 토큰 / 비고 |
| :--- | :---: | :---: | :--- |
| 폭 (Figma 실측) | **`88px`** | **`361px`** *(웹 PC 권장 `260–320px`)* | `--oui-rail-collapsed` / `--oui-rail-expanded` |
| Solid 배경 (Dark / Light) | `#17171A` / `#F1F1F3` | `#17171A` / `#F1F1F3` | `--oui-container` / `--oui-bg` |
| Transparent 배경 | Glass Blur (`.oui-glass`) | Glass Blur (`.oui-glass`) | 사진·그라데이션 배경 전용 |
| 외곽 곡률 | `28px` (플로팅 카드형) 또는 `0` | `28px` (우측 또는 4면) | `--oui-radius-panel` |
| 활성 항목 크기 | **`54 × 49px`** (`r: 14px`) | **`100% × 49px`** (`r: 14px`, 좌우 인셋 `12px`) | Dark `#2E2E30` / Light `#E5E5E7` (Transparent: `rgba(0,0,0,0.18)`) |
| 그룹 구분선 | 점선(`dotted`) | 점선(`1.5px dotted`) | `--oui-divider-strong` |
| 알림 점 배지 | `6 × 6px` 원형 (아이콘 우상단) | 동일 | `#FF6B2C` / `--oui-accent-red` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiNavRailGroup {
    id: string;
    items: Array<{ id: string; label: string; icon: React.ReactNode; count?: number; hasDot?: boolean }>;
  }
  export interface OuiNavigationRailProps {
    groups: OuiNavRailGroup[];     // 그룹 사이 dotted divider 자동 삽입
    activeId: string;
    onChange: (id: string) => void;
    expanded: boolean;
    onToggleExpand: () => void;
    variant: 'solid' | 'transparent';
    settingsAction?: { onClick: () => void; hasDot?: boolean };
  }
  ```
- **확장 동작 규칙 (Figma 원문 그대로 구현):**
  - `variant="solid"`: 확장 시 **항상 콘텐츠를 옆으로 민다(Push)**.
  - `variant="transparent"`:
    - **가로 모드(Landscape / PC):** **Push** (콘텐츠 밀기)
    - **세로 모드(Portrait / Tablet 세로):** 콘텐츠 위를 덮는 **플로팅 Overlay + Background Blur**
- **반응형 대응:**
  - **Mobile (`<768px`):** 미사용 (`In-App Navigation` 또는 임시 Drawer로 대체).
  - **Tablet (`768–1279px`):** 기본 **접힘(`88px`)**, `≡` 클릭 시 확장.
  - **PC (`≥1280px`):** 기본 **펼침(`260–320px`)**, 접기 토글로 `88px` 전환 가능(접힘 시 hover tooltip 필수).
- **접근성:** `<nav aria-label="Main navigation">`, 토글 버튼 `aria-expanded={expanded}`, 세로 오버레이 확장 시 `ESC` 닫기 + 백드롭 클릭 닫기.
- **주의사항:** `Beta` 배지 컴포넌트이므로 폭 전환 시 내부 텍스트 줄바꿈 깜빡임(`white-space: nowrap; overflow: hidden`)에 주의.

---

### 2.6 Slide navigation *(Legacy)*
- **Figma 노드 / 배지:** `App Components (x:1080, y:1070)` · **`Legacy`** · **상태: Deprecated (신규 UI 사용 금지)**
- **역할:** 구버전 One UI에서 2개 상태/방향(`Receive | Send`)을 전환하던 2분할 세그먼트 토글 바. *(참고: 원본 Figma 시안에 `"Recieve"` 오타가 있으나 구현 시 `"Receive"`로 수정.)*
- **Figma 실측 4종 변형 (마이그레이션 참조용):**
  1. **Dark Rounded Rect:** `345 × 53px` (`r: ~12–16px`), 활성 `#2E2E30` (`#387AFF` 텍스트) / 비활성 `#5F5F61` (`#FFFFFF`)
  2. **Light Rounded Rect:** `345 × 53px`, 활성 `#EAEAEA` (`#387AFF` 텍스트) / 비활성 `#FCFCFF` (`#000000`)
  3. **Dark Full Pill:** `353 × 61px` (`r: 9999px`), 활성 `#387AFF` (`#FFFFFF`) / 비활성 `#17171A` (`#FFFFFF`)
  4. **Light Full Pill:** `353 × 61px` (`r: 9999px`), 활성 `#387AFF` (`#FFFFFF`) / 비활성 `#FCFCFF` (`#000000`)
- **Props (레거시 유지보수 시에만):**
  ```ts
  /** @deprecated 신규 UI에서는 TopNavigation, CarouselNavigation 또는 ActionBar 사용 */
  export interface OuiSlideNavLegacyProps {
    options: [ { id: string; label: string; icon?: React.ReactNode }, { id: string; label: string; icon?: React.ReactNode } ];
    value: string;
    onChange: (id: string) => void;
    shape?: 'rect' | 'pill';
  }
  ```
- **권장 대체 컴포넌트:** 뷰 전환 → **`Top Navigation`** / **`In-App Navigation`**, 확인·취소 액션 → **`Action Bar`**.

---

## 3. 버튼 & 액션 바 (Buttons & Action Bars)

> 기본 Pill 버튼(`Buttons`)과 원형 FAB(`Floating Button`)의 상세 스펙은 [`one-ui-design-system.md` 섹션 4](./one-ui-design-system.md)를 참조하세요.

### 3.1 Action Bar
- **Figma 노드 / 배지:** `App Components (x:3871, y:2045)` · **`New`** · **상태: Active (One UI 8.5)**
- **역할:** 설정 편집, 글 작성, 선택 확정 시 **취소(`Cancel`)와 저장(`Save`)** 2개 핵심 액션을 하나로 묶는 플로팅 Pill 액션 바.
- **해부학 (Anatomy):**
  ```text
  ╭────────────────┬────────────────╮
  │     Cancel     │      Save      │  191 × 49px (min-w: 192px, hug)
  ╰────────────────┴────────────────╯
                    1px × 16px divider
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 크기 | **`191 × 49px`** (라벨 길이에 따라 `hug`) | `min-width: 192px; height: 49px` (PC `42–44px`) |
| 곡률 | Full Pill | `--oui-radius-pill` (`9999px`) |
| 배경 (Dark / Light) | **`#2E2E30`** / **`#FCFCFF`** | `--oui-foreground` |
| 그림자 (Light 필수) | 하단 소프트 섀도우 (`#D8D8DA` 확산 실측) | `--oui-shadow-float` |
| 중앙 수직 구분선 | **`1px × 16px`** (Dark **`#5F5F61`** / Light `rgba(0,0,0,0.12)`) | `--oui-divider-strong` |
| 텍스트 스타일 | `15–16px / 600 SemiBold`, 중앙 정렬 | `--oui-text-primary` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiActionBarProps {
    cancelLabel?: string;          // 기본 '취소' / 'Cancel'
    confirmLabel?: string;         // 기본 '저장' / 'Save'
    onCancel: () => void;
    onConfirm: () => void;
    confirmDisabled?: boolean;
    confirmLoading?: boolean;
    destructive?: boolean;         // 삭제 확인 시 confirm 텍스트 --oui-accent-red
  }
  ```
- **상태:** 각 절반 독립 `Hover` (`--oui-state-hover`, 내부 pill clip) / `Pressed` (`--oui-state-active`) / `ConfirmDisabled` (`opacity: 0.38`) / `Loading` (스피너 대체).
- **반응형 대응:**
  - **Mobile:** 화면 하단 중앙 플로팅 고정(`bottom: calc(20px + env(safe-area-inset-bottom))`).
  - **Tablet:** 하단 중앙 또는 편집 헤더 우측.
  - **PC:** 폼 하단 우측 정렬 또는 상단 헤더 우측 배치(높이 `42–44px`), 긴 설정 페이지에서는 하단 중앙 sticky 허용.
- **접근성:** `<div role="group" aria-label="Form actions">`, 내부 2개 `<button type="button">` / `<button type="submit">`.
- **주의사항:** **최대 2개 액션**만 허용. 3개 이상이면 `Floating Toolbar`나 버튼 그룹 사용.

---

### 3.2 Floating Toolbar
- **Figma 노드 / 배지:** `App Components (x:612, y:2045)` · 기본 · **상태: Active**
- **역할:** 갤러리·파일·노트 등 **다중 선택 모드나 콘텐츠 상세 뷰** 하단에 떠서 `추가 · 복사 · 공유 · 삭제 · 더보기` 같은 다수 컨텍스트 액션을 제공하는 글래스 툴바.
- **해부학 (Anatomy):**
  ```text
  ╭─────────────────────────────────────────────────╮
  │   +        ⧉        ≺        🗑        ⋮       │  h: 53px, w: ~273px (5개 기준)
  │ Add to    Copy    Share    Delete    More       │  Micro (11px)
  ╰─────────────────────────────────────────────────╯
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 크기 (5개 항목) | **`273 × 53px`** (`hug`, max `calc(100% - 32px)`) | `min-height: 53px`, `padding: 0 12px`, `r: 9999px` |
| 표면 (Dark / Light) | Glass Blur (`#17171A` @60% / `#FCFCFF` @50%) | `.oui-glass` (`blur(24px)`) |
| 항목 폭 | 균등 `min-width: 48–52px` | `gap: 2–4px` |
| 아이콘 / 라벨 | `18–20px` / `10–11px (500 Medium)` | `--oui-text-primary`, 아이콘-라벨 `gap: 3px` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiToolbarAction {
    id: string;
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    destructive?: boolean;
    disabled?: boolean;
  }
  export interface OuiFloatingToolbarProps {
    actions: OuiToolbarAction[];   // 권장 3~5개 (초과 시 마지막에 More 메뉴)
    visible: boolean;
    position?: 'bottom' | 'selection'; // PC 선택 영역 근처 팝업 옵션
  }
  ```
- **상태:** `Hidden` / `Visible` (`translateY(16px) → 0` + opacity fade `220ms`) / 항목별 `Hover`·`Pressed`·`Disabled`.
- **반응형 대응:**
  - **Mobile:** 하단 중앙 플로팅(`bottom: 20px`), `In-App Navigation`이 있을 때는 선택 모드 진입 시 **교체(swap)**하여 이중 바 겹침 방지.
  - **Tablet / PC:** 하단 중앙 플로팅 유지(항목 `padding` 확대, `min-height: 52px`, 라벨 `11–12px`) 또는 테이블 상단 컨텍스트 액션 바로 통합.
- **접근성:** `role="toolbar" aria-label="Selection actions"`, 좌/우 화살표 로빙 `tabindex` 지원.
- **주의사항:** 5개 초과 액션은 반드시 마지막 `More (⋮)` 버튼으로 묶어 `Drop Down Menu`를 띄운다.

---

### 3.3 Button Grid
- **Figma 노드 / 배지:** `App Components (x:2494, y:1631)` · **`New`** · **상태: Active**
- **역할:** 둥근 카드 내부에 **동일 크기의 원형 아이콘 버튼 + 짧은 라벨**을 격자 배치하는 빠른 실행(Quick Actions) / 공유 / 도구 선택 컴포넌트.
- **해부학 (Anatomy):**
  ```text
  ┌──────────────────────────────────────┐  392 × 245px (r: 30px)
  │    ( + )       ( + )       ( + )     │  Circle: 61 × 61px
  │    Text        Text        Text      │  Caption: 12px
  │                                      │
  │    ( + )       ( + )       ( + )     │  3 cols × 2 rows (기본)
  │    Text        Text        Text      │
  └──────────────────────────────────────┘
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 카드 크기 (3×2 기준) | **`392 × 245px`** (`Light 392×246px`) | `width: 100%`, `r: 30px` (`--oui-radius-card`) |
| 카드 배경 (Dark / Light) | **`#17171A`** / **`#FCFCFF`** | `--oui-container` |
| 원형 버튼 지름 | **`61 × 61px`** | `border-radius: 50%` (PC `48–52px`) |
| 원형 배경 (Dark / Light) | **`#2E2E30`** / **`#E8E8EA`** | `--oui-foreground` (Dark) / `--oui-component` (Light) |
| 아이콘 (`+`) | `24 × 24px` (스트로크 `1.5–1.75px`) | `--oui-text-primary` |
| 원형 간 수평 간격 | `~54px` (`grid-template-columns: repeat(3, 1fr)`) | 행 간격 `20–24px`, 패딩 `24px 20px` |
| 라벨 | `Caption (12px / 400–500)`, 중앙 정렬 | `--oui-text-primary`, 원 아래 `gap: 8px` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiButtonGridProps {
    items: Array<{ id: string; icon: React.ReactNode; label: string; active?: boolean; disabled?: boolean; onClick: () => void }>;
    columns?: { mobile?: 3 | 4; tablet?: 4 | 5; desktop?: 4 | 6 };
    surface?: 'solid' | 'transparent';
  }
  ```
- **상태:** `Default` / `Active(Toggle)` (원형 `#387AFF` + 흰색 아이콘) / `Hover` / `Pressed` (`scale(0.94)` on circle) / `Disabled`.
- **반응형 대응:**
  - **Mobile:** **3열** (`circle: 56–61px`).
  - **Tablet:** **4~5열** (`circle: 56px`).
  - **PC:** **4~6열** (`circle: 48–52px`, 카드 `max-width: 680px`).
- **접근성:** 각 타일 전체(원형+라벨)를 단일 `<button>`으로 감싸 클릭 영역을 극대화. 토글형이면 `aria-pressed` 추가.
- **주의사항:** 라벨은 **1줄(최대 2줄 clamp)**로 유지해 행 높이가 어긋나지 않게 한다.

---

### 3.4 Simple Lower Bar *(Legacy)*
- **Figma 노드 / 배지:** `1549:8371` (`Simple Lower Bar`) · **`Legacy`** · **상태: Deprecated (신규 UI 사용 금지)**
- **역할:** 구버전 하단 입력/추천 액션 바(Pill 텍스트 입력 + 우측 독립 원형 `+` 버튼).
- **Figma 실측 (마이그레이션 참조용):**
  - Pill 입력 필드: **`320 × 47px`** (`r: 9999px`), Dark `#17171A` (또는 `#2E2E30`) / Light `#FCFCFF`, 플레이스홀더 `"Suggested Action"` (`#848487`)
  - 우측 원형 `+` 버튼: **`57 × 59px`** (`~58×58px` 원형), Dark `#2E2E30` / Light `#FCFCFF`
- **권장 대체 컴포넌트:** 검색 → **`Search Bars` / `Collapsed Search`**, 메시지·빠른 생성 → **`In-App Navigation` + 분리형 FAB** 또는 최신 입력 컴포저.

---

### 3.5 Outlined Button *(Legacy)*
- **Figma 노드 / 배지:** `App Components (x:2973, y:1070)` · **`Legacy`** · **상태: Deprecated (신규 UI 사용 금지)**
- **역할:** 구버전 상태 표시/연결 보조용 녹색 아웃라인 Pill 버튼 및 소형 원형 아이콘 버튼.
- **Figma 실측 (마이그레이션 참조용):**
  - Pill 버튼 (`+ Connected`): **`129 × 35px`** (`r: 9999px`), 투명/`#17171A` 배경, **`1.5px solid #1AB766`** 테두리, `#1AB766` 아이콘·텍스트
  - 원형 아이콘 버튼 (`+`): **`35 × 35px`** (`r: 50%`), 동일 `#1AB766` 스트로크
- **권장 대체 컴포넌트:** **`Standard Pill Button` (`tonal` / `surface`)** 또는 **`Compact Header Pill Button` (`h: 38px`)**. 상태 배지는 비인터랙티브 Status Pill(`--oui-status-live: #10CE6E`)로 분리.

---

## 4. 입력 & 선택 컨트롤 (Inputs & Selection)

### 4.1 Search Bars
- **Figma 노드 / 배지:** `App Components (x:3399, y:1381)` · 기본 · **상태: Active**
- **역할:** 전체 폭 표준 검색 입력 바. 기본 **Dark / Light** 2종과 **Galaxy AI 그라데이션 틴트** 2종(총 4종)을 제공한다.
- **해부학 (Anatomy):**
  ```text
  ╭──────────────────────────────────────────────╮
  │  What are you looking for?               🎤  │  Standard: 58px | Galaxy AI: 65px
  ╰──────────────────────────────────────────────╯
  ```
- **디자인 스펙:**

| 변형 | Figma 실측 크기 | 배경 / 틴트 | 플레이스홀더 / 아이콘 |
| :--- | :---: | :--- | :--- |
| **Standard Dark** | `~381 × 58px` | `#17171A` (`--oui-container`) | `#FFFFFF` / `#848487`, 마이크 `#FFFFFF` |
| **Standard Light** | `~381 × 58–59px` | `#FCFCFF` (`--oui-container`) | `#000000` / `#848487`, 마이크 `#000000` |
| **Galaxy AI Dark** | `~381 × 65px` | 좌→우 저채도 AI 그라데이션 (`#1E3250 → #384451 → #2D2D30`) | `#66A1F3 → #22C9A6` 그라데이션 텍스트 + 틸/블루 마이크 |
| **Galaxy AI Light** | `~381 × 65px` | 좌→우 AI 글로우 틴트 (`#384E71`~`#66A1F3` 35% → `#7C99AD` → `#E2E4E8`) | 블루-틸 그라데이션 텍스트 + 틸/다크 마이크 |

- **공통:** `border-radius: 9999px`, 좌우 패딩 `20–24px`, 텍스트 `15–16px / 400`, 우측 음성(마이크) 또는 지우기(`✕`) 아이콘 `20px`.
- **Props & Variants (TS):**
  ```ts
  export interface OuiSearchBarProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit?: (value: string) => void;
    placeholder?: string;          // 기본 'What are you looking for?' / '검색어를 입력하세요'
    variant?: 'default' | 'galaxy-ai';
    leadingIcon?: React.ReactNode; // 선택적 돋보기/AI 스파클
    onVoiceClick?: () => void;
    clearable?: boolean;
  }
  ```
- **상태:** `Idle` / `Hover` / `Focused` (`2px solid --oui-primary`, Galaxy AI 변형은 AI 그라데이션 링) / `Typing` (`✕` 지우기 버튼 표시) / `Listening` (마이크 펄스) / `Disabled`.
- **반응형 대응:**
  - **Mobile:** `width: 100%`, 높이 `52–58px` (AI `60–65px`).
  - **Tablet:** `max-width: 560px`, 높이 `48–52px`.
  - **PC:** 헤더 인라인 `width: 320–480px`, 높이 `42–46px` (메인 검색 히어로에서는 `max-width: 680px`, `56px` + `⌘K / Ctrl+K` 단축키 힌트 칩 표시 권장).
- **접근성:** `<search>` 랜드마크 + `<input type="search" aria-label="...">`, 지우기·음성 버튼 각각 `aria-label` 제공.
- **주의사항:** **Galaxy AI Light** 변형에서 파스텔 그라데이션 위 시안 텍스트는 대비가 낮아지므로 실제 입력된 사용자 텍스트는 반드시 고대비 `--oui-text-primary`(`#000` / `#FFF`)로 표시할 것.

---

### 4.2 Collapsed Search
- **Figma 노드 / 배지:** `1589:7648` (`Collapsed Search`) · 기본 · **상태: Active (One UI 8.5 신규 도입)**
- **역할:** 상단/하단 공간이 제한된 화면에서 짧게 접어 두는 **컴팩트 트리거 검색 바**. 탭하면 전체 `Search Bars` + 검색 오버레이로 확장된다.
- **해부학 (Anatomy):**
  ```text
  ╭───────────────────────────────╮
  │  🔍  Search               🎤  │  274 × 58px (Mobile 1:1)
  ╰───────────────────────────────╯
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 (`1589:7648`) | 토큰 / 값 |
| :--- | :---: | :--- |
| 크기 | **`274 × 58px`** | `border-radius: 9999px` |
| 배경 (Dark / Light) | **`#17171A`** / **`#FCFCFF`** | `--oui-container` |
| 좌측 돋보기 + 텍스트 | `🔍` (`#848487`, `18px`) + `"Search"` (`#848487`, `16px`) | `gap: 10px` |
| 우측 마이크 아이콘 | `18–20px` (Dark `#FFFFFF` / Light `#000000`) | 독립 클릭 가능 |

- **Props & Variants (TS):**
  ```ts
  export interface OuiCollapsedSearchProps {
    placeholder?: string;          // 기본 'Search' / '검색'
    onExpand: () => void;          // 전체 검색 뷰/인풋으로 확장
    onVoiceClick?: () => void;
    shortcutHint?: string;         // PC 전용 예: '⌘K'
  }
  ```
- **상태:** `Collapsed` → 탭/클릭 시 `width` 확장 + `Search Bars`로 Shared-element 트랜지션(`220ms`).
- **반응형 대응:**
  - **Mobile:** `width: 240–274px` (또는 인접 아이콘 버튼과 나란히 `flex: 1`), 높이 `48–58px`.
  - **Tablet / PC:** 상단 바 우측 `width: 220–280px`, 높이 `40–42px`, 우측에 `⌘K` 단축키 힌트 표시 가능.
- **접근성:** 중첩 버튼 방지를 위해 컨테이너 내부에 좌측 검색 열기 `<button aria-haspopup="dialog">`와 우측 음성 `<button aria-label="Voice search">`를 분리.

---

### 4.3 Large Chips
- **Figma 노드 / 배지:** `App Components (x:2494, y:1276)` · `Updated` · **상태: Active**
- **역할:** 리마인더·할 일·파일 카테고리(`오늘`, `예정됨`, `전체`, `중요`)처럼 **아이콘 + 라벨 + 실시간 항목 개수**를 한눈에 보여 주는 대형 필터/대시보드 칩 타일.
- **해부학 (Anatomy):**
  ```text
  ┌───────────────────┐  146 × 78px, r: 18px
  │ ☷                 │  Top-left icon (16–20px)
  │                   │
  │ Scheduled       1 │  Bottom-left label (12px) + Bottom-right count (13px Bold)
  └───────────────────┘
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 크기 | **`146 × 78px`** (3열 그리드 기준 `1fr`) | `min-height: 76–78px` |
| 곡률 | **`18px`** (`cornerSmoothing: 0.62`) | `--oui-radius-chip` |
| 배경 (Dark / Light) | **`#17171A`** / **`#FCFCFF`** | `--oui-container` |
| 내부 패딩 | `12px 14px` | `display: flex; flex-direction: column; justify-content: space-between` |
| 아이콘 / 라벨 / 카운트 | `18px` / `12px (500)` / `13–14px (700 tabular-nums)` | `--oui-text-primary` |
| 그리드 간격 | `10px` ~ `12px` | `gap: 10px` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiLargeChipProps {
    icon: React.ReactNode;
    label: string;
    count?: number | string;
    selected?: boolean;
    accentColor?: string;          // 아이콘 전용 강조색 (optional)
    onClick: () => void;
  }
  ```
- **상태:** `Default` / `Selected` (`background: var(--oui-primary); color: #fff` 또는 tinted `rgba(56,122,255,0.16)` + `#387AFF` 링) / `Hover` / `Pressed` (`scale(0.97)`).
- **반응형 대응:**
  - **Mobile:** `2~3열` (`min-width: 112px`, `3열` 기준 `412px`에서 `~120px` 폭).
  - **Tablet:** `3~4열`.
  - **PC:** `4~6열` (`height: 76–84px`, 숫자 `16px Bold`로 KPI 스캔성 강화 가능).
- **접근성:** 필터 용도는 `<button aria-pressed={selected}>`, 카테고리 이동은 `<a href>`. 라벨+카운트가 함께 읽히도록 구성(예: `"Scheduled, 1 item"`).

---

### 4.4 Switches
- **Figma 노드 / 배지:** `App Components (x:1968, y:1070)` · `Alternative Styles` · **상태: Active**
- **역할:** 즉시 적용되는 **이진(ON/OFF) 설정** 토글 컨트롤 (`Card` 우측 또는 독립 행).
- **해부학 (Anatomy):**
  ```text
  Switch on:   ╭──────◯╮   40 × 22px, track #387AFF, thumb 16×16px #FFFFFF
  Switch off:  ╭◯──────╮   40 × 22px, track #9A999E, thumb 16×16px #FFFFFF
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 | 토큰 / 값 |
| :--- | :---: | :--- |
| 트랙 크기 | **`40 × 22px`** | `border-radius: 9999px` |
| 썸(Thumb) 크기 | **`16 × 16px`** 원형 (인셋 `3px`) | `#FFFFFF`, 이동 거리 `translateX(18px)` |
| ON 트랙 색 | **`#387AFF`** | `--oui-primary` |
| OFF 트랙 색 | **`#9A999E`** *(Light/Dark 공용 중립 그레이)* | `--oui-switch-off` (대안 Dark `--oui-component: #5F5F61`) |
| 전환 모션 | `180ms cubic-bezier(0.22, 1, 0.36, 1)` | `transform` + `background-color` |

- **Props & Variants (TS):**
  ```ts
  export interface OuiSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    disabled?: boolean;
    id?: string;
  }
  ```
- **상태:** `Off` / `On` / `Pressed` (썸 가로 미세 탄성 `width: 19px`) / `Hover` (PC: 트랙 미세 명도 변화) / `Focus-visible` (`2px solid --oui-focus-ring; offset: 2px`) / `Disabled` (`opacity: 0.38`).
- **반응형 대응:** 시각 크기는 전 기기 **`40 × 22px` 유지** (PC에서도 균형 잡힌 크기). **Mobile/Tablet**에서는 투명 `::after`로 **최소 `48 × 44px` 터치 히트 영역** 확보.
- **접근성:** `<button role="switch" aria-checked={checked} aria-labelledby={...}>`, `Space` / `Enter` 토글.
- **주의사항:** "저장" 버튼을 눌러야 반영되는 다중 선택 폼 항목에는 Switch 대신 **Checkbox(`Shapes`)**를 사용.

---

### 4.5 Sliders
- **Figma 노드 / 배지:** `App Components (x:1553, y:1070)` · 기본 · **상태: Active**
- **역할:** 음량·밝기·확대율·단계 설정 등 **연속(Continuous) 또는 이산(Discrete) 범위 값**을 조절하는 One UI 특유의 **두꺼운 Pill 트랙 슬라이더**.
- **해부학 (Anatomy):**
  ```text
  [Continuous (연속형)]
  🔊  ████████████(●)░░░░░░░░░░░   Track h: 18px, Active #387AFF, Inactive #848487, Thumb 24px

  [Discrete (단계형 — 5-step)]
  🔊  ░░•░░░░•░░░░(●)░░░░•░░░░•░   Track h: 18px (#5F5F61), Tick dots (#848487), Thumb 24px
  ```
- **디자인 스펙:**

| 속성 | Continuous (연속형) | Discrete (단계형) |
| :--- | :---: | :---: |
| 트랙 폭 × 높이 (실측) | **`305 × 18px`** (`r: 9999px`) | **`305 × 18px`** (`r: 9999px`) |
| 활성 / 비활성 트랙 색 | **`#387AFF`** / **`#848487`** | 중립 **`#5F5F61`** (Light `#E8E8EA`) |
| 단계 틱(Tick) 도트 | 없음 | `6 × 6px` 원형, `#848487` 균등 배치 |
| 썸(Thumb) 지름 & 스타일 | **`24 × 24px`** 원형, 내부 `#000000` + **`2px solid #387AFF`** 링 *(Light: 내부 `#FCFCFF`)* | 동일 (내부 `#17171A` / `#FCFCFF` + `#387AFF` 링) |
| 좌측 아이콘 (옵션) | `20 × 20px` (`#387AFF`), 트랙 간격 `16px` | 동일 |

- **Props & Variants (TS):**
  ```ts
  export interface OuiSliderProps {
    value: number;
    min?: number;
    max?: number;
    step?: number;
    variant?: 'continuous' | 'discrete';
    showTicks?: boolean;           // discrete일 때 기본 true
    leadingIcon?: React.ReactNode;
    trailingValue?: boolean;       // PC/정밀 조작 시 수치 표시 옵션
    label: string;                 // aria-label
    disabled?: boolean;
    onChange: (value: number) => void;
  }
  ```
- **상태:** `Default` / `Hover` (썸 `scale(1.08)`) / `Dragging` (썸 `scale(1.14)` + 값 툴팁 옵션) / `Focus-visible` / `Disabled` (`opacity: 0.38`).
- **반응형 대응:**
  - **Mobile:** `height: 18px` 두꺼운 트랙 유지 + 수직 터치 영역 `44px` 확보 (`touch-action: pan-y`).
  - **Tablet:** 동일 (`width: 100%`).
  - **PC:** 트랙 높이 `12–16px`로 소폭 슬림화 가능, `cursor: grab / grabbing`, hover/drag 시 현재 값 툴팁 표시 권장.
- **접근성:** 네이티브 `<input type="range">` 기반 구현 권장 (`aria-label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`). `Arrow` 키 미세 조정 + `PageUp`/`PageDown` 큰 폭 조정.

---

### 4.6 Shapes
- **Figma 노드 / 배지:** `App Components (x:2383, y:1070)` (ComponentSet `1549:8496` `Shape`) · 기본 · **상태: Active**
- **역할:** `Card`, `Button`, `List`, `Enlarged Header` 등의 **Leading / Trailing 슬롯에 교체 삽입(instance swap)**되는 8종의 원자적 UI 프리미티브 모음.
- **8종 전체 정의 (좌→우 Figma 실측):**

| # | 슬롯 명칭 (`type`) | Figma 실측 크기 | 색상 / 스타일 | 주요 사용처 |
| :-: | :--- | :---: | :--- | :--- |
| 1 | `icon-placeholder` (4-dot grid) | **`17 × 17px`** | `currentColor` (`#FFF` / `#000`) | 버튼·카드·메뉴 기본 아이콘 슬롯 |
| 2 | `avatar-dot` (원형 미디어) | **`25 × 25px`** | `#F3F3F3` (체커보드 이미지 슬롯) | 프로필 썸네일·상태·색상 스와치 |
| 3 | `chevron` (우측 화살표 `>`) | **`10 × 19px`** | `--oui-text-secondary` (`#848487`) | 서브페이지 이동 카드 Trailing |
| 4 | `checkbox` (원형 체크) | **`25 × 25px`** | 선택: `#387AFF` + 흰 체크 / 미선택: `1.5px solid #848487` | 다중 선택 리스트 (One UI는 **원형 체크박스** 표준!) |
| 5 | `radio` (원형 라디오) | **`25 × 25px`** | 선택: `#387AFF` 링 + 내부 도트(`11px`) / 미선택: `#848487` 링 | 단일 선택 카드 그룹 (`Light / Dark` 등) |
| 6 | `counter` (숫자 텍스트) | **`21 × 14px`** | `14px / 600 tabular-nums` | 항목 개수(`24`), 배지 카운트 |
| 7 | `emoji` (이모지 슬롯) | **`24 × 23px`** | One UI Emoji (또는 시스템 이모지) | 카테고리·반응·커스텀 라벨 |
| 8 | `squircle-icon` (앱 아이콘 마스크) | **`71 × 71px`** | `#D9D9D9`, 연속 곡률(`cornerSmoothing: 0.62`, `~34%` 비율) | 앱 아이콘, `Enlarged Header` 썸네일 |

- **Props (TS):**
  ```ts
  export type OuiShapeVariant =
    | 'icon' | 'avatar' | 'chevron' | 'checkbox' | 'radio' | 'counter' | 'emoji' | 'squircle';
  ```
- **주의사항:** One UI의 `checkbox`는 Material/Bootstrap의 네모가 아니라 **원형(`border-radius: 50%`)**이다. `radio`와 혼동되지 않도록 선택 시 `checkbox`는 **채워진 원 + 체크마크(✓)**, `radio`는 **외곽 링 + 중앙 점(◉)**을 반드시 구분한다.

---

## 5. 오버레이, 메뉴 & 피드백 (Overlays, Menus & Feedback)

### 5.1 Dialog
- **Figma 노드 / 배지:** `632:1999` (`Dialog`) · `Alternative Styles` · **상태: Active**
- **역할:** 중요한 확인, 경고, 간단한 입력을 위해 배경 조작을 차단하는 **모달 글래스 다이얼로그**.
- **해부학 (Anatomy):**
  ```text
  ╭──────────────────────────────────────────╮  371 × 165px (min), r: 28px
  │ This is a title                          │  Subtitle (20px / 700 Bold)
  │                                          │
  │ Add whatever you like in here, and it'll │  Body (14px / 400 Regular)
  │ work nicely across all dialog components.│
  │                                          │
  │       Cancel        │        Apply       │  1fr | 1px×15px | 1fr (Bold 16–18px)
  ╰──────────────────────────────────────────╯
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 (`632:1999`) | 토큰 / 값 |
| :--- | :---: | :--- |
| 폭 (Mobile) | **`371px`** (`calc(100% - 32px)`) | `width: min(400px, calc(100vw - 32px))` |
| 코너 반경 | **`28px`** | `--oui-radius-panel` |
| 표면 (Alternative: Solid) | Glass Blur (Dark `#17171A`@60% / Light `#FCFCFF`@50%) | `.oui-glass` (Solid: `--oui-container`) |
| 딤(Scrim) 백드롭 | `rgba(0, 0, 0, 0.42)` (Dark `0.55`) | `z-index: var(--oui-z-dialog)` |
| 내부 패딩 | `24px 24px 16px` | 타이틀→본문 `10px`, 본문→버튼 `22px` |
| 액션 버튼 행 | 2분할 균등 `h: 44–48px`, 중앙 **`1px × 15px`** 구분선 | `16–18px / 700 Bold` (캡 높이 `15px` 실측) |

- **Props & Variants (TS):**
  ```ts
  export interface OuiDialogProps {
    open: boolean;
    title: string;
    description?: string;
    children?: React.ReactNode;    // 커스텀 폼/라디오 리스트 슬롯
    actions: Array<{ label: string; onClick: () => void; tone?: 'default' | 'primary' | 'destructive'; disabled?: boolean }>;
    surface?: 'glass' | 'solid';
    dismissible?: boolean;         // ESC & backdrop 클릭 닫기
    onClose: () => void;
  }
  ```
- **반응형 대응:**
  - **Mobile:** One UI 인체공학 원칙상 **화면 하단 정렬**(`align-items: flex-end; padding-bottom: calc(16px + env(safe-area-inset-bottom))`).
  - **Tablet / PC:** **화면 정중앙 정렬**(`align-items: center`), `max-width: 440px`.
- **접근성:** `role="dialog"` (경고/삭제는 `role="alertdialog"`), `aria-modal="true"`, `aria-labelledby`, `aria-describedby`. 열림 시 **포커스 트랩**, 닫힘 시 트리거 버튼으로 포커스 복귀, `ESC` 닫기.
- **주의사항:** 버튼이 **3개 이상**이거나 라벨이 길어 줄바꿈될 때는 수직 스택으로 전환. 파괴적 액션(`삭제`)은 우측 버튼 텍스트를 `--oui-accent-red`로 표시.

---

### 5.2 Drop Down Menu
- **Figma 노드 / 배지:** `1497:11901` (`Drop Down Menu`) · `Updated` · **상태: Active (One UI 8.5)**
- **역할:** `Top App Bar`의 더보기(`⋮`), 필터, 컨텍스트 버튼에서 열리는 **그룹형 글래스 팝오버 메뉴**. 하단에 **빠른 아이콘 액션 행(최대 5개)**을 결합할 수 있다.
- **해부학 (Anatomy):**
  ```text
  ╭──────────────────────────╮  221 × 389px (r: 28px), Glass Blur
  │  ☷  Example Text         │  Row h: ~48px
  │  ☷  Example Text         │
  │  ☷  Example Text         │
  │  ······················  │  Dotted horizontal divider!
  │  ☷  Example Text         │
  │  ☷  Example Text         │
  │  ······················  │  Dotted horizontal divider!
  │  ☷   ☷   ☷   ☷   ☷       │  Quick icon row (optional, 5 icons)
  ╰──────────────────────────╯
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 (`1497:11901`) | 토큰 / 값 |
| :--- | :---: | :--- |
| 패널 크기 | **`221 × 389px`** (폭 `196–260px` 유동) | `min-width: 196px; max-width: 280px` |
| 코너 반경 & 표면 | **`28px`**, Glass Blur | `.oui-glass` (`--oui-radius-panel`) |
| 메뉴 행 높이 & 패딩 | `48px` (PC `40–42px`), `padding: 0 20px` | 아이콘 `16–18px`, `gap: 12px`, `15–16px / 400` |
| 그룹 구분선 | **점선(`1.5px dotted`)**, 좌우 인셋 `18px` | `rgba(255,255,255,0.28)` / `rgba(0,0,0,0.20)` |
| 하단 아이콘 행 (옵션) | 높이 `52px`, 4~5개 아이콘 균등 배치 | 각 버튼 `36×36px` 원형 hover |

- **Props & Variants (TS):**
  ```ts
  export interface OuiDropdownMenuProps {
    open: boolean;
    anchorRef: React.RefObject<HTMLElement>;
    groups: Array<Array<{ id: string; label: string; icon?: React.ReactNode; selected?: boolean; destructive?: boolean; shortcut?: string; onClick: () => void }>>;
    quickIcons?: Array<{ id: string; icon: React.ReactNode; label: string; onClick: () => void }>; // 하단 4~5개
    onClose: () => void;
  }
  ```
- **상태:** `Open` (앵커 모서리 기준 `scale(0.92) → 1` + opacity `180ms`) / 항목 `Hover`·`Active`·`Focused` / `Selected` (`#387AFF` 텍스트 또는 체크).
- **반응형 대응:** 전 기기에서 앵커 근처 팝오버 + **뷰포트 충돌 자동 반전(flip/shift)**. PC에서는 행 높이 `40px` + 우측 키보드 단축키(`Ctrl+C`) 힌트 표시 가능.
- **접근성:** `role="menu"`, 항목 `role="menuitem"` (체크형 `menuitemcheckbox`), 구분선 `role="separator"`, `ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape` 내비게이션.
- **주의사항:** **실선이 아닌 점선(`dotted`) 구분선**이 One UI 8.5 `Drop Down Menu`의 핵심 디테일.

---

### 5.3 Menu (`Gallery Menu` + `Internet Menu`)
Figma `App Components`에는 **리치 앱 메뉴(Pop-up Grid Menu)** 2종이 정의되어 있습니다. 용도에 따라 단순 아이콘 그리드(`Gallery Menu`)와 복합 시트(`Internet Menu`)를 선택합니다.

#### A. Gallery Menu (`Updated` `Alternative Styles`)
- **Figma 위치:** `App Components (x:3871, y:1070)`
- **역할:** 하단 `≡` 메뉴 탭에서 열리는 **4×2 아이콘 그리드 팝업 메뉴** (`Videos`, `Favorites`, `Recent`, `Locations`, `Private album`, `Trash`, `Settings`, `Studio`).
- **실측 스펙:**
  - 패널 크기: **`392 × 288px`**, `r: 30px`, **Glass Blur** (`.oui-glass`)
  - 그리드: **4열 × 2행 (8항목)**, 패딩 `24px 20px`, 행 간격 `20px`
  - 원형 아이콘 컨테이너: **`54 × 54px`** (Dark `#17171A` / Light `#FCFCFF`), 내부 `20–22px` 단색 아이콘 또는 **미니 컬러 앱 아이콘 스퀘어클**(`Studio` 등) 지원
  - 라벨: `12px / 400`, 중앙 정렬, 원 아래 `gap: 8px`

#### B. Internet Menu (`Updated`)
- **Figma 위치:** `App Components (x:4917, y:1070)`
- **역할:** 현재 페이지 정보 + 핵심 5개 원형 액션 + **페이지네이션 서브 그리드**를 하나로 담은 **3단 복합 글래스 시트 메뉴** (브라우저·문서·복합 앱용).
- **해부학 (Anatomy):**
  ```text
  ╭───────────────────────────────────────╮  376 × 530px, r: 30px, Glass Blur
  │ [Icon] One UI Design Kit         [≺]  │  Tier 1: Favicon(48px) + Title + URL + Share(38px)
  │        https://www.figma.com/...      │
  │ ───────────────────────────────────── │  1px subtle hairline
  │ (⏱)   (↓)   (✦)   (+)   (⚙)          │  Tier 2: 5 circular quick actions (50–54px)
  │ Hist  Down  G.AI  Add  Settings       │
  │ ╭───────────────────────────────────╮ │  Tier 3: Nested card (r: 24px)
  │ │  🖥     🧩     ⊘     👶           │ │  4×2 icon grid (8 items / page)
  │ │  ☀     🔍     T     📄           │ │
  │ │              •  ○                 │ │  Swipeable pagination dots
  │ ╰───────────────────────────────────╯ │
  ╰───────────────────────────────────────╯
  ```
- **실측 스펙:**
  - 패널 크기: **`376 × 530px`**, `r: 30px`, Glass Blur (`.oui-glass`)
  - Tier 1 공유 버튼: `~38 × 38px` 둥근 사각형(`r: 12px`), Dark `#17171A` / Light `#FCFCFF`
  - Tier 2 원형 버튼: **`50–54px`** × 5개, Dark `#17171A` / Light `#FCFCFF`, 라벨 `11px`
  - Tier 3 중첩 카드: `r: 24px`, Dark `rgba(23,23,26,0.72)` / Light `rgba(252,252,255,0.68)`, 내부 4×2 아이콘 + 페이지네이션 도트(`6px` 활성 / `6px` 40% 비활성)
- **Props (TS):**
  ```ts
  export interface OuiAppMenuProps {
    variant: 'grid' | 'rich';      // grid = Gallery Menu, rich = Internet Menu
    open: boolean;
    onClose: () => void;
    header?: { thumbnail?: React.ReactNode; title: string; subtitle?: string; shareAction?: () => void }; // rich
    quickRow?: Array<{ id: string; icon: React.ReactNode; label: string; isAi?: boolean; onClick: () => void }>; // rich (max 5)
    pages: Array<Array<{ id: string; icon: React.ReactNode; label: string; onClick: () => void }>>; // 각 페이지 8개(4×2)
  }
  ```
- **⚠️ Figma 킷 버그 보정:** 원본 `Internet Menu` **Light Mode**의 `Galaxy AI` 아이콘이 흰 원(`#FCFCFF`) 위에 흰색으로 들어가 거의 보이지 않습니다. 구현 시 Light 모드에서는 **`#000000` 또는 `Galaxy AI` 그라데이션(`#66A1F3 → #22C9A6`)**으로 반드시 대비를 확보하세요.
- **반응형 대응:**
  - **Mobile:** 하단 시트/플로팅 카드(`width: calc(100% - 24px)`, `bottom: 16px`).
  - **Tablet / PC:** 트리거 버튼 기준 **우상단/우하단 팝오버**(`width: 376–400px`), `rich` 변형의 페이지네이션은 도트 클릭 + 좌/우 화살표 지원.

---

### 5.4 Selection Menu
- **Figma 노드 / 배지:** `1497:12842` (`Selection Menu`) · 기본 · **상태: Active**
- **역할:** **제목(Header)이 포함된 단순 텍스트 리스트형 글래스 선택 메뉴**. 정렬 기준, 계정 전환, 언어/테마 선택처럼 아이콘 없는 간결한 선택 목록에 사용한다.
- **해부학 (Anatomy):**
  ```text
  ╭────────────────────────────────────╮  354 × 224px, r: 28px, Glass Blur
  │ This is a menu title               │  Title (16px / 700 Bold)
  │                                    │
  │ This is a menu slot                │  Slot 1 (15–16px / 400 Regular)
  │ Put whatever you want here         │  Slot 2
  │ Literally whatever                 │  Slot 3
  ╰────────────────────────────────────╯
  ```
- **디자인 스펙:**

| 속성 | Figma 실측 (`1497:12842`) | 토큰 / 값 |
| :--- | :---: | :--- |
| 크기 | **`354 × 224px`** (폭 `280–360px`, 높이 `hug`) | `border-radius: 28px` |
| 표면 (Dark / Light) | Glass Blur (`#17171A` @60% / `#FCFCFF` @50%) | `.oui-glass` |
| 내부 패딩 | `24px` (좌우 `24px`, 상하 `22px`) | 타이틀 아래 `16px`, 슬롯 행 높이 `44px` |
| 텍스트 스타일 | Title: `16–18px / 700 Bold` · Item: `15–16px / 400` | `--oui-text-primary` (선택 시 `#387AFF` + `600`) |

- **Props & Variants (TS):**
  ```ts
  export interface OuiSelectionMenuProps {
    open: boolean;
    title: string;
    options: Array<{ id: string; label: string; description?: string; disabled?: boolean }>;
    selectedId?: string;
    onSelect: (id: string) => void;
    onClose: () => void;
  }
  ```
- **반응형 대응:** **Mobile**은 하단 플로팅 또는 앵커 중앙(`max-w: calc(100vw - 32px)`), **Tablet/PC**는 앵커 근처 팝오버(`width: 280–340px`, `max-height: 60vh; overflow-y: auto`).
- **접근성:** `role="listbox" aria-labelledby={titleId}`, 항목 `role="option" aria-selected`. `Drop Down Menu`(명령 실행)와 달리 **값 선택** 용도에 사용.

---

### 5.5 Toast
- **Figma 노드 / 배지:** `App Components (x:1553, y:2045)` · 기본 · **상태: Active**
- **역할:** 저장 완료·복사됨·삭제됨 등 **비차단(non-blocking) 단기 피드백**과 선택적 즉시 실행 버튼(`실행 취소`, `보기`)을 제공하는 캡슐 알림.
- **해부학 (Anatomy):**
  ```text
  [Dark Toast]   ╭───────────────────────────────────────╮
                 │  ☷  Toast text belongs here  (Button) │  301 × 42px | Btn: h 26px (#FFF)
                 ╰───────────────────────────────────────╯
  [Light Toast]  ╭───────────────────────────────────────╮
                 │  ☷  Toast text belongs here  (Button) │  290 × 42px | Btn: h 26px (#000)
                 ╰───────────────────────────────────────╯
  ```
- **디자인 스펙:**

| 속성 | Dark Toast | Light Toast |
| :--- | :---: | :---: |
| 캡슐 크기 (실측) | **`301 × 42px`** (`hug`, max `calc(100vw - 32px)`) | **`290 × 42px`** |
| 곡률 | **`9999px`** (Full Pill) | **`9999px`** |
| 캡슐 배경 / 텍스트 | **`#010102`** (`--oui-bg`) / `#FFFFFF` | **`#F1F1F3`** (`--oui-bg`) / `#000000` |
| 좌측 아이콘 (옵션) | `16 × 16px` 앱/상태 아이콘 | `16 × 16px` |
| 메시지 텍스트 | `13–14px / 400`, 1줄 권장 (최대 2줄) | 동일 |
| 인라인 버튼 (실측) | **`hug × 26px` (`75–83px`)**, **`#FFFFFF` bg / `#000000` text** | **`hug × 26px`**, **`#000000` bg / `#FFFFFF` text** |
| 패딩 | `8px 8px 8px 16px` (버튼 없을 시 좌우 `20px`) | 동일 |

- **Props & Variants (TS):**
  ```ts
  export interface OuiToastProps {
    message: string;
    icon?: React.ReactNode;
    action?: { label: string; onClick: () => void };
    durationMs?: number;           // 기본 3000ms (action 있으면 5000ms)
    tone?: 'auto' | 'dark' | 'light'; // auto: 배경과 대비되는 톤 선택
    onDismiss: () => void;
  }
  ```
- **상태:** `Entering` (`translateY(12px) scale(0.96) → 1`, `200ms`) / `Visible` (**hover·focus 시 자동 닫힘 타이머 일시정지**) / `Exiting` (`opacity → 0`, `160ms`).
- **반응형 대응:**
  - **Mobile:** 하단 중앙(`bottom: 24px`, `In-App Navigation`이 있으면 그 위 `bottom: 88px`).
  - **Tablet / PC:** 하단 중앙 또는 우하단(`bottom: 24px; right: 24px`, `max-width: 480px`), 동시 노출은 최대 1개(큐 순차 표시 또는 최대 3개 스택).
- **접근성:** 일반 메시지는 `role="status" aria-live="polite"`, 긴급 오류는 `role="alert"`. **인라인 버튼이 있는 토스트**는 사용자가 클릭할 수 있도록 `durationMs ≥ 5000` 이상 설정하고 모바일 터치 영역(`::after`)을 `44px`로 확장.

---

## 6. 보완 CSS 구현 스니펫 (신규 컴포넌트용)

> 기본 `.oui-glass`, `.oui-btn`, `.oui-fab`, `.oui-action-bar`, `.oui-topbar`, `.oui-card-group` 코드는 [`one-ui-design-system.md` 섹션 6](./one-ui-design-system.md)에 포함되어 있습니다. 아래는 이번 정의서에서 확장된 주요 컴포넌트의 핵심 CSS입니다.

```css
/* === 1. Top Navigation (One UI 9 Liquid Glass Pill) === */
.oui-top-nav {
  display: inline-flex;
  align-items: center;
  height: 46px;
  border-radius: var(--oui-radius-pill);
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  overflow: hidden;
}
.oui-top-nav__tab {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  height: 100%;
  padding: 0 14px;
  border: 0;
  border-radius: var(--oui-radius-pill);
  background: transparent;
  color: #ffffff;
  opacity: 0.65;
  cursor: pointer;
  transition: background-color 180ms var(--oui-ease-standard), opacity 180ms;
}
.oui-top-nav__tab[aria-selected='true'] {
  background: rgba(255, 255, 255, 0.28);
  opacity: 1;
}

/* === 2. Carousel Navigation === */
.oui-carousel-nav {
  display: flex;
  align-items: center;
  gap: 22px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding: 12px 35%;
  mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent);
}
.oui-carousel-nav::-webkit-scrollbar { display: none; }
.oui-carousel-nav__item {
  flex: 0 0 auto;
  scroll-snap-align: center;
  border: 0;
  background: transparent;
  color: var(--oui-text-secondary);
  font-size: 0.875rem;
  font-weight: 400;
  cursor: pointer;
  transition: color 180ms, transform 180ms var(--oui-ease-standard);
}
.oui-carousel-nav__item[aria-selected='true'] {
  color: var(--oui-text-primary);
  font-size: 1.125rem;
  font-weight: 700;
}

/* === 3. Switch (40 × 22px) === */
.oui-switch {
  position: relative;
  width: 40px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: var(--oui-radius-pill);
  background: #9a999e;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 180ms var(--oui-ease-standard);
}
.oui-switch::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 180ms var(--oui-ease-standard);
}
.oui-switch[aria-checked='true'] { background: var(--oui-primary); }
.oui-switch[aria-checked='true']::before { transform: translateX(18px); }
@media (pointer: coarse) {
  .oui-switch::after { content: ''; position: absolute; inset: -11px -4px; }
}

/* === 4. Slider (Thick 18px Pill Track) === */
.oui-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 18px;
  border-radius: var(--oui-radius-pill);
  background: linear-gradient(
    to right,
    var(--oui-primary) 0%,
    var(--oui-primary) var(--val, 50%),
    var(--oui-text-secondary) var(--val, 50%),
    var(--oui-text-secondary) 100%
  );
  outline: none;
  cursor: pointer;
}
.oui-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--oui-bg);
  border: 2px solid var(--oui-primary);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  transition: transform 140ms var(--oui-ease-standard);
}
.oui-slider:active::-webkit-slider-thumb { transform: scale(1.14); }
@media (min-width: 1280px) { .oui-slider { height: 14px; } }

/* === 5. Large Chips (146 × 78px, r: 18px) === */
.oui-large-chip {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 78px;
  padding: 12px 14px;
  border: 0;
  border-radius: var(--oui-radius-chip);
  background: var(--oui-container);
  color: var(--oui-text-primary);
  text-align: left;
  cursor: pointer;
  transition: transform 140ms var(--oui-ease-standard), background-color 140ms;
}
.oui-large-chip__footer {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.75rem;
}
.oui-large-chip__count {
  font-size: 0.875rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.oui-large-chip[aria-pressed='true'] {
  background: var(--oui-primary);
  color: #ffffff;
}

/* === 6. Drop Down Menu Dotted Divider === */
.oui-menu-divider {
  height: 0;
  margin: 6px 18px;
  border: 0;
  border-top: 1.5px dotted var(--oui-divider-strong);
}

/* === 7. Search Bar (Galaxy AI Variant) === */
.oui-search--ai {
  height: 65px;
  background: linear-gradient(90deg, rgba(102, 161, 243, 0.32) 0%, rgba(34, 201, 166, 0.22) 45%, var(--oui-container) 100%);
}
[data-theme='dark'] .oui-search--ai {
  background: linear-gradient(90deg, #1d3150 0%, #2d444d 45%, #2d2d30 100%);
}

/* === 8. Toast (42px Capsule + 26px Inverted Inline Button) === */
.oui-toast {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: var(--oui-toast-h);
  max-width: min(480px, calc(100vw - 32px));
  padding: 8px 8px 8px 16px;
  border-radius: var(--oui-radius-pill);
  background: var(--oui-bg);
  color: var(--oui-text-primary);
  font-size: 0.8125rem;
  box-shadow: var(--oui-shadow-float);
}
.oui-toast__btn {
  height: var(--oui-toast-btn-h);
  padding: 0 12px;
  border: 0;
  border-radius: var(--oui-radius-pill);
  background: var(--oui-surface-inverted);
  color: var(--oui-text-inverted);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

/* === 9. Responsive Navigation Shell (In-App Nav <-> Rail) === */
.oui-shell { display: flex; min-height: 100dvh; background: var(--oui-bg); }
.oui-rail { display: none; }
.oui-inapp-nav { position: fixed; left: 50%; bottom: calc(16px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: var(--oui-z-floating); }

@media (min-width: 768px) {
  .oui-rail { display: flex; flex-direction: column; width: var(--oui-rail-collapsed); flex-shrink: 0; transition: width 240ms var(--oui-ease-standard); }
  .oui-rail[data-expanded='true'] { width: var(--oui-rail-expanded); }
  .oui-rail[data-variant='transparent'][data-expanded='true'] {
    position: fixed; inset: 12px auto 12px 12px; z-index: var(--oui-z-rail);
  }
  .oui-inapp-nav { display: none; }
}
@media (min-width: 1024px) and (orientation: landscape) {
  .oui-rail[data-variant='transparent'][data-expanded='true'] {
    position: sticky; top: 0; height: 100dvh; inset: auto;
  }
}
```

---

## 부록. `App Components` 페이지 내 기타 컴포넌트 참고

요청 목록 25종 외에 같은 Figma 페이지에 포함된 나머지 컴포넌트입니다.

| 컴포넌트명 | 배지 | 요약 / 참조 |
| :--- | :---: | :--- |
| **Buttons** | 기본 | `248 × 59px` Pill (`Primary #387AFF`, `Dark #17171A`, `Light #FCFCFF`). 상세: `one-ui-design-system.md §4.2` |
| **Floating Button (FAB)** | 기본 | `70 × 70px` 원형 `#EA504E` + 흰색 `+`. 상세: `one-ui-design-system.md §4.2` |
| **Note** | 기본 | 삼성 노트 미리보기 타일(줄노트 썸네일 + 제목 + 날짜 `Aug 28`) |
| **Album** | `Alternative Styles` | 갤러리 앨범 커버 타일(그라데이션 썸네일 + 하단 오버레이 제목·연도 `2008`) |
| **App Dock** | `Legacy` | 구버전 하단 앱 런처 독(4 앱 아이콘 + 앱스 그리드 버튼) — 신규 UI 비권장 |
| **App Icons** | 기본 | One UI 연속 곡률 Squircle(`71×71px`, `cornerSmoothing: 0.62`) 앱 아이콘 템플릿 3종 |

---

*Generated from Figma `One UI Design Kit (Community)` v4.0 (`1hJB1Q4ui5xTa2FmUQSj7D`, Page `App Components 13:32`).*
