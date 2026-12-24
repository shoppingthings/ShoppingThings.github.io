# 개발·배포 워크플로

## 0. 하네스 사용법

```powershell
cd dev-harness
npm run doctor        # 전체 검사 (권장)
npm run dev           # 로컬 미리보기 http://localhost:4173/
npm run validate      # devices.json만
npm run audit:images  # 이미지 참조만
npm run check         # 정적 구조만
node scripts/doctor.mjs --json   # CI/자동화용 JSON 출력
```

`npm install`은 필요하지 않습니다. Node 18 이상만 있으면 됩니다.
서버 포트 변경: `npm run dev -- --port=4174`.

## 1. 신제품 추가 (가장 흔한 작업)

1. **이미지 준비**
   - 삼성닷컴에서 고해상도 + 투명 배경 이미지를 받습니다.
   - `images/devices/<제품 폴더>/`를 만들고 파일을 저장합니다. 폴더명에 공백이 있어도 됩니다.
2. **시트 입력** (`ShoppingThings_Device_Catalog`)
   - `Devices` 탭: 새 기기 종류가 필요하면 `id/name/category/icon` 추가 (`Capabilities`, `Aliases`도 함께).
   - `Products` 탭: `device_id`, `device_type_ids`, `brand`, `model_name`, `category`, `country`, `images`, `protocols`, `local_protocols`, `cloud_protocols`, `model_code`, `colors_json`, `smartthings_status`, `driver_type`, `requires_hub` 등.
   - `Product Protocols` / `Hub Requirements` / `Product Capabilities` / `Community Reviews` / `Purchase Links` / `Category Specs`는 `device_id`로 연결.
   - 여러 이미지는 `Products.images`에 `;`로 구분.
3. **내보내기**
   - 시트 메뉴 `ShoppingThings JSON > Export devices.json`
   - 다운로드한 파일을 `datas/devices.json`에 덮어쓰기.
4. **검증 & 확인**
   ```powershell
   npm run doctor
   npm run dev
   ```
   - `?view=catalog`에서 새 카드와 필터 확인
   - `?iotdevice=<새 device_id>`에서 이미지/배지/리뷰/구매링크 확인
5. **배포** — 사용자가 GitHub에 푸시. GitHub Pages 반영 후 실서비스 URL 확인.

## 2. 이미지 문제 수정

| 증상 | 조치 |
| :--- | :--- |
| `참조한 이미지가 없습니다` | 파일 경로/대소문자/공백 확인. `Products.images`와 디스크 이름을 정확히 일치 |
| `images/devices/ 규칙을 벗났습니다` | 제품 이미지를 `images/devices/<폴더>/`로 이동하고 시트 경로도 수정 |
| `투명 배경 규칙... .jpg` | 삼성닷컴 투명 PNG/WebP/AVIF로 교체. 현재 SiHAS 49개는 확인용 경고 |
| `참조되지 않는 이미지` | 의도적 보관이면 그대로, 오래된 잔여물이면 삭제后再 감사 |

이미지 자체를 자동 최적화하지 않습니다. 원본 품질을 유지하는 것이 원칙입니다.

## 3. UI/자동화 로직 변경

1. `index.html`에서 담당 코드 위치:
   - 데이터 로딩/검증: `initializeCatalog()`, `loadCatalog()` (약 830~935행)
   - 자동화 규칙: `AUTOMATION_RULES` (약 1025행), `AutomationAnalyzer` (약 1310행)
   - 라우팅: 초기화부 (약 2199행), `switchView()` (약 2238행)
   - 카탈로그/상세: 약 2400~2700행
   - 체크리스트/저장: 약 1800~2110행, 3600행대
2. `js/tutorial-controller.js`와 `js/export-service.js`는 현재 `<script src>`로 로드되지 않는 **이전 버전 프로토타입**입니다. 실제 튜토리얼은 `index.html` 인라인 `TutorialController`(6단계, 약 1716행), PNG 저장은 인라인 `exportToPNG()`(약 3803행)를 수정하세요.
3. 이 두 파일을 수정해도 화면에 반영되지 않습니다. 파일명은 인라인 구현이 `ShoppingThings_IoT_Checklist_YYYYMMDD.png`를 사용합니다.
4. 변경 후:
   ```powershell
   npm run check
   npm run dev
   ```
5. 최소 확인 시나리오: 기본 체크리스트 → 기기 추가 → Automation Score → 카탈로그 → 제품 상세 → 도움말 → PNG 저장 → 다크 모드 → 모바일 폭.

## 4. 스키마 버전 변경 (신중)

