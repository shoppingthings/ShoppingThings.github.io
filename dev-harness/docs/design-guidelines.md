# ShoppingThings 디자인 가이드라인

이 문서는 **One UI 4.0 컴포넌트 명세(`one-ui-components.md`)**와 **`index.html`에 실제 구현된 ShoppingThings 스타일**을 함께 정리한 수정 기준입니다. UI를 바꿀 때는 새 컴포넌트를 만들지 말고 아래 토큰/패턴을 재사용하세요.

> 기준 파일: `index.html` 36–87행(Tailwind config), 90–502행(인라인 CSS), 504행 이후 마크업/JS 템플릿.
> `one-ui-design-system.md`는 참조만 있고 파일이 없습니다. **One UI 원문의 `#387AFF`, `#F1F1F3`, `#FCFCFF`, `#17171A`, `#010102`는 현재 사이트 팔레트가 아닙니다.** 토큰 정본은 `index.html:363-390`의 `:root/.dark`와 이 문서입니다.

---

## 1. 원칙

1. **One UI 토큰 우선, Tailwind 유틸은 그 위에.**
   - 색/라운드/모션/상태는 `--oui-*` CSS 변수 또는 `brand` 팔레트를 씁니다.
   - 레이아웃·간격·반응형은 Tailwind 유틸을 씁니다.
2. **한글은 Noto Sans KR, 제품명(영문)은 SamsungSharpSans.**
   - 제품명/로고에 `.font-name`, `.font-logo`를 붙입니다.
3. **라운드가 큰 편입니다.** 일반 카드 24–30px, 패널 28px, 칩/버튼은 pill(9999px), 아이콘 타일 30px(모바일)/38px(PC).
4. **다크 모드는 `class` 전환입니다.** `dark:` 유틸과 `.dark` CSS를 반드시 짝으로 수정합니다.
5. **모션은 짧고 부드럽게.** 기본 `cubic-bezier(0.2, 0, 0, 1)` / 140–300ms. `prefers-reduced-motion`을 존중합니다.
6. **접근성**: 버튼은 `type="button"`, 아이콘만 있는 버튼은 `aria-label`, 선택 상태는 `aria-pressed`/`aria-checked`, 외부 링크는 `target="_blank" rel="noopener noreferrer"`, 포커스는 `:focus-visible` 2px 링.

---

## 2. 색상 토큰 (정확한 값)

### Tailwind 확장 (`index.html:42-43`)

| 토큰 | 값 | 사용 |
| :--- | :--- | :--- |
| `brand.DEFAULT` | `#008DF7` | 기본 파랑, 링크, 선택 상태, CTA |
| `brand.dark` | `#006BEA` | 그라디언트/호버 강조 |
| `brand.light` | `#68AEFF` | 연한 강조 |
| `surface.DEFAULT` | `rgba(255,255,255,0.64)` | 반투명 표면 |
| `surface.strong` | `rgba(255,255,255,0.98)` | 불투명에 가까운 표면 |

### CSS 변수 (`index.html:363-390`)

| 변수 | Light | Dark |
| :--- | :--- | :--- |
| `--oui-bg` | `#f8fafc` | `#0f172a` |
| `--oui-container` | `#ffffff` | `#1e293b` |
| `--oui-tonal` | `#f1f5f9` | `#334155` |
| `--oui-primary` | `#008DF7` | 동일 |
| `--oui-text-primary` | `#000000` | `#FFFFFF` |
| `--oui-text-secondary` | `#64748b` | 동일 계열 Tailwind `slate-400` 사용 |
| `--oui-divider` | `#F3F3F5` | `rgba(255,255,255,0.08)` |
| `--oui-state-hover` | `rgba(0,0,0,0.04)` | `rgba(255,255,255,0.06)` |
| `--oui-state-active` | `rgba(0,0,0,0.08)` | `rgba(255,255,255,0.12)` |
| `--oui-shadow-float` | `0 6px 24px rgba(0,0,0,0.10)` | `0 6px 24px rgba(0,0,0,0.5)` |
| `--oui-ok / warn / danger` | `#22c55e / #F97316 / #EF4444` | 동일 |

