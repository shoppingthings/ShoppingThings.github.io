# ShoppingThings 사이트 개요 (에이전트 필독)

> 이 문서는 저장소를 처음 여는 사람/AI가 **"이 사이트가 무엇을 하는 곳인지"** 3분 안에 이해하도록 만든 기준 문서입니다.
> 기준일: 2026-12-19 · 카탈로그 `last_updated`: 2026-12-13

## 1. 한 문장 요약

**SmartThings로 스마트홈을 만들려는 사람에게 "어떤 기기를 사야 하는지"와 "그 조합으로 어떤 자동화를 만들 수 있는지"를 방별 체크리스트 + 기기 카탈로그 + Automation Score로 안내하는 정적 PWA 웹사이트입니다.**

- 배포: <https://shoppingthings.github.io/> (GitHub Pages, 저장소 루트가 곧 배포 산출물)
- 주요 언어/문구: 한국어
- 빌드 단계: 없음. `index.html`, `datas/*.json`, `images/`, `js/`를 그대로 서빙합니다.

## 2. 누구를 위해, 무엇을 해결하나

| 사용자 고민 | 사이트의 답 |
| :--- | :--- |
| " 우리 집에 쓰기 좋은 기기가 뭐지? " | 카탈로그에서 카테고리/타입/브랜드/프로토콜/허브 필요 여부/WWST/CleanThings/국가/색상으로 필터링 |
| " 이 기기 살 수 있나? 허브가 더 필요하나? " | 제품 상세에서 `smartthings_support`, `protocols`, `hub_requirements`, 구매 링크 표시 |
| " 어디에 어떻게 놓고 어떤 루틴을 짜지? " | 방(room)별 체크리스트에 기기를 담고, capability 조합으로 자동화 후보와 점수를 계산 |
| " 정리해서 공유하고 싶다 " | 체크리스트를 PNG로 내보내기 (html-to-image CDN) |
| " 이 Vista/갤럭시 폰에서 앱처럼 쓰고 싶다 " | PWA manifest + service worker, 앱 스토어/웹 링크 그리드 |

> ⚠️ 이 사이트는 **자동화 설계 조언/점수화**를 할 뿐, 실제 SmartThings 루틴을 생성하거나 기기를 제어하지 않습니다.

## 3. 화면과 URL 계약

모든 로직은 `index.html`의 인라인 `<script>` 안에 있습니다. 화면은 `switchView()`로 전환하며 URL query가 상태의 진입점입니다.

| 화면 | URL | 역할 | 주요 데이터 |
| :--- | :--- | :--- | :--- |
| 체크리스트 (기본) | `?view=checklist` 또는 `/` | 방 추가 → 기기 검색/추가 → 호환성 확인 → Automation Score → PNG 저장 | `device_types`, `protocols`, `presets`, localStorage |
| 카탈로그 | `?view=catalog` | 제품 카드 그리드, 필터/정렬, 이미지 페이지 | `devices` |
| 제품 상세 | `?iotdevice=<device_id>` (구형 `device`도 허용) | 이미지 갤러리, 배지, 스펙, 커뮤니티 리뷰, 구매처 | `devices[]`, `images/`, `community_reviews`, `purchase_links` |
| 도움말 | `?view=help` | 튜토리얼, 앱 설치 링크, 엣지드라이버 설치 팝업(가이드북 버튼) | `datas/app-store.json`, `js/tutorial-controller.js` |
| 담기 | `?addDevice=<device_id>` | 카탈로그 제품을 방에 담는 picker 열고 query 정리 | `devices[]` |
| 레거시 리다이렉트 | `/device.html?iotdevice=…`, `/device/?iotdevice=…` | 루트의 `?iotdevice=…`로 이동 | 없음 |

브라우저 저장소:

- `shoppingthings:rooms:v10` — 방/기기 체크리스트 상태 (구형 `v9`는 마이그레이션)
- `shoppingthings:theme` — light/dark
- `sessionStorage`는 사용하지 않습니다.
- URL은 전부 `history.replaceState`로 정리됩니다(`pushState` 없음). 즉 뷰 전환은 브라우저 히스토리에 남지 않습니다. 새 라우트를 추가하면 `popstate` 처리도 함께 봐야 합니다.
- 체크리스트 백업 JSON의 `schemaVersion: 10`은 **카탈로그의 `schemaVersion: 3`과 별개**입니다(사용자 데이터 백업 버전).

