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


## 2026-12-31 확정 규칙 (SEO·프로토콜·capability)

- **대표 URL은 `device/<id>.html` 하나다.** 내부링크·canonical·og:url·JSON-LD url이 전부 이 URL을 가리킨다. 주소창을 `?iotdevice=`로 바꾸는 replaceState 금지, JS가 canonical을 쿼리 URL로 덮어쓰기 금지. 구 `?iotdevice=` 링크는 호환 동작만 유지하고 주소는 device 경로로 정규화한다.
- **정적 프리렌더는 본 상세페이지와 동일해야 한다.** `tools/generate-seo-pages.mjs`가 body 안에 제품 고유 본문(제품 데이터·스펙·프로토콜 카드·capability·리뷰·관련 제품 링크)을 정적으로 넣고, JS 로드 후 상세 렌더링이 같은 화면으로 교체한다. noscript 껍데기나 CSS 없는 축소판 금지.
- **프로토콜 정보는 프로토콜마다 카드로 묶는다.** 멀티프로토콜이면 카드 여러 개. 카드는 `datas/protocol-profiles.json`(12종 185필드) 전체 항목을 프로파일 순서로 표시하고, 값 없으면 항목을 숨기지 말고 "미공개"(점선 칩), 프로토콜 일반값은 "(일반)" 표기, 확인 n/m 배지. Matter는 전송계층이 아니므로 안테나는 "해당 없음 (전송계층 카드 참조)". 2026-12-31 재디자인: 카드 헤더에 공식 로고(흰 타일·원본 비율, Matter over Thread/Wi-Fi는 로고 2개)와 버전 배지(zigbee_version/matter_version/thread_version/ble_version/zwave_version/wifi_standard 등 수집값만, 괄호 설명 제거), 본문 히어로에 주파수 칩+스펙트럼(로그 0.8–7.2GHz)·송신출력/안테나 게인/도달거리 바(수집값만), 핵심 행 펼침+나머지 접기. 용어는 코디네이터→허브, 엔드디바이스→말단 기기로 화면·protocol-profiles.json 모두 통일(병기 금지). index.html JS와 tools/generate-seo-pages.mjs 프리렌더는 동일 protocolCardHtml 코드를 쓴다.
- **시트 Product Specs에는 `protocol` 열이 있다.** 같은 field_id라도 protocol 열로 구분한다(멀티프로토콜 제품의 안테나·식별자 등). 프로토콜 값 행은 protocol 열을 반드시 채운다.
- **manufacturer 필드 의미:** `zigbee_manufacturer_name`/`zigbee_model_id`는 Zigbee fingerprint 값(LUMI, IKEA of Sweden 등) 전용이다. 브랜드·공장명·판매 제조사/모델코드는 `retail_manufacturer`/`retail_model_code`로 분리한다. 프로토콜 식별자 자리에 공장명을 넣지 않는다.
- **capability 우선순위: 실측(real_device) > Edge fingerprint > WWST 근거 > type_profile 상속.** 상속분은 "예상"임을 화면에 명시한다. 실측/fingerprint로 교체할 때는 상속분을 wholesale 폐기하고 diff를 기록한다. 유형과 맞지 않는 상속(카메라의 battery/button 등)과 컴포넌트명(main, switch2 등)이 capability로 들어간 행은 제거한다.
- **FCC ID는 사이트에 표시하지 않는다.** FCC는 안테나 게인·송신출력·칩셋 등 사양을 파는 조사 출처로만 쓰고, 시트에 근거로만 유지한다.
- **Matter 표기는 인증/공식 근거가 있을 때만.** Wi-Fi 기기에 Matter를 붙이지 않는다. `Matter` 단독 표기는 over Thread/Wi-Fi를 특정할 수 있을 때 특정한다.
- **시트 쓰기 계정 주의:** 카탈로그 시트 소유자는 dothesmartthings@gmail.com, Sheets 커넥터 연결 계정은 irungjangs@rusheight.com이라 편집 권한 부여 후에만 쓰기가 된다(2026-12-31 해결). 쓰기 403이면 계정 불일치부터 확인한다.
- **워크플로 트리거 한계:** `.github/workflows/seo-pages.yml` 트리거 경로는 `datas/devices.json`, `tools/generate-seo-pages.mjs`뿐이다(GitHub App에 workflows 권한 없어 확장 불가, 403). index.html/specs.json/protocol-profiles.json만 바꾸면 정적 페이지 재생성이 안 돌므로, 그 경우 생성 스크립트나 devices.json에 의미 있는 변경을 함께 푸시해 재생성을 트리거한다.
- **모든 작업은 시트 Work Log & Direction에 기록한다.** 무엇을 어떤 방향으로 했는지 같은 세션에 적는다.

