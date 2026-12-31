# ShoppingThings 개발 하네스

이 폴더는 **사이트를 이해하고 안전하게 변경하기 위한 별도 작업 공간**입니다. 실제 웹사이트 파일은 수정하지 않으며, 문서·검증 스크립트·배포 전 절차만 여기 있습니다.

> **마지막 업데이트:** 2026-12-28 · 상세페이지 제품 스펙·SmartThings capability 표시 추가(`datas/specs.json` 819KB, 상세 열 때만 lazy-load, 카테고리 스펙 표 + capability 칩, 상속분은 예상임을 명시. 시트 Category Specs/Protocol Specs/Product Specs/Product Capabilities가 원본이며 specs.json은 그 산출물) · 2026-12-25 · Samsung 웨어러블·액세서리 6종 공식 제품컷 19장 추가(워치6·링·핏3·스마트태그3·Z 플립5·AI 도어캠, 1920×1280)·Export 489개 제품 적용(참조 685건 누락 0, 이미지 없는 제품 262개), 시트 `Work Log & Direction` 행 98–100에 작업·의도·이유 기록, QA 로그 로컬 원본 `docs/qa-log.tsv` 신설·QA 기준 변경 기록 규칙 확정·SEO 세부 체크리스트 9장(9-6 실제 검색 확인 포함) 추가·리뷰-제품 매칭 QA 항목 추가·리뷰 중복 선별감사 목록(`docs/review-match-audit.tsv`, P1 52·P2 24·P3 55) 생성·GitHub 관리 방식 확정(로컬 `I:` 작업본이 정본, 배포 시에만 `Documents\github` 배포본으로 동기화 — `scripts/sync-to-github.mjs` 신설, dry-run 기본·스냅샷/로컬 QA 로그 제외·배포본 전용 파일 자동삭제 없음·커밋/푸시는 사용자 몫, `docs/workflows.md` 5장 갱신)·QA 알려진 문제 재검증 기록(`qa-log.tsv` RUN-2026-12-25, FAIL 8)·대규모 변경 QA 기준 추가+실행 기록(`qa-log.tsv` RUN-2026-12-28/-2, PASS 6/FAIL 2, ISS-001/002/006/007 해소 확인) · 2026-12-30 · 시트 구조 개편(Category Specs 필드 정의 탭 전환 등) 대응: Export 스크립트 definitions 모드 추가(로컬+라이브 동기화)·fyrtur 고아 참조 정리 후 Export 518개 제품 적용(doctor 통과, 시트에 없는 로컬 이미지 경로 4건 재적용), 시트 `Work Log & Direction` 행 145에 기록 · 2026-12-30 · specs.json 재생성(495제품, 시트 구조 개편 반영)·사이트 불리언 표시 대소문자 무시 수정·SEO 페이지 재생성, 시트 행 146에 기록 · 2026-12-30 · 소식말머리(post_prefix) Export 반영 및 상세 리뷰 말머리 배지·필터 추가(575제품·리뷰 1381건: 제품 1251/소식 130), Export/참조 정리·specs/SEO 재생성, 시트 행 154에 기록 · 2026-12-31 · 시트 신규 28종(navien EQM·NR) 및 Bridged Device 55종 반영(603제품·Bridged 85종, specs.json 580제품·SEO 재생성, doctor 통과), 시트 행 158에 기록 · 2026-12-31 · 리뷰 말머리(제품/소식) 배지·필터 UI 제거(수집 근거 post_prefix는 시트·JSON에만 유지), SEO 페이지 재생성 및 배포, 시트 행 160에 기록 · 2026-12-31 · SEO 대표 URL device/*.html 통일+정적 프리렌더, 프로토콜별 카드(12종 180필드 전체 항목 표시·미공개·일반값 표기), manufacturer 필드 정정, Matter 오표기 7종 제거, capability 실측 22/fingerprint 54 교체, 시트 Product Specs protocol 열 구조, Sheets 편집 권한 해결. 규칙은 AGENTS.md/SITE.md 2026-12-31 절, 시트 Work Log 총괄 기록 참조. 로컬 I: 동기화는 PC 부재로 보류(배포 repo 기준 기록) · 2026-12-31 · 프로토콜 카드 재디자인(로고 크게·주파수 스펙트럼 칩·출력/게인/도달거리 바·버전 배지·미공개 점선 칩, 전체 185필드·핵심 펼침 유지, index/프리렌더 동일 코드), Protocol Specs 185필드+Product Specs 버전 49행 반영해 specs.json/protocol-profiles.json 재생성, 코디네이터→허브·엔드디바이스→말단 기기 용어 통일, 시트 서식 폴리싱 기록. 규칙은 AGENTS.md/SITE.md, 시트 Work Log 참조

## 먼저 읽기

1. [`SITE.md`](./SITE.md) — 이 사이트가 무엇이고, 데이터가 어떻게 흐르는가 (에이전트 필독)
2. [`AGENTS.md`](./AGENTS.md) — 에이전트 행동 수칙과 완료 정의
3. [`docs/design-guidelines.md`](./docs/design-guidelines.md) — One UI + ShoppingThings 실제 스타일 명세 (UI 수정 전 필독)
4. [`docs/data-schema.md`](./docs/data-schema.md) — `devices.json` 필드 계약
5. [`docs/image-sourcing.md`](./docs/image-sourcing.md) — 제품 이미지 수집/저장 규칙
6. [`docs/qa-checklist.md`](./docs/qa-checklist.md) — 배포 전 브라우저 기능 점검 체크리스트
7. [`docs/workflows.md`](./docs/workflows.md) — 제품 추가 / 이미지 / UI / 스키마 / 배포 절차

## 명령

`dev-harness` 폴더에서 실행합니다. 의존성 설치는 필요 없습니다 (Node 18+).

```powershell
npm run doctor        # 전체 검사: 카탈로그 + 이미지 + 정적 구조
npm run dev           # 로컬 미리보기 → http://localhost:4173/
npm run validate      # datas/devices.json만 검증
npm run audit:images  # images/devices 참조 감사
npm run check         # index.html/매니페스트/앱스토어 등 정적 검사
node scripts/doctor.mjs --json   # 자동화용 JSON 출력
```

포트 변경: `npm run dev -- --port=4174`

## 구조

```text
dev-harness/
├── README.md                 이 파일
├── SITE.md                   사이트 개요 (에이전트가 가장 먼저 읽을 문서)
├── AGENTS.md                 에이전트 수칙
├── package.json              npm 스크립트 (의존성 없음)
├── docs/
│   ├── design-guidelines.md  One UI + 현재 사이트 색상/컴포넌트 명세
│   ├── data-schema.md        devices.json 필드/검증 규칙
│   └── workflows.md          작업 절차·트러블슈팅
├── scripts/
│   ├── lib.mjs               공통 유틸(프로젝트 루트, Report, 파일 순회)
│   ├── validate-catalog.mjs  Apps Script 검증과 동일한 로컬 사전 검증
│   ├── audit-images.mjs      이미지 참조 vs 디스크 대조
│   ├── static-check.mjs      정적 사이트 구조/로컬 참조 검사
│   ├── dev-server.mjs        의존성 없는 정적 미리보기 서버
│   └── doctor.mjs            전체 검사 실행기
└── templates/
    └── github-workflow.yml   선택: GitHub Actions 검증 워크플로 원본
```

## 현재 기준 상태

- 카탈로그: `schemaVersion 3`, `last_updated 2026-12-13`
- `npm run doctor`: **오류 0**
- 확인용 경고:
  - SiHAS 제품 JPG 49개(투명 배경 원칙 예외 여부 확인용)
  - 미참조 이미지 187개 / 미사용 하위 폴더 3개(의도적 보관분일 수 있음)
  - `one-ui-design-system.md` 누락(토큰 문서 참조 끊김)

경고는 실패가 아니지만, 작업 후에는 **무엇 때문에 남았는지** 설명해야 합니다.

## 원본과 산출물

```text
Google Sheet (ShoppingThings_Device_Catalog)
  └─ ExportDevicesJson.gs → devices.json 다운로드
       └─ datas/devices.json  ← 웹이 fetch 하는 배포 산출물
            └─ index.html → 체크리스트 / 카탈로그 / 자동화 점수
```

`datas/devices.json`을 직접 고쳐서는 안 됩니다. 자세한 이유는 [`SITE.md`](./SITE.md) 4장과 [`AGENTS.md`](./AGENTS.md)를 보세요.

## GitHub Actions (선택)

[`templates/github-workflow.yml`](./templates/github-workflow.yml)을 루트 `.github/workflows/validate.yml`로 복사하면 push/PR 시 `dev-harness` 검사가 실행됩니다. 이 환경에는 git CLI가 없으므로 실제 복사/커밋은 사용자 몫입니다.