## 4. 데이터 흐름 (가장 중요)

```mermaid
flowchart LR
  S["Google Sheet<br/>ShoppingThings_Device_Catalog"] -->|"ShoppingThings JSON > Export devices.json<br/>(ExportDevicesJson.gs)"| D["Drive devices.json<br/>다운로드"]
  D --> J["datas/devices.json<br/>(웹 배포용 소스 오브 트루스)"]
  A["datas/app-store.json"] --> W
  I["images/devices/&lt;기기&gt;/*.png|webp|avif"] --> W
  J --> W["index.html :: initializeCatalog()"]
  W --> P["DEVICE_PROFILE / CAPABILITY_MAP /<br/>DEVICE_SYNONYM_DICTIONARY / CATALOG_DEVICES"]
  P --> C["체크리스트 자동완성·별칭 인식"]
  P --> K["카탈로그 필터·제품 상세"]
  P --> O["AutomationAnalyzer / AUTOMATION_RULES"]
  W --> L["localStorage rooms/theme"]
```

즉, **카탈로그의 진짜 원본은 Google Sheets이고 `datas/devices.json`은 그 내보내기 산출물입니다.**
`ExportDevicesJson.gs`는 검증을 통과한 JSON을 Drive에 만들고(다음 내보내기는 같은 파일 갱신), 사용자가 받아 `datas/devices.json`에 덮어쓴 뒤 배포합니다.

시트 구조(탭): `Start Here`, `Devices`, `Capabilities`, `Aliases`, `Protocols`, `Presets`, `Products`, `Product Protocols`, `Hub Requirements`, `Product Capabilities`, `Community Reviews`, `Purchase Links`, `Category Specs`.
`syncCurrentCatalogSnapshot()` 메뉴는 Apps Script에 박힌 현재 스냅샷(제품 4개 + 리뷰 3개)을 Products/Community Reviews에 upsert합니다.

## 5. `devices.json` 데이터 모델

최상위 (schemaVersion **3**, 현재 2026-12-13 스냅샷 기준):

| 키 | 타입 | 개수 | 역할 |
| :--- | :--- | ---: | :--- |
| `schemaVersion` | number | `3` | 웹은 2도 읽지만 파이프라인은 3만 배포 |
| `last_updated` | `YYYY-MM-DD` | — | 카탈로그 상단 "마지막 업데이트" |
| `device_types` | array | 79 | **기기 종류/프로필** (id, name, category, icon, capabilities, aliases) |
| `protocols` | string[] | 10 | 허용 프로토콜 마스터 |
| `presets` | array | 16 | 입문 세트 (name, deviceId, device, protocol, qty) |
| `devices` | array | 138 | **실제 제품** (brand + model_name + 아래 상세) |

제품 138개 중 커뮤니티 리뷰는 199건(31개 제품), 구매 링크는 136건입니다. `capabilities`와 `category_specs`는 현재 모든 제품이 빈 값입니다.

### 5.1 `device_types[]` vs `devices[]` (헷갈리기 쉬움)

- `device_types[]` = `light`, `aircon`, `robot_vacuum` 같은 **추상 기기 종류**.
  - 자동완성 이름, `aliases`(예: "공청기" → air_purifier), `capabilities`(예: `sensor_air`, `light`)를 제공합니다.
  - **Automation Score는 이쪽 `capabilities`를 읽습니다.**
- `devices[]` = `SmartThings Hub V3`, `갤럭시 홈 미니` 같은 **구매 가능한 제품**.
  - `device_type_ids`로 위 프로필에 연결되고, 카탈로그 카드/상세를 만듭니다.
  - 현재 `devices[].capabilities`는 비어 있습니다(제품 수준 capability는 아직 미사용).

### 5.2 제품(`devices[]`) 주요 필드