본문 배경은 `bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-[#0B1121]` (`504행`)을 기본으로 합니다.

---

## 3. 타이포그래피

| 용도 | 클래스/값 |
| :--- | :--- |
| 본문 | `font-sans` = Noto Sans KR, 300/400/500/700/900 |
| 제품명·영문 타이틀 | `.font-name` = SamsungSharpSans → Noto Sans KR, 700, `letter-spacing:-0.01em` |
| 로고 | `.font-logo` = SamsungSharpSans |
| 섹션 제목 | `text-xl font-black text-slate-900 dark:text-white` (약 22px, Tailwind `black`은 700으로 오버라이드됨) |
| ENLARGED 헤더 | `.oui-enlarged h2` = `clamp(30px, 7vw, 40px)`, 700, `-0.02em` |
| 본문 설명 | `text-sm` = `0.9375rem / 1.45rem`, `text-slate-500 dark:text-slate-400` |
| 라벨/칩 | `text-xs` = `0.8125rem`, `font-bold` |
| 커스텀 폰트 크기 | Tailwind `xs~5xl`이 사이트용으로 재정의됨(`48-50행`). 기본 Tailwind 값과 다르므로 주의. |

---

## 4. 라운드·그림자·표면

| 항목 | 값 |
| :--- | :--- |
| `--oui-radius-card` | `30px` |
| `--oui-radius-panel` | `28px` (모달/시트) |
| `--oui-radius-chip` | `18px` |
| `--oui-radius-pill` | `9999px` |
| Tailwind round | `lg=0.875rem`, `xl=1.125rem`, `2xl=1.5rem`, `3xl=1.875rem` |
| 카드 라운드 관례 | `rounded-3xl` (1.875rem ≈ 30px) |
| 일반 그림자 | `shadow-sm`, `shadow-lg shadow-slate-200/50 dark:shadow-none` |
| 플로팅 그림자 | `var(--oui-shadow-float)` |
| 글래스 | `.glass` = `blur(14px) saturate(120%)`, light `rgba(255,255,255,.65)` + 흰 테두리, dark `rgba(15,23,42,.65)` + `rgba(255,255,255,.1)` 테두리 |
| 앱바/캡슐 네비 | `bg-white/80 dark:bg-slate-900/80 glass`, 모바일 하단 캡슐은 `blur(24px) saturate(140%)` |
| 다이얼로그 스크림 | `rgba(0,0,0,.42)`, dark `.55`, `backdrop-filter:none`, 내부 라운드 `28px` |
| 모달 본문 | `rounded-2xl`, `max-w-3xl`, `max-h-[85vh]`, 헤더 `p-4 border-b`, backdrop 클릭 닫기(`openModal()` 3515행) |
| 토스트 | `.st-toast` pill, `#333`/white, `12px 22px`, `0.3s cubic-bezier(.16,1,.3,1)`, 액션 버튼 `rounded-lg bg-white/15` |
| 알림 스택 | 우상단 340px, `.stack-card` = `rgba(255,255,255,.98)` + `blur(12px)`, dark `rgba(30,41,59,.98)` |

> 주의: `index.html`에 `.glass` 정의가 두 번 있습니다(140–148행, 396행). 뒤에 나오는 396행이 최종 적용됩니다. 모달 백드롭은 Tailwind `backdrop-blur-sm` 클래스가 있어도 CSS가 `none !important`로 덮습니다. GSAP 같은 새 라이브러리 없이 CSS만 유지하세요.

---

## 5. 간격·레이아웃 리듬

- 페이지 컨테이너: `max-w-7xl mx-auto px-4`, 본문 `pt-32 md:pt-20`, 사이드바 `md:ml-52`.
- 섹션 간격: `space-y-12`, `mt-8`, `mt-10`, 카드 내부 `p-4 md:p-5`, 히어로 `px-6 py-10 md:py-14`.
- 그리드: `grid gap-3 md:grid-cols-2`(상세 데이터), `grid gap-8 lg:grid-cols-2`(상세 상단), `columns-1 md:columns-3`(리뷰 카드).
- 모바일 하단 내비: fixed 캡슐, `bottom: calc(16px + env(safe-area-inset-bottom))`, 높이 56px, 3열 그리드.
- 가로 스크롤 스트립: `.no-scrollbar`, `snap-x snap-mandatory`, 화살표는 hover/focus에서만 보이고 끝에서 `hidden`.