1. `ExportDevicesJson.gs`
   - `SHOPPINGTHINGS_EXPORT.schemaVersion` 변경
   - `buildDevicesJson_()`의 필드 구성/검증 변경
   - 필요하면 `setupProductCatalogSheets()`의 헤더 추가 (기존 데이터 유지)
2. `index.html`
   - `initializeCatalog()`의 허용 버전, 신규 필드 매핑, 구 버전 호환 여부 결정
3. 하네스
   - `scripts/validate-catalog.mjs` 규칙 추가/수정
   - `docs/data-schema.md`, `SITE.md` 개수/설명 갱신
4. 시트에서 다시 내보내기 → `datas/devices.json` 덮어쓰기 → `npm run doctor`
5. 배포 전 실서비스에서 `?iotdevice=...` 한 건은 반드시 눈으로 확인.

## 5. 배포

- **작업본은 이 폴더(`I:\개발 작업\웹\ShoppingThings`)이고 GitHub에 직접 작업하지 않습니다.** `.git`이 있는 배포본은 `C:\Users\samsung\Documents\github\ShoppingThings.github.io`이며, 저장소 루트 전체가 GitHub Pages 소스입니다.
- 배포할 때만 작업본 → 배포본으로 동기화합니다. 기본값은 비교만 하는 dry-run이며, 커밋/푸시는 하지 않습니다.

  ```powershell
  cd dev-harness
  npm run sync:github             # 신규/변경/배포본에만 있는 파일 목록만 확인 (아무것도 복사하지 않음)
  npm run sync:github -- --apply  # 확인 후 복사 (제외: 스냅샷 index_1.html·index 261206.html, .phcode.json, 로컬 QA 로그 2종)
  ```

- 배포본에만 있는 파일은 자동으로 삭제하지 않습니다. 의도적으로 정리할 파일이 있으면 목록을 보고 GitHub Desktop에서 별도로 확인합니다.
- `datas/devices.json`의 `protocols`에서 항목이 제거되면 스크립트가 경고합니다. BLE처럼 의도하지 않은 제거면 시트에서 다시 내보내기 전에 푸시하지 마세요.
- 복사 후 커밋·푸시는 사용자가 GitHub Desktop에서 합니다(`git` CLI는 PATH에 없습니다). 배포본이 clean(`main` = `origin/main`)인지 먼저 확인하세요.
- 푸시 후 확인:
  - <https://shoppingthings.github.io/>
  - <https://shoppingthings.github.io/?view=catalog>
  - <https://shoppingthings.github.io/?iotdevice=smartthings_hub_v3>
- `service-worker.js` 캐시 때문에 최신 JSON이 안 보이면 하드 리프레시/캐시 무효화가 필요할 수 있습니다.

## 6. GitHub Actions 도입 (선택)

`templates/github-workflow.yml`을 저장소 루트 `.github/workflows/validate.yml`로 복사하면 push/PR 시 하네스 검사가 실행됩니다.
저장소에 `package.json`이 루트에 없으므로 워크플로는 `working-directory: dev-harness`를 사용합니다.
GitHub Actions에서 `npm run`은 `package.json`의 스크립트만 실행하고 설치할 패키지는 없으므로 `npm install` 단계는 생략합니다.

## 7. 자주 나오는 오류

| 메시지 | 원인 | 해결 |
| :--- | :--- | :--- |
| `schemaVersion은 3이어야 합니다` | 예전 JSON을 덮어썼음 | 시트에서 다시 내보내기 |
| `중복 device_types.name` | 정식 이름과 별칭/다른 종류 이름 충돌 | `Devices`/`Aliases` 탭 정리 |
| `preset device 라벨과 deviceId가 일치하지 않습니다` | `Presets.device`가 다른 기기 별칭 | 정식 이름 또는 올바른 별칭으로 수정 |
| `category가 연결된 device_type_ids의 카테고리와 일치하지 않습니다` | `Products.category`와 상위 타입 category 불일치 | 둘 중 하나 수정 |
| `index.html 로컬 참조가 없습니다` | UI에서 깨진 이미지/폰트 경로 | 해당 파일 경로 수정 |
| `one-ui-design-system.md가 없습니다` | 문서 토큰 참조 누락 | 경고 확인 후 토큰 문서 복원/재작성 (하네스는 실패 처리하지 않음) |

## 8. 엣지드라이버 UI: 남은 작업 / 알려진 한계

