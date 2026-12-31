# ShoppingThings 개발 하네스

이 폴더는 **사이트를 이해하고 안전하게 변경하기 위한 별도 작업 공간**입니다. 실제 웹사이트 파일은 수정하지 않으며, 문서·검증 스크립트·배포 전 절차만 여기 있습니다.

> **마지막 업데이트:** 2027-01-01 · 푸터 연도 © 2025-2027 PlusThings (JS·프리렌더 동일 셸) · 시하스 통신 옵션 10쌍 별도 제품 유지·모델 코드 Z=Zigbee/W=Wi-Fi로 이름·코드 구분(R30) · 제품 이름 괄호 프로토콜 표기 64건 제거(R30, 실제 제품명 102건 유지) · 용어 정정: 삼성 충전 규격→삼성 충전 표준, Wi-Fi 규격→Wi-Fi 표준, 무선충전기 규격→충전 표준, 충전 포트 규격→충전 포트 표준(물리 규격 표기 유지, R27) · 제품 스펙 그룹 분할(기본 정보/성능/전원·충전/연결/크기·설치/부가기능 아이콘 토글, 시트 Category Specs.group 열 신설) · 디자인 원래 모습 복원(2026-12-31 슬롭 전수 제거 되돌림, 확정 변경 유지) + 폰트 Pretendard Variable 교체·굵기 400/600/700 정리, 하네스 기록 정정 · 2026-12-31 · 지적 전수 수정: 프로토콜 소팅(Zigbee>Z-Wave>Wi-Fi>Matter>Thread>기타) 전역 통일+ID 핵심 행 노출, AI자동화/로컬 일괄 TRUE 삭제·멀티어드민 Matter 이동, 없음 48건 정정(스테이션 팬), 전원 공통 필드 8종·값 93행, 기기수 150 분리, Matter 24제품 VID/PID+Hue LAN 30제품 Edge capability, 시트↔JSON 프로토콜 173건 판정(시트 반영 4·JSON 제거 169). 규칙은 AGENTS.md/SITE.md 2026-12-31 절, 시트 Classification Rules R25·R26, Work Log 참조 · 2026-12-31 · 상세페이지 구조·디자인 수정: 프로토콜 아이콘만 표시+클릭 확장(프리렌더 동일), 텍스트 스케일 큰 쪽 통일(본문/라벨/값 17), 제품 스펙에 기기 타입명+SmartThings 아이콘, 제품 데이터 capability 행 제거, 삼성 충전 표준 필드(samsung_charging_standard) 신설·5제품 값+모니터 USB-C 65W 기존값 확인, Slopstrap 슬롭 전수 제거(그라데이션 텍스트/배경·글래스·글로우·시머·이모지·스트라이프·중첩 카드·벤토·저대비 회색·장식 배지·확대 호버·마퀴, #008DF7 유지), 하네스 슬롭 금지 목록 기록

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