## 2026-12-31 Edge fingerprint 전수 인덱싱·Zigbee 매칭

- **근거:** 공식 `SmartThingsCommunity/SmartThingsEdgeDrivers`의 fingerprints.yml 60파일 2,558건(zigbeeManufacturer 910, matter 1,029, zwave 455) + profiles 931파일 파싱. 매칭은 기존 model_id·model_code 정확 일치와 브랜드+모델명 대조만 쓰고 형제 모델 추측은 제외했다(예: SONOFF ZBMINI≠ZBMINIL2). 시트 field_id는 접두사 없는 `manufacturer_name`/`model_id` + protocol=Zigbee.
- **커버리지:** Zigbee 240제품 중 manufacturer+model 둘 다 보유 31→80, 하나라도 보유 87→113. high 매칭 70제품(신규 model_id 31, 신규 manufacturer 44, 기존값과 diff 8은 fingerprint 값으로 교체, 예: Aqara→LUMI, SONOFF→eWeLink). 숫자 manufacturer code(16bit)는 fingerprint에 없어 CSA 별도 출처가 필요하므로 지어내지 않고 비워 둔다.
- **capability:** 매칭 70 중 real_device 보유 1제품(aqara_knob_h1_wireless) 제외, 69제품 wholesale 교체(실변경 17, 나머지 52는 기존 집합과 동일해 근거만 fingerprint로 갱신). 시트 Product Capabilities edge_fingerprint 255→357행, type_profile 2,413→2,351행, real_device 238행/22제품 무변경.
- **미매칭 170:** 변형 특정 불가 97(Hue EAN만 보유, SiHAS 구수 변형, Tuya _TZ 코드 공식 repo 부재 등), 공식 fingerprint 없음 38, 비엔드포인트 18, 기존 model_id가 공식 fingerprint에 없음 17. 이들을 추측으로 채우지 않는다.

## 2026-12-31 지적 전수 수정 (프로토콜 소팅·ID 노출·스펙 위생·전원·Edge 확대)