| 필드 | 의미 |
| :--- | :--- |
| `device_id` | 제품 PK. 소문자/숫자/밑줄. URL `?iotdevice=` 값 |
| `device_type_ids` | 연결된 기기 종류 id 배열 |
| `brand`, `model_name`, `model_code`, `category`, `country`, `colors[]` | 카드/상세/필터 표시 |
| `images[]` | `images/devices/...` 상대경로 배열 (없으면 `images/icons/deviceprofiles/<icon>.png` 폴백) |
| `protocols`, `local_protocols`, `cloud_protocols` | 통신 방식. 로컬/클라우드 분리 표시 |
| `smartthings_support` | `status`(`official_wwst` / `community_edge_driver`), `driver_type`, `requires_hub`, `hub_requirements[]` |
| `clean_things` | `grade`(`CleanThings` / `SpeciousThings`), `verified_date`, `reason_note`, `reference_url` |
| `capabilities` | 제품 수준 capability (현재 비어 있음, 예약 필드) |
| `community_reviews[]` | 갤러리/커뮤니티 글. source/title/url/author/published_at/image/카운트 |
| `purchase_links[]` | store/url/price_krw/in_stock |
| `category_specs` | 카테고리별 스펙 key-value JSON (현재 비어 있음, 상세에서 자동 렌더) |

## 6. 도메인 용어 사전

| 용어 | 의미 |
| :--- | :--- |
| **WWST** | Works with SmartThings. `official_wwst`는 공식 인증 배지를 표시 |
| **Community Edge Driver** | 커뮤니티 드라이버 기반 연동. 공식 배지 대신 상태 텍스트로 표시 |
| **CleanThings / SpeciousThings** | 사이트 자체 호환성 등급 배지. 광고성 "지원"과 실제 연동을 구분하려는 장치 |
| **Matter / Thread / Zigbee / Z-Wave / LAN / Wi-Fi / Bluetooth / Galaxy Find Network** | 카탈로그 프로토콜 값. `Matter over Thread`, `Matter over Wi-Fi`도 별도 값으로 존재 |
| **로컬 vs 클라우드** | `local_protocols`(허브/로컬 직접 연동)와 `cloud_protocols`(클라우드 경유) 분리 |
| **requires_hub / hub_requirements** | 허브 필요 여부와 어떤 프로토콜용 허브가 필요한지 |
| **capability** | 자동화 엔진이 읽는 기능 토큰: `light`, `switch`, `sensor_motion`, `sensor_air`, `hvac`, `doorlock`, `camera`, `energy_monitor`, `hub_zigbee`, `hub_thread`, `hub_zwave` 등 |
| **preset** | "필립스 휴 입문 세트"처럼 함께 사면 좋은 묶음 |
| **Automation Score** | 0~100 점수. 허브 보유/프로토콜 조합/capability 커버리지/빈 방 등으로 가감. 실제 루틴 실행과 무관 |

`AUTOMATION_RULES`에는 **28개 룰**이 하드코딩되어 있습니다. 예: 자동불, 기상불, 브리핑, 인공지능 청정, 후드, 센서등, 청소, 수면등, 일괄소등, 하루조명, 뮤직싱크, PC, 커튼, 냉방, 환기, 공기조화, 취침, 정전보상, 소방, AI 절약, 전기절약, 스마트폰 알림, 중문, 에어컨 송풍, 난방, 자바라.

`clean_things.grade`는 UI에서 `InfectedThings`까지 처리할 수 있지만 현재 데이터에는 `CleanThings` 101건과 `SpeciousThings` 16건만 있습니다.

## 7. 이미지 규칙

- **제품 이미지 원칙:** 제조사 공식 사이트의 **고해상도** 이미지를 저장합니다(투명 PNG 우선, JPG 허용). 삼성닷컴은 지원하는 모든 이미지를 받습니다. 상세 절차는 [`docs/image-sourcing.md`](./docs/image-sourcing.md).
- 저장 위치: `images/devices/<기기별 하위 폴더>/<파일>.png|webp|avif` (기기마다 하위 폴더 1개)
  - 예: `images/devices/smartthings hub v3/SmartThings V3 Korea.png`
  - 폴더명에 공백이 있을 수 있습니다(경로를 문자열로 다루므로 따옴표/인코딩에 주의).