2026-12 변경으로 `index.html` 제품 상세에 `엣지드라이버 정보` 섹션이 추가되고, 도움말 가이드북의 `엣지드라이버 설치 방법` 버튼과 제품 상세 버튼이 기존 튜토리얼 모달(`#tutorial-modal`)을 재사용해 4단계 안내 팝업을 엽니다. 코드는 `smartthings_support.edge_driver_invite_url` / `edge_driver_docs_url`이 있으면 그 값을 쓰고, 없으면 아래 기본값을 씁니다.

| 항목 | 현재 상태 | 다음에 할 일 |
| :--- | :--- | :--- |
| 제품별 초대/문서 링크 | 시트에 컬럼이 없어 데이터에 없음 | `Products`에 `edge_driver_invite_url`, `edge_driver_docs_url` 컬럼 추가 → `ExportDevicesJson.gs` 반영 → JSON 재내보내기 |
| SiHAS 초대 링크 | 공개 자료 기반 `https://bestow-regional.api.smartthings.com/invite/Y723xrDvZlrN` 사용 중 (비로그인 상태에서 채널명 검증 불가) | SiHAS 공식 링크를 확인해 시트 데이터로 확정 |
| SiHAS 문서 링크 | 공식 Notion `https://sihas.notion.site/SmartThings-Edge-Driver-800dd7b419f44387af77fbd35c7d487a` | 변경 시 시트 데이터로 갱신 |
| 일반 채널 초대 | SmartThings 문서 예시 채널 `https://bestow-regional.api.smartthings.com/invite/eGM6w1AGNm2A` | 필요하면 공식 채널로 교체 |
| 기기 분류(`connection_type`) | 2026-12-20 재내보내기로 JSON에 반영됨 (203개 제품, `;` 다중값 포함) | 새 제품은 `Products.connection_type`에 입력. 라벨은 `Direct/Hub/Cloud/Mobile Connected Device` |
| `driver_type` 제거 | `datas/devices.json`에서 제거됨. `ExportDevicesJson.gs`는 기존 시트 호환을 위해 값이 있으면 읽어 `connection_type`으로 변환만 함 | 시트의 `driver_type` 컬럼은 삭제 가능 |
| 연동 상태 문구 | `official_wwst` 원본값은 유지하고 화면에는 `Works with SmartThings`로 표시 | 시트에서도 문구를 바꾸려면 `smartthings_status` 값을 수정 (원본 토큰은 로직에서 사용) |
| 배포 | 이 환경에 git CLI가 없어 커밋/푸시하지 못함 | 사용자가 커밋·푸시 (서비스 워커 캐시는 v9로 올려 둠) |

## 9. 자동화 데이터 흐름

- **원본:** `ShoppingThings_Automation_Rules` 스프레드시트 (ID `108mJeNvJiX4wya31MKTRTZfpwZXAfwwSJn94FauDYok`)
- **탭:** `Base Scores`, `Hub Rules`, `Room Rules`, `Automation Presets`, `Automation Rules`
- **내보내기:** Apps Script `tools/google-sheets/ExportAutomationRules.gs`의 `exportAutomationRulesJson()` → Drive `automation-rules.json` → `datas/automation-rules.json`
- **사이트:** `index.html`이 로드 시 JSON을 읽어 규칙 28개·프리셋 5개·점수 설정을 구성 (실패 시 인라인 fallback)
- **구조 변경 시:** 시트 탭(`setupAutomationSheets()`로 누락 컬럼/탭 생성) → `docs/data-schema.md` automation 섹션 갱신 → 재내보내기 → `npm run doctor`
- **프로토콜 정규화:** `Hub Rules.protocol`은 소문자 부분일치로 비교합니다. 예를 들어 `thread`는 `Matter over Thread` 기기도 포괄하므로, 허브 요구사항이 Matter over Thread인 제품에 THREAD_NO_HUB가 잘못 뜨지 않습니다.

## 10. 빈 device_id 리뷰 정리

`Community Reviews`의 `device_id`가 빈 행은 사이트에 표시되지 않습니다. 정리 절차:

1. 제목/본문 키워드로 카탈로그 제품 후보를 추린다 (`review-candidates` 방식).
2. 실제 글을 열어 **본문과 사진**으로 제품을 확인한다. 한 글에 여러 제품이 나올 수 있다.
3. 카탈로그에 존재하는 제품만 `device_id`를 넣는다. 없는 제품은 비워 둔다.
4. 여러 제품을 다루는 글은 기존 중복 행 수만큼 제품별로 나눠 넣고, 행이 부족하면 리뷰 행을 복제한다.
5. **셀 수정 전에 활성 탭과 대상 행의 URL을 반드시 확인한다.** 시트가 동시에 편집되면 행 번호가 바뀐다.