- **프로토콜 소팅 전역 통일: Zigbee > Z-Wave > Wi-Fi > Matter > Thread > 기타(Bluetooth > LAN > Galaxy Find Network > HCA > IR).** Matter over Wi-Fi/Thread는 Matter 순위에 둔다. 카드·칩·필터·상세·프리렌더 나열·specs 그룹·protocol-profiles 키·시트 Protocols/Protocol Specs 그룹·devices.json protocols 배열/마스터 목록 모두 같은 순서. 시트 Classification Rules R25에 기록. (원인: 카드 정렬 누락으로 멀티프로토콜 237개 중 112개 위반)
- **ID 기본 노출:** Zigbee manufacturer/model/manufacturer ID, Matter vendor/product ID, Z-Wave manufacturer/product type/product ID, Bluetooth company ID는 접기 밖 핵심 행 맨 앞에 표시한다(generate-specs CORE_ID_FIELDS 강제, protocolCardHtml ID 우선 정렬). 프리렌더 SKIP은 fcc_id만 남긴다.
- **플랫폼 기능 필드 삭제:** ai_automation/local_execution/local_control/local_automation(일괄 TRUE, 플랫폼 기능)은 값·정의 모두 삭제. 멀티 어드민은 Matter 프로토콜 속성(multi_admin, Matter/Matter over Thread/Wi-Fi 정의)으로 이동. 죽은 카테고리 정의 matter_bridge/matter_controller/thread_border_router/zwave_support와 protocols/supported_protocol 중복 정의 삭제(값은 프로토콜 등록으로 이관 후 삭제).
- **"없음" 뭉개기 금지(R26):** socket 없음→일체형, actuator 없음→해당없음, 방수등급 미공개는 행 비움, 냉각은 팬/팬리스(자연대류) 정확 표기. SmartThings Station은 공식 매뉴얼상 팬이 있어 cooling_type=팬, fan_cooling=TRUE.
- **전원/충전 공통 필드 8종:** power_input_port, charging_standard, input_voltage_current, adapter_spec, adapter_included, cable_included, usb_output, wireless_charge_power. 공식 스펙 근거 있는 값만 채우고 없으면 미공개. 기존 input_port/usb_connector/usb_c_pd는 공통 필드로 이관.
- **한정 기기 수 분리:** max_zigbee_devices(Hub V4 150), max_lights(Hue Bridge Pro 150+)처럼 라벨을 정확히 쓴다. max_devices에 한정 수치를 넣지 않는다.
- **Edge 확대:** Matter label 확정 매칭 24제품 vendor/product ID+프로파일 capability, Hue LAN 드라이버 30제품 프로파일 capability, edge_profile/edge_components/edge_preferences 스펙 기록. real_device 보유 제품 capability는 교체하지 않는다. 형제모델 추정 금지 유지.
- **시트↔devices.json:** 시트가 원본. JSON에만 있던 프로토콜 173건 중 근거 확인 4건만 시트 반영, 169건은 JSON에서 제거(전송계층/일반명 중복 10, 커미셔닝 Bluetooth 3, 근거 없음/반대 프로토콜 156). 스펙행 이관 포함 시트 신규 프로토콜 등록 36건.

## 2026-12-31 상세페이지 구조·디자인 (아이콘 토글·텍스트 스케일·폰트·삼성 충전 표준)