---

## 6. 컴포넌트 패턴 (재사용 기준)

### 버튼

- Primary: `bg-brand text-white rounded-full font-semibold hover:bg-brand-dark active:scale-[.97]`
  - 전역 규칙: `button.bg-brand, a.bg-brand { border-radius: var(--oui-radius-pill) !important; font-weight:600 }`
  - **예외:** 카탈로그/상세의 “추가” CTA는 `rounded-xl bg-brand px-3/4 py-3 text-sm font-extrabold` (12px 라운드)를 씁니다.
- Secondary/Chip: 흰 표면 + `border border-slate-200 dark:border-slate-700 hover:border-brand`, pill.
- 아이콘 버튼: `w-10 h-10 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700 hover:text-brand`.
- 튜토리얼 CTA처럼 흰 버튼 위에 파랑 텍스트: `!bg-white !text-brand-dark` (Tailwind `!` 강제 사용).
- `aria-pressed="true"` 버튼은 `color:#008DF7; background:rgba(0,141,247,.1)`로 자동 스타일됩니다.

### 카드

- 기본: `rounded-3xl border border-slate-200/80 bg-white/75 dark:border-slate-700 dark:bg-slate-900/70 backdrop-blur-xl`.
- 호버: `#catalog-grid article:hover`는 `0 12px 28px rgba(15,23,42,.12)`, active는 `scale(.985)`.
- 리뷰 카드: `break-inside-avoid overflow-hidden p-5 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl`.

### 칩/필터

- 필터 드롭다운 버튼: `rounded-xl border ... px-3 py-3 text-sm font-bold shadow-sm hover:border-brand focus:ring-2 focus:ring-brand/20`.
- 선택 칩: `rounded-full bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand` + X 버튼.
- 프로토콜 아이콘 실패 시 `.protocol-chip` 텍스트 칩으로 대체(`2496-2502행`).

### 아이콘

- 기본은 `getIcon(name, size, className)` 인라인 SVG(아이콘 이름 표는 `index.html:958-1005`).
  - 새 아이콘은 `paths`에Lucide 스타일(path/circle/line)로 추가하고 `stroke-width=2`, `currentColor` 유지.
- 제품 아이콘은 `images/icons/deviceprofiles/<icon>.png` → 실패 시 `.webp`.
- 프로토콜 아이콘은 `images/icons/protocols/` 후보 확장자를 `encodeURIComponent`로 시도.
- 배지는 `images/badges/`의 WWST/CleanThings/SpeciousThings/InfectedThings 파일 사용.

### 모달/토스트/알림

- 튜토리얼 모달: `#tutorial-modal` + 내부 `rounded-3xl max-w-lg max-h-[90vh]`.
- 알림 스택: `#notif-backdrop` + `.notif-stack.open .stack-card`, 우상단 340px.
- 토스트: `showToast(type, message, duration, iconHTML, actionLabel, onAction)` 사용. 모바일에서는 하단 내비 위로 올라감.

---

## 7. 다크 모드 체크리스트

텍스트/배경/테두리를 항상 짝으로 씁니다.

```html
<h2 class="text-xl font-black text-slate-900 dark:text-white">
<p class="text-sm text-slate-500 dark:text-slate-400">
<div class="rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
```

CSS 변수는 `.dark`에서 재정의됩니다(`381-390행`). 새 색을 하드코딩하면 다크 모드에서 깨지므로 `--oui-*` 또는 `dark:` 유틸을 사용하세요.

---

## 8. One UI 명세와의 대응

`one-ui-components.md`(One UI 4.0, 25종) 중 이 웹앱에서 의미 있는 항목:

| One UI 컴포넌트 | 사이트 구현 |
| :--- | :--- |
| Colors / Typography / Shape / Elevation | `--oui-*`, `brand`, `rounded-3xl/pill`, `--oui-shadow-float` |
| Top App Bar | `#gnb.glass` + `backdrop-blur-md` |
| Navigation Bar / Bottom Navigation | 사이드바 라운드 버튼, 모바일 `.oui-inapp-nav` 캡슐 |
| Buttons (Contained/Outlined) | `bg-brand pill` / 흰Surface+border |
| Cards | `rounded-3xl border bg-white/75 dark:bg-slate-900/70` |
| Chips / Filters | 선택 칩, `data-filter-*` 드롭다운 |
| Dialog / Modal | `#tutorial-modal`, `#modal-backdrop`, 스크림 `rgba(0,0,0,.42)` |
| Snackbar / Toast | `.st-toast`, `#notif-stack` |
| Progress / Slider | Automation Score 게이지, range input |
| Icon button | `w-10 h-10 rounded-full` + `getIcon()` |

**새 화면에 쓰지 말 것** (`one-ui-components.md` 명시):

| Legacy | 대체 |
| :--- | :--- |
| Slide navigation | Top Navigation / In-App Navigation / Action Bar |
| Simple Lower Bar | Search Bars / Collapsed Search / In-App Navigation + FAB |
| Outlined Button | Standard Pill Button (tonal/surface) |
| App Dock | Navigation Rails / In-App Navigation |

추가 규칙: Top App Bar는 최상단에서 버튼 캡슐화 금지, In-App Navigation은 모바일 전용(2~5개 탭), 카드 그룹 마지막 행 divider 금지, Drop Down Menu는 점선 divider, 체크박스는 원형. 새 모달에는 `role="dialog" aria-modal`, ESC/backdrop 닫기, focus trap을 추가하세요(기존 `openModal()`에는 아직 없음).

---

## 9. ShoppingThings 전용 네이밍/클래스

새 코드에서 그대로 재사용하거나 같은 규칙으로 확장하세요.

| 이름 | 역할 |
| :--- | :--- |
| `glass` | Upper app bar 블러 표면 |
| `font-name`, `font-logo` | 제품명/로고 폰트 |
| `oui-chip`, `oui-enlarged`, `oui-app-icon`, `oui-inapp-nav` | One UI 확장 컴포넌트 |
| `catalog-*` | 카탈로그/상세 전용(`catalog-filter`, `catalog-image-frame`, `catalog-image-dot`, `catalog-type-strip`, `catalog-grid`) |
| `type-item / type-tile / type-label` | 기기 종류 라디오 스트립 |
| `protocol-icons / protocol-chip` | 프로토콜 아이콘 영역 |
| `no-print`, `no-print-target` | PNG 내보내기/인쇄 시 제외 |
| `st-toast`, `stack-card`, `notif-stack`, `nudge-dot` | 토스트·알림 |
| `carousel-arrow-button`, `hover-arrows`, `no-scrollbar`, `mask-linear-sides` | 캐러셀/스크롤 유틸 |
| `data-*` 이벤트 위임 | `data-back-catalog`, `data-detail-*`, `data-product-url`, `data-filter-*`, `data-type-radio`, `data-add-catalog-device` |

---

## 10. 반응형·모션·접근성 세부

- 브레이크포인트: Tailwind 기본(`md=768px`, `lg=1024px`, `xl=1280px`) 사용.
- 모바일에서 토스트는 `bottom: calc(96px + env(safe-area-inset-bottom))`, 버튼 최소 높이 44px.
- `prefers-reduced-motion: reduce`에서 `.marquee__inner`, `#app-store-grid` 애니메이션 비활성화.
- 이미지 `onerror` 폴백을 반드시 포함(제품/프로토콜/아이콘).
- 새 링크는 `rel="noopener noreferrer"` 누락 여부를 검사하세요(`static-check.mjs`가 로컬 참조를 검사).

---

## 11. UI 수정 후 체크

```powershell
npm run check    # 로컬 참조/구조
npm run dev      # 미리보기
```

확인 화면: `/`, `?view=catalog`, `?iotdevice=smartthings_hub_v3`, `?view=help`, 모바일 폭, 다크 모드, 이미지 로딩 실패 폴백.
