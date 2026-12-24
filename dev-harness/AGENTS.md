# ShoppingThings 개발 에이전트 수칙

이 폴더(`dev-harness/`)는 코드 변경을 위한 **하네스**입니다. 작업을 시작하기 전에 반드시 [`SITE.md`](./SITE.md)를 먼저 읽으세요. 사이트의 목적, 데이터 흐름, URL 계약, 이미지 규칙이 거기 있습니다.

## 절대 원칙

1. **`datas/devices.json`은 산출물입니다.** 원본은 Google Sheet `ShoppingThings_Device_Catalog`입니다. 데이터 변경은 시트 → `ExportDevicesJson.gs` 내보내기 → 파일 덮어쓰기 순서로 처리합니다. 시트에 접근할 수 없으면 임시 수정 사실을 명확히 보고하고 최종 변경으로 넘기지 마세요.
2. **`index.html`이 정본입니다.** `index_1.html`, `index 261206.html`은 스냅샷입니다. 삭제하거나 덮어쓰지 마세요. `device.html`, `device/index.html`은 리다이렉트입니다.
3. **빌드/의존성을 추가하지 마세요.** 사이트는 정적 배포이며, 하네스도 Node 18 내장 모듈만 씁니다.
4. **한국어 문구와 디자인 가이드를 유지하세요.** UI를 고치기 전에 [`docs/design-guidelines.md`](./docs/design-guidelines.md)를 읽으세요. 색상 정본은 One UI 원문이 아니라 현재 사이트의 `#008DF7` 계열입니다. `비권장/Legacy` 컴포넌트는 새 화면에 쓰지 마세요.
5. **사용자 확인 없이 배포/푸시하지 마세요.** 작업본은 `I:\개발 작업\웹\ShoppingThings`(`.git` 없음)이고, GitHub 배포본은 `C:\Users\samsung\Documents\github\ShoppingThings.github.io`입니다. 여기서 직접 작업하지 않고, 배포 시에만 `npm run sync:github`(dry-run 기본 → `--apply`로 복사)로 동기화하세요. 커밋과 GitHub Pages 반영은 사용자가 GitHub Desktop으로 합니다.
6. **작업할 때마다 `README.md`의 `마지막 업데이트` 줄을 갱신하세요.** `YYYY-MM-DD · 이번 작업 요약` 형식으로 한 줄을 적고, 날짜는 실제 오늘 날짜를 씁니다.

## 작업 유형별 절차

### A. 제품/카탈로그 데이터 추가·수정

1. 시트의 해당 탭 수정:
   - `Products` (필수: `device_id`, `brand`, `model_name`, `category` 또는 `device_type_ids`)
   - `Product Protocols`, `Hub Requirements`, `Product Capabilities`, `Community Reviews`, `Purchase Links`, `Category Specs`
2. 새 이미지는 `images/devices/<기기 폴더>/`에 저장. 제조사 공식 사이트의 **고해상도** 이미지를 사용하고(투명 PNG 우선, JPG 허용), 삼성닷컴은 모든 이미지를 수집합니다. 규칙은 [`docs/image-sourcing.md`](./docs/image-sourcing.md).
3. `Products.images`에 `images/devices/...` 상대경로를 `;`로 구분해 입력.
4. Apps Script 메뉴 `ShoppingThings JSON > Export devices.json` 실행 → 다운로드 → `datas/devices.json` 덮어쓰기.
5. `npm run doctor` 실행. 오류 0건이어야 완료.

### B. 기기 종류/자동화 로직 수정

- 기기 종류는 시트 `Devices` / `Capabilities` / `Aliases`가 원본입니다.
- 자동화는 `index.html`의 `AUTOMATION_RULES`와 `AutomationAnalyzer`에 있습니다.
- 점수/규칙은 `CAPABILITY_MAP[프로필명]`을 읽습니다. 즉 **제품이 아니라 `device_types[].capabilities`를 고쳐야** 자동화가 바뀝니다.
- 새 capability 토큰을 쓰면 `dev-harness/docs/data-schema.md` 목록도 갱신하세요.

### C. UI/화면 수정

1. `index.html`의 해당 뷰(`view-checklist`, `view-catalog`, `view-help`, `view-product-detail`)를 찾습니다.
2. query 계약(`?view=`, `?iotdevice=`, `?addDevice=`)과 `switchView()` / `popstate` 처리를 깨뜨리지 마세요.
3. `js/export-service.js`, `js/tutorial-controller.js`는 **현재 HTML에서 로드되지 않는 이전 버전 프로토타입**입니다. 실제 PNG 내보내기/튜토리얼은 `index.html` 인라인 구현을 수정하세요. 이 파일들을 고치면 아무 변화도 없습니다.
4. `npm run dev`로 띄우고 최소한 다음을 확인:
   - `/`, `?view=catalog`, `?view=help`, `?iotdevice=smartthings_hub_v3`
   - 모바일 폭, 다크 모드, 이미지 로딩 실패 폴백
5. `npm run check`로 로컬 참조가 깨지지 않았는지 확인.

### D. 스키마 버전 변경

다섯 곳을 동시에 갱신해야 합니다.

1. `tools/google-sheets/ExportDevicesJson.gs` — `SHOPPINGTHINGS_EXPORT.schemaVersion` 및 검증/빌드 로직
2. `datas/devices.json` — 다시 내보내기
3. `index.html` — `initializeCatalog()`의 허용 버전과 매핑
4. `dev-harness/scripts/validate-catalog.mjs` & `docs/data-schema.md`
5. `dev-harness/SITE.md`의 모델/개수 요약

## 완료 정의 (Definition of Done)

- [ ] `cd dev-harness && npm run doctor`가 **오류 0건** (경고는 이유를 설명할 수 있어야 함)
- [ ] 변경한 데이터/UI가 `npm run dev` 미리보기에서 실제로 보임
- [ ] [`docs/qa-checklist.md`](./docs/qa-checklist.md)의 관련 항목을 확인하고 실패 항목은 “알려진 문제”에 기록함
- [ ] 새 이미지가 `images/devices/<폴더>/` 규칙을 지킴
- [ ] 한국어 문구 오타/깨짐 없음
- [ ] `README.md`의 `마지막 업데이트` 줄을 이번 작업 내용으로 갱신함
- [ ] 사용자에게 무엇을 바꿨고, 어떤 검증을 했는지, 남은 경고가 무엇인지 보고함

## 보고 템플릿

```
변경: <파일/시트 목록>
이유: <왜 바꿨는지>
검증: npm run doctor → 오류 0 / 경고 N (내용)
미리보기: http://localhost:4173/...
남은 작업: <시트 접근 필요, 사용자 푸시 필요 등>
```