- 시트 `Products.images`는 `;`로 구분된 상대경로입니다. Export 시 배열로 변환됩니다.
- 기기 종류 아이콘 폴백: `images/icons/deviceprofiles/<icon>.png` → `.webp`
- 기타: `images/icons/store/`, `images/icons/protocols/`, `images/badges/`, `images/icons/general/`
- 커뮤니티 리뷰 `image`는 외부 URL일 수 있습니다(제품 이미지 규칙과 별개).
- 참조 경로 332개 중 일부에 공백이 있습니다(예: `images/devices/smartthings hub v3/...`). JSON 문자열과 실제 파일명을 정확히 일치시키세요.
- 감사 하네스는 `.jpg/.jpeg/.gif`와 미참조 파일을 **경고**로 표시합니다. 현재 디스크에 JPG 53개가 있고, 미참조 파일 2개가 경고로 잡힙니다. 규칙 변경 의도가 없으면 경고를 확인용으로만 씁니다.

## 8. 기술 스택 & 배포 제약

- 정적 HTML/CSS/JS. 번들러·프레임워크·npm 의존성 없음.
- Tailwind CDN + `index.html` 인라인 `tailwind.config`, Noto Sans KR / SamsungSharpSans 로컬 폰트.
- `html-to-image` CDN으로 PNG 내보내기.
- PWA: `manifest.json`, `service-worker.js`, `robots.txt`, `sitemap.xml`. Service Worker는 `shoppingthings-cache-v8`로 `/`, `index.html`, `datas/devices.json`, CDN 등을 **cache-first**로 캐시하므로 데이터 변경 후엔 하드 리프레시가 필요할 수 있습니다. `manifest.json`은 512px PNG 한 장을 192/512/maskable로 모두 선언합니다.
- `google5d7d87f8d3f02ff1.html`은 Search Console 소유 확인용 파일입니다.
- GitHub Pages: 루트 전체가 배포 대상. 커밋/푸시하면 반영됩니다.
- 이 로컬 환경에는 `git` CLI가 없고 Node 18 / npm 9만 있습니다. 하네스는 npm 설치 없이 동작합니다.
- `index.html`이 정본입니다. `index_1.html`, `index 261206.html`는 과거 스냅샷, `device.html`과 `device/index.html`은 리다이렉트입니다.
- **`js/tutorial-controller.js`, `js/export-service.js`는 현재 HTML에서 로드되지 않습니다.** 실제 동작은 `index.html`의 인라인 `TutorialController`(6단계)와 `exportToPNG()`입니다. 두 파일은 이전 버전 프로토타입이므로 수정해도 화면에 반영되지 않습니다.
- UI는 One UI 디자인 시스템을 따릅니다. `one-ui-components.md`는 있으나 `claude.md`(`CLAUDE.md`)와 컴포넌트 문서가 가리키는 `one-ui-design-system.md`는 현재 없습니다(토큰 문서 누락).

## 9. 안전한 수정 원칙

1. **카탈로그 데이터는 시트가 원본**입니다. `datas/devices.json`을 직접 손으로 고치고 끝내지 마세요. 시트 수정 → Apps Script 내보내기 → 파일 덮어쓰기 → 검증 순서를 지킵니다.
2. 스키마를 바꾸면 `ExportDevicesJson.gs`(생성/검증), `dev-harness/scripts/validate-catalog.mjs`(로컬 검증), `index.html initializeCatalog()`(웹 호환성)을 **함께** 봐야 합니다.
3. UI 수정은 `index.html` 인라인 스크립트/스타일이 기본입니다. `js/*.js`는 현재 로드되지 않는 이전 버전 프로토타입이므로, 이를 고쳐서는 화면이 바뀌지 않습니다.
4. 한국어 문구와 One UI 컴포넌트 규칙을 유지합니다. `Legacy / 비권장` 컴포넌트는 새 화면에 쓰지 않습니다.
5. 이미지 추가 시 폴더 + 파일 + 시트 경로 + 내보내기까지 한 묶음으로 처리합니다.
6. 작업 종료 전 `dev-harness`에서 `npm run doctor`를 실행합니다.