- **프로토콜별 정보는 아이콘만 먼저 보인다.** 프로토콜 아이콘 버튼(`.pc-toggle`, 소팅 Zigbee>Z-Wave>Wi-Fi>Matter>Thread>기타)을 누르면 그 프로토콜 카드만 펼쳐지고 나머지는 접힌다(aria-expanded/controls, 패널 hidden). 아이콘 자산이 없는 프로토콜(IR)만 이름 텍스트로 대체한다. **아이콘 버튼 박스는 프로토콜과 무관하게 전부 동일(128×64px, flex 고정)** — 로고는 원본 비율 유지해 `object-fit: contain`으로 가운데 정렬하고, Matter over Thread/Wi-Fi 로고 2개 병기와 IR 텍스트 대체도 같은 박스를 쓴다. 로고 크기에 따라 버튼 너비가 달라지게 하지 않는다. index.html JS와 `tools/generate-seo-pages.mjs` 프리렌더는 동일 `protocolSectionHtml`/`protocolCardHtml` 코드를 쓴다.
- **텍스트 스케일 (큰 쪽 통일):** display 40/32 · 섹션 제목 22(text-xl) · 소제목 19(text-lg) · 본문/라벨/값 17(text-base) · 보조 15(text-sm) · 캡션/눈금 13(text-xs). 상세페이지에서 이 밖의 임의 px 크기를 쓰지 않는다. 라벨을 값보다 작게 만들지 않는다.
- **제품 스펙 섹션 머리에 기기 타입명 + SmartThings 기기 타입 아이콘**(`images/icons/deviceprofiles/<icon>.png`, webp 폴백)을 표시한다. 스펙이 카테고리 기준이라 어떤 타입 기준인지 먼저 밝힌다.
- **제품 데이터 섹션에 capability 행을 넣지 않는다.** "SmartThings에서 보이는 기능" 섹션과 중복이다. capability는 알약 칩이 아니라 일반 목록으로 표시한다.
- **삼성 충전 표준 필드 `samsung_charging_standard`(삼성 충전 표준):** Category Specs에 smartphone/watch/wireless_charger/hub/monitor 정의, 값 형식은 "한글명 (영문명 버전) 최대W 입력/출력", 복수는 세미콜론. Super Fast/Adaptive Fast/Fast Wireless 등 삼성 명명 표준만 넣고, 버전 없는 표준에 버전을 지어내지 않는다. USB-C PD 같은 일반 충전 표준은 `charging_standard`/`usb_output`에 둔다. 공식 근거 있는 값만 채운다.
- **표준/규격 용어 구분 (2027-01-01 사용자 정정):** 프로토콜·충전 방식처럼 정해진 방식/명세는 '표준'이다(삼성 충전 표준, Wi-Fi 표준, 충전 표준, 충전 포트 표준). Qi를 '충전 규격'이라 하지 않듯 삼성 충전도 규격이 아니다. 소켓·플러그·어댑터·설치·배관·VESA처럼 물리 형상·치수·호환 형태는 '규격'을 유지한다(소켓 규격, 플러그 규격, AC/DC 어댑터 규격, 설치 규격/타공, 호스 규격). 시트 Classification Rules R27과 동일 기준.
- **디자인 스타일은 원래 모습 유지 (2027-01-01 사용자 정정):** Slopstrap 지적은 스타일이 아니라 폰트 사용법 한정이었다. 그라데이션·글래스·글로우·시머·이모지·스트라이프·중첩 카드·벤토·저대비 회색·장식 배지/칩·확대 호버·마퀴·큰 그림자·둥근 반경 등 원래 스타일을 슬롭이라는 이유로 제거하지 않는다. 2026-12-31 슬롭 전수 제거분은 2027-01-01에 원래대로 복원했다(연결 섹션 그라데이션+글래스, 반경 card 30/panel 28/chip 18, 방 UI 포함). 확정 변경(아이콘 토글·버튼 128×64 통일, 텍스트 스케일 큰 쪽, 기기 타입 표시, capability 중복 제거, 삼성 충전 표준)은 유지한다.
- **폰트 규칙:** 본문은 Pretendard Variable dynamic subset(jsDelivr v1.3.9, OFL), 폴백은 시스템 스택. 굵기는 400(본문/캡션)/600(라벨/버튼/칩)/700(제목/수치) 세 단계만 쓴다. Tailwind config에서 medium/semibold=600, bold/extrabold/black=700으로 잠가 단계가 새지 않게 한다. 작은 글자(xs/sm)에 bold를 쓰지 않는다(라벨은 semibold). CSS font-weight 800 금지. 자간은 본문 0, 19–22px −0.01em, 26px 이상 −0.02em, 숫자는 tabular-nums. SamsungSharpSans는 ShoppingThings 워드마크와 제품명 등 헤딩 타이틀(.font-name, 상세 h1·카드 제품명)에 쓴다(2027-01-01 사용자 정정). 본문·브랜드 언급·푸터는 Pretendard. 한글 글리프가 없으면 Pretendard로 폴백된다. Noto Sans KR 웹폰트 로딩은 하지 않는다(폴백 이름으로만 남김).

## 2027-01-01 제품 스펙 그룹 분할
- **제품 스펙은 그룹으로 나눠 아이콘 토글로 보인다** (프로토콜 아이콘 토글과 같은 패턴, 사용자 지시 "제품 스펙 너무 무겁다"). 그룹 순서: 기본 정보 > 성능 > 전원·충전 > 연결 > 크기·설치 > 부가기능. 버튼은 프로토콜 버튼과 같은 박스(128×64, 아이콘+이름+개수), 누르면 그 그룹만 펼치고 한 번에 하나, 첫 그룹 기본 펼침. 그룹이 하나뿐인 제품은 토글 없이 그대로 표시한다.
- **그룹 원본은 시트 `Category Specs.group` 열**이다. `tools/generate-specs.mjs`가 specs.json 각 스펙에 `group`을 넣고 그룹 순서로 정렬한다. 새 스펙 필드를 추가하면 group 열도 반드시 채운다. group이 없는 구 데이터는 index.html/프리렌더의 `specGroupOf` field_id 규칙으로 분류한다(양쪽 동일 코드 `specGroupSectionHtml`).
- 기기 타입명+SmartThings 아이콘 머리말과 텍스트 스케일(본문 17 등)은 그대로 유지한다.