## 10. 빠른 시작 (하네스 폴더에서)

```powershell
cd dev-harness
npm run doctor        # 카탈로그 + 이미지 + 정적 구조 전체 검사
npm run dev           # http://localhost:4173/ 로컬 미리보기
npm run validate      # devices.json만 검증
npm run audit:images  # 이미지 참조/디스크 대조만
npm run check         # 정적 파일 구조만
```

자세한 절차는 [`workflows.md`](./docs/workflows.md), 필드 규칙은 [`data-schema.md`](./docs/data-schema.md), 에이전트 행동 수칙은 [`AGENTS.md`](./AGENTS.md)를 참고하세요.


## 11. 2026-12-31 SEO·프로토콜·capability 구조

- 상세페이지 대표 URL은 `device/<id>.html`이며 내부링크·canonical·og·JSON-LD가 모두 이를 가리킨다. 정적 페이지는 `tools/generate-seo-pages.mjs`가 index.html 셸에 제품 본문을 프리렌더해 생성하고, sitemap.xml은 홈+device 페이지 전체를 lastmod와 함께 담는다(`?view=catalog` 같은 쿼리 URL 제외).
- 프로토콜별 정보는 상세페이지 "프로토콜별 정보" 섹션에 프로토콜마다 카드 1개로 표시한다. 정의는 `datas/protocol-profiles.json`(12종 185필드: 식별자·버전·주파수/채널·안테나 형식/게인/수·송신출력·도달거리·메시 역할·허브 필요·로컬/클라우드·보안·칩셋·인증·배터리 영향), 제품별 값은 `datas/specs.json`의 protocols 그룹이며 시트 Product Specs의 `protocol` 열이 원본이다. 전체 항목 표시, 없으면 미공개(점선 칩), 일반값은 "(일반)", Matter 안테나는 해당 없음. 2026-12-31 재디자인으로 헤더 로고(크게, 흰 타일)+버전 배지(수집된 *_version/wifi_standard), 주파수 스펙트럼 칩, 송신출력·게인·도달거리 바를 히어로로 올리고 핵심 행만 펼친다. Protocol Specs 185필드(zigbee/matter/thread 버전 필드 추가)와 Product Specs 버전·Wi-Fi 표준 49행/34제품이 시트 원본이며, `tools/generate-specs.mjs` 재생성으로 specs.json/protocol-profiles.json에 반영한다(typical/core/na 보존). 용어는 허브/라우터(중계)/말단 기기로 통일하고 코디네이터·엔드디바이스 표기는 쓰지 않는다. 시트 서식 폴리싱(헤더·고정 행·필터·상태 색상) 완료 상태도 이 구조의 일부다.
- capability는 시트 Product Capabilities가 원본이고 우선순위는 실측 > Edge fingerprint > WWST > type_profile 상속(예상 표시)이다. 2026-12-31 기준 실측 22제품, fingerprint 54제품, 상속 잔존 423제품.
- 안테나·무선 값은 FCC 시험보고서 등 1차 출처로 수집하며 FCC ID 자체는 표시하지 않는다. 대표 25종 수집 완료, 나머지는 배치로 계속 채운다.

## 2026-12-31 지적 전수 수정 (프로토콜 소팅·ID 노출·스펙 위생·전원·Edge 확대)

- **프로토콜 소팅 전역 통일: Zigbee > Z-Wave > Wi-Fi > Matter > Thread > 기타(Bluetooth > LAN > Galaxy Find Network > HCA > IR).** Matter over Wi-Fi/Thread는 Matter 순위에 둔다. 카드·칩·필터·상세·프리렌더 나열·specs 그룹·protocol-profiles 키·시트 Protocols/Protocol Specs 그룹·devices.json protocols 배열/마스터 목록 모두 같은 순서. 시트 Classification Rules R25에 기록. (원인: 카드 정렬 누락으로 멀티프로토콜 237개 중 112개 위반)
- **ID 기본 노출:** Zigbee manufacturer/model/manufacturer ID, Matter vendor/product ID, Z-Wave manufacturer/product type/product ID, Bluetooth company ID는 접기 밖 핵심 행 맨 앞에 표시한다(generate-specs CORE_ID_FIELDS 강제, protocolCardHtml ID 우선 정렬). 프리렌더 SKIP은 fcc_id만 남긴다.
- **플랫폼 기능 필드 삭제:** ai_automation/local_execution/local_control/local_automation(일괄 TRUE, 플랫폼 기능)은 값·정의 모두 삭제. 멀티 어드민은 Matter 프로토콜 속성(multi_admin, Matter/Matter over Thread/Wi-Fi 정의)으로 이동. 죽은 카테고리 정의 matter_bridge/matter_controller/thread_border_router/zwave_support와 protocols/supported_protocol 중복 정의 삭제(값은 프로토콜 등록으로 이관 후 삭제).
- **"없음" 뭉개기 금지(R26):** socket 없음→일체형, actuator 없음→해당없음, 방수등급 미공개는 행 비움, 냉각은 팬/팬리스(자연대류) 정확 표기. SmartThings Station은 공식 매뉴얼상 팬이 있어 cooling_type=팬, fan_cooling=TRUE.
- **전원/충전 공통 필드 8종:** power_input_port, charging_standard, input_voltage_current, adapter_spec, adapter_included, cable_included, usb_output, wireless_charge_power. 공식 스펙 근거 있는 값만 채우고 없으면 미공개. 기존 input_port/usb_connector/usb_c_pd는 공통 필드로 이관.
- **한정 기기 수 분리:** max_zigbee_devices(Hub V4 150), max_lights(Hue Bridge Pro 150+)처럼 라벨을 정확히 쓴다. max_devices에 한정 수치를 넣지 않는다.
- **Edge 확대:** Matter label 확정 매칭 24제품 vendor/product ID+프로파일 capability, Hue LAN 드라이버 30제품 프로파일 capability, edge_profile/edge_components/edge_preferences 스펙 기록. real_device 보유 제품 capability는 교체하지 않는다. 형제모델 추정 금지 유지.
- **시트↔devices.json:** 시트가 원본. JSON에만 있던 프로토콜 173건 중 근거 확인 4건만 시트 반영, 169건은 JSON에서 제거(전송계층/일반명 중복 10, 커미셔닝 Bluetooth 3, 근거 없음/반대 프로토콜 156). 스펙행 이관 포함 시트 신규 프로토콜 등록 36건.

## 12. 2026-12-31 상세페이지 구조·디자인

- 프로토콜별 정보는 아이콘 버튼만 먼저 보이고 클릭하면 해당 카드가 펼쳐진다(한 번에 하나). 프리렌더도 같은 마크업이며 패널 본문은 HTML에 그대로 들어간다.
- 텍스트 스케일: display 40/32, 섹션 22, 소제목 19, 본문/라벨/값 17, 보조 15, 캡션 13으로 통일한다.
- 제품 스펙 섹션 머리에 기기 타입명과 SmartThings 기기 타입 아이콘을 표시한다. 제품 데이터에는 capability 행을 두지 않는다(기능 섹션과 중복).
- 삼성 충전 표준은 `samsung_charging_standard` 필드(한글명+영문명/버전+최대W+입력/출력)로 표시한다.
- 표준/규격 구분: 방식/명세는 표준(삼성 충전 표준·Wi-Fi 표준·충전 표준), 물리 형상·치수는 규격(소켓/플러그/어댑터/설치 규격). R27 참조.
- 디자인 스타일은 원래 모습(그라데이션·글래스·칩·마퀴·둥근 반경 등)을 유지한다. 2027-01-01 사용자 정정으로 슬롭 지적은 폰트 사용법 한정이며, 폰트는 Pretendard Variable + 굵기 400/600/700 세 단계로 쓴다. 상세는 AGENTS.md 2026-12-31 절.

## 제품 스펙 그룹 (2027-01-01)
상세페이지 제품 스펙은 기본 정보/성능/전원·충전/연결/크기·설치/부가기능 그룹 아이콘 토글로 나눠 보인다(프로토콜 토글과 같은 패턴, 첫 그룹 기본 펼침). 그룹 원본은 시트 Category Specs.group 열, specs.json의 group 필드로 내려온다.