## 2027-01-01 프로토콜 스펙표 공통 골격 (R28)
- **헤더:** 로고 + 프로토콜 이름 + 버전 배지 딱 1곳. 버전은 헤더에만 있다. 본문 행(핵심/접기)에는 버전 필드(protocol_version, *_version, wifi_standard)를 어떤 상태(수집/일반/미공개)로도 다시 넣지 않는다. 전용 버전 필드를 공통 protocol_version보다 우선하고 중복 값은 하나로 합치며, 수집값이 없으면 "버전 미공개" 배지를 단다. BLE는 "BLE 5.0"처럼 표기한다.
- **히어로:** 주파수 대역·송신 출력·안테나 게인·도달거리 게이지(수집값만).
- **핵심 행(접기 밖):** `PC_CORE_ORDER` 고정 순서 — 프로토콜 식별자(manufacturer/model/manufacturer ID, Matter VID/PID, Z-Wave ID, Bluetooth Company ID, 지역 주파수) → 허브 필요/제어 경로/메시·Thread 역할/보더라우터/멀티어드민/브리지/컨트롤러 → 안테나 형식. 데이터의 core 플래그에 의존하지 않고 렌더러가 강제한다.
- **접기:** 나머지 전부 접기 안, `PC_REST_ORDER` 티어(보안→채널→안테나 수→칩셋→인증→배터리 영향→기기 타입/클러스터/Command Classes/GATT 서비스/Appearance→그 외 프로파일 순서). 핵심 행이 없어도 접기 규칙은 동일하다(BLE/LAN/IR 포함 전 프로토콜 동일, 예외 없음).
- **값 표기 통일:** 수집값 그대로, 프로토콜 일반값은 "(일반)", 없으면 "미공개" 점선 칩, 해당 없음은 그 문구 그대로. 항목을 숨기지 않는다.
- **자명한 프로토콜 상식은 쓰지 않는다.** "Zigbee와 동일 802.15.4 라디오" 같은 설명은 보는 사람이 이미 아는 내용이라 넣지 않는다. 값 자체(주파수 수치 등)만 쓰고, 프로토콜 교과서 설명 행/괄호 설명을 만들지 않는다.
- 프로토콜별 차이(식별자 종류, 메시/허브, 보안 등)는 공통 골격 안 지정 위치에만 들어간다. index.html JS와 tools/generate-seo-pages.mjs 프리렌더는 동일 protocolCardHtml을 쓴다.
- **Matter 단독 표기 금지:** Matter는 Matter over Wi-Fi / Matter over Thread로 나눠 표기한다. 허브·컨트롤러(양쪽 전송계층 지원)는 둘 다, Wi-Fi 기기·브리지는 over Wi-Fi, 이미 구분된 제품의 단독 Matter 행은 제거, 네이티브 Matter가 아닌 제품(Tapo T315 등 허브 경유)은 Matter 제거. 근거 없는 제품만 "Matter (전송계층 미확정)"으로 명시한다. 시트 Products/Product Protocols가 원본, 렌더러 `PC_MATTER_TRANSPORT` 맵은 devices.json 재Export 전까지 표시 보정.
- **버전별 기능 차이도 쓴다:** Matter 1.4+ ICD(Intermittently Connected Devices)처럼 버전에서 갈리는 기능은 `icd_support` 필드로 표시한다(일반값 "Matter 1.4+ (제품별)", 제품 수집값 있으면 교체). 온보딩 방식(QR/NFC/설정 코드)은 `onboarding` 핵심 행. NFC/UWB는 프로토콜 카드로 표시하고(스테이션 NFC, SmartTag2 UWB), Aliro(CSA 디지털 키)는 제품이 없어도 프로파일을 예약해 둔다.

## 2027-01-01 카테고리 스펙 실사용 필드 확대 (R29)
- **카테고리 프로파일은 성능 수치만이 아니라 실사용 필드를 포함한다:** 설치(배관·배선·설치 방식·필요 공간), 유지관리(필터 세척·교체 방식·주기), 소모품(리유저블/교체형 여부·교체비), 안전(인증·자동 재가동 안전), 정전 복구. 65타입 신규 필드 344건 추가(Category Specs 1,030→1,374, 그룹 분포 부가기능 90·크기·설치 78·전원·충전 78·성능 35·기본 정보 33·연결 30, group 열 필수).
- **정전 보상 `power_on_behavior`(정전 복구 동작)는 코드·배선 전원 제품 공통 필드**다. 기존 lighting/smart_plug에 더해 25타입에 정의 추가, 배터리 전용 기기에는 넣지 않는다. 같은 의미 필드는 하나로 통일한다(`reusable_filter`→`reusable_filter_type`, `power_outage_recovery`→`power_on_behavior`).
- **값은 공식 근거(매뉴얼·공식 스펙·구매가이드)가 있을 때만 채우고, 근거 없으면 미공개로 남긴다.** 추측·형제 모델 이식 금지, "모델별 상이"는 그대로 표기. 예시 값 29건 반영: 연속배수 4(기존 TRUE/FALSE를 호스 규격 포함 문구로 갱신), 리유저블 필터 방식 8, UV 필터 재생 5, 정전 복구 12(기존 이전상태 7건 갱신+신규 5). Product Specs protocol 열은 비움(카테고리 스펙).
- **커버리지:** 신규 정의 344건 중 값 채워진 슬롯 16/3,295(제품×필드, 기존 mount_type 1 포함). 나머지 값 수집이 다음 배치이며 타입별 공식 근거 수집부터 한다.

## 2027-01-01 제품 이름 프로토콜 표기 (R30)
- **제품 이름(`model_name`)에 괄호로 프로토콜을 붙이지 않는다.** `(Matter over Thread)`, `(Zigbee)`, `(Wi-Fi)`, `(Matter)` 같은 태그 금지. 프로토콜은 카드 프로토콜 칩과 상세 프로토콜별 정보 섹션에서 표시한다.
- 실제 공식/판매 제품명 자체에 프로토콜이 포함된 경우만 유지한다(예: 투야 지그비 스마트 플러그, ThingsOne Wi-Fi 스마트 플러그, Arduino Nano Matter). 기능·역할 설명 괄호(IR 리모컨/블루투스 허브, Matter Bridge, Double Rocker)는 프로토콜 태그가 아니다.
- 2027-01-01 전수 정리: 괄호 프로토콜 67건 중 순수 태그 62건 제거 + 중복 영문명 괄호 1건 + `(WIFI 상시전원형)`→`(상시전원형)` 1건 = 64건. 괄호 없는 프로토콜 포함 이름 102건은 실제 제품명으로 유지.
- **시하스(SiHAS) 통신 옵션 분리:** 하나의 상세페이지에서 통신 옵션으로 팔아도 Zigbee 제품과 Wi-Fi 제품은 엄밀히 다른 제품이므로 항목을 합치지 않고 별도 제품으로 유지한다. 모델 코드의 통신 문자 **Z=Zigbee, W=Wi-Fi**로 구분한다. 공식몰 결합 표기 `W/Z`, `WZ`, `WR/ZR`는 각 항목의 개별 코드(`-Z`/`-W`, `-ZR`/`-WR` 등)로 풀어 `model_name`과 `model_code`에 표시하고, 결합 코드에 통신 문자가 없으면 통신 문자 위치에 Z/W를 넣어 구분한다(예: WCM-300→WCM-300-Z/W, TCM-300→TCM-300-Z/W, SBM-300-RC→SBM-300-ZRC/WRC). 프로토콜 괄호 태그는 붙이지 않는다. 2027-01-01 분리 10쌍(20제품) 적용.
