# `datas/devices.json` 상세 계약

이 문서는 `tools/google-sheets/ExportDevicesJson.gs`가 만들어내는 JSON 형태와, `dev-harness/scripts/validate-catalog.mjs`가 검사하는 규칙을 함께 정리합니다.
현재 버전: **schemaVersion 3** (웹은 2도 읽을 수 있지만 새 작업은 3만 사용).

## 최상위

| 키 | 타입 | 필수 | 규칙 |
| :--- | :--- | :---: | :--- |
| `schemaVersion` | number | ✓ | `3`. 변경 시 Apps Script · 웹 · 하네스 · 문서 동시 수정 |
| `last_updated` | string | ✓ | `YYYY-MM-DD`. 시트 Start Here!B3 수동 입력값을 Export가 그대로 복사하므로, Export 전에 B3를 오늘 날짜로 갱신할 것. 90일 초과 시 하네스가 경고 |
| `device_types` | array | ✓ | 하나 이상. 기기 종류/프로필 |
| `protocols` | string[] | ✓ | 하나 이상. 대소문자 무시 중복 금지 |
| `presets` | array | ✓ | 빈 배열 가능 |
| `devices` | array | ✓ (v3) | 제품 목록. 빈 배열 가능하지만 실제로는 비우지 않음 |

## `device_types[]` — 기기 종류/프로필

| 필드 | 타입 | 규칙 | 예 |
| :--- | :--- | :--- | :--- |
| `id` | string | `^[a-z0-9_]+$`, 중복 금지 | `air_purifier` |
| `name` | string | 비어 있지 않음, 중복 금지(대소문자 무시) | `공기청정기` |
| `category` | string | 비어 있지 않음 | `에어케어 가전` |
| `icon` | string | `^[a-z0-9_]+$`, `images/icons/deviceprofiles/<icon>.png` 폴백과 연결 | `air_purifier` |
| `capabilities` | string[] | 문자열 배열. 자동화 엔진이 읽음 | `["sensor_air"]` |
| `aliases` | string[] | 문자열 배열. 다른 기기의 정식 `name`과 충돌 금지, 별칭 소유자 유일 | `["공청기"]` |

## `protocols`

현재 값(10개): `Bluetooth`, `Galaxy Find Network`, `LAN`, `Matter`, `Matter over Thread`, `Matter over Wi-Fi`, `Thread`, `Wi-Fi`, `Z-Wave`, `Zigbee`.

웹은 표시용으로 ` (Local)` / ` (Cloud)` 접미사를 제거해 비교하지만, **시트/JSON은 마스터 목록의 정확한 값**을 써야 합니다.

## `presets[]`

| 필드 | 타입 | 규칙 |
| :--- | :--- | :--- |
| `name` | string | 비어 있지 않음 |
| `deviceId` | string | `device_types[].id`에 존재 |
| `device` | string | 정식 `name` 또는 그 기기의 `alias`. `deviceId`와 소유자가 일치해야 함 |
| `protocol` | string | `protocols`에 존재 |
| `qty` | number | 1~99 정수 |

## `devices[]` — 실제 제품

### 기본 정보

| 필드 | 타입 | 규칙 |
| :--- | :--- | :--- |
| `device_id` | string | `^[a-z0-9_]+$`, 제품 간 중복 금지, URL `?iotdevice=`에 사용 |
| `device_type_ids` | string[] | 하나 이상. 모두 `device_types[].id`에 존재 |
| `brand` / `model_name` | string | 필수 |
| `category` | string | 필수. 연결된 `device_type_ids` 중 하나의 `category`와 일치 |
| `country` | string? | 예: `South Korea`, `Canada`, `China`, `Netherlands` |
| `images` | string[]? | 전부 `images/`로 시작. 관례는 `images/devices/<폴더>/<파일>` |
| `protocols` | string[] | `protocols` 마스터에 존재 |
| `local_protocols` / `cloud_protocols` | string[]? | `protocols`의 부분집합인 것이 이상적 |
| `model_code` | string? | 예: `IM6001-V3P01`. 색상 배리언트가 있으면 스마트싱스 스테이션(`EP-P9500`)처럼 **공통 베이스 코드**만 적고, 색상별 전체 코드는 `colors[].model_code`에 적습니다. `A / B / C`처럼 슬래시로 나열하지 않습니다 |
| `colors` | array? | `{ name: string, hex: "#RRGGBB", model_code?: string, image?: string }`. 시트 `Products.colors_json`에 같은 형태로 입력합니다 |

### 색상 배리언트 (`colors`)

- 같은 세대 색상 배리언트는 항목을 나누지 않고 한 항목의 `colors`로 묶습니다. 제품 이름에 색상을 넣지 않습니다.
- `colors[].model_code`: 그 색상의 전체 모델코드. 기기 카드·상세는 선택된 색상의 코드 하나만 표시합니다(기본 첫 색상).
- `colors[].image`: 그 색상의 대표 썸네일 경로(`images/devices/<기기 폴더>/<파일>`). 카드·상세에서 색상을 누르면 썸네일이 이 이미지로 바뀝니다. 색상별 파일은 같은 기기 폴더 안에 두고 파일명에 색상을 구분할 수 있게 합니다(예: `<device_id>_black.png`). 폴더를 색상별로 나눠도 되지만 경로는 `colors[].image`에 명시합니다.
- `colors[].image`가 없으면 썸네일은 바뀌지 않습니다. 단, `images` 개수와 `colors` 개수가 같으면 순서대로 대응하는 것으로 보고 그 이미지를 씁니다(과도기 규칙 — 새 데이터는 `image`를 명시하세요).

### `smartthings_support`

| 필드 | 타입 | 규칙 |
| :--- | :--- | :--- |
| `status` | string? | 관측값: `official_wwst`, `community_edge_driver` |
| `driver_type` | string? | **Deprecated(호환용).** 새 데이터는 `connection_type`을 씁니다. 기존 값: `Stock Edge Driver`, `SiHAS Edge Driver`, `Cloud-to-Cloud`, `Direct-connected`, `Matter` — 내보내기 시 `connection_type`으로 변환되고 JSON에는 포함되지 않습니다 |
| `connection_type` | string? | SmartThings 기기 분류. 값: `Direct Connected Device`, `Hub Connected Device`, `Cloud Connected Device`, `Mobile Connected Device`. 여러 값은 `;`로 구분(예: `Hub Connected Device;Cloud Connected Device`). 없으면 `index.html`이 기존 `driver_type`/`requires_hub`/status로 추정 표시 |
| `requires_hub` | boolean | 필수. `true`면 `protocols`가 비어 있으면 안 됨 |
| `hub_requirements` | string[] | 요구 프로토콜. 반드시 해당 제품의 `protocols`에 포함 |
| `edge_driver_invite_url` | string? | 엣지드라이버 채널 초대 링크(`http(s)`). 없으면 `index.html`이 드라이버 종류/브랜드에 따라 기본 채널을 사용 |
| `edge_driver_docs_url` | string? | 엣지드라이버 정보/문서 링크(`http(s)`). 없으면 `index.html`이 SmartThings 개발자 문서 또는 SiHAS 공식 안내를 사용 |

### `clean_things` (선택)

| 필드 | 타입 | 규칙 |
| :--- | :--- | :--- |
| `grade` | string? | 관측값: `CleanThings`, `SpeciousThings` |
| `verified_date` | string? | `YYYY-MM-DD` |
| `reason_note` / `reference_url` | string? | `reference_url`은 http(s) |

### `community_reviews[]`

`source`, `title`, `url`(http(s)) 필수. 선택: `author`, `author_type`, `published_at`(`YYYY-MM-DDTHH:mm:ss±HH:mm`), `published_date`(`YYYY-MM-DD`), `image`, `comment_count`, `like_count`.
현재 관측값: `source = smartthings_gallery`, `author_type = general`.

### `capabilities` (제품 수준)

문자열 배열. 현재 모든 제품이 빈 배열입니다. 자동화 점수는 이 필드가 아니라 `device_types[].capabilities`를 사용합니다.

### `purchase_links[]`

`store`(필수), `url`(http(s), 필수), `price_krw`(0 이상 숫자, 선택), `in_stock`(boolean, 필수).
현재 관측 store: `삼성닷컴`, `시하스 공식몰`.

### `category_specs`

임의의 JSON 객체. key 비어 있으면 안 되고 중복 key 금지. 현재는 `{}`이지만 제품 상세에서 자동으로 섹션 렌더링됩니다.

## capability 토큰 (현재 `device_types`에서 관측)

`audio_out`, `camera`, `clean`, `cooktop`, `doorlock`, `energy_monitor`, `hood`, `hub`, `hub_thread`, `hub_zigbee`, `hub_zwave`, `hvac`, `light`, `robot_cleaner`, `sensor_air`, `sensor_contact`, `sensor_motion`, `sensor_presence`, `sensor_temp`, `smart_plug`, `speaker`, `switch`, `vacuum`, `ventilation`, `volume`.

자동화 엔진 코드에는 위 외에 `sensor`, `air_purifier`, `fan`, `power` 같은 토큰도 등장합니다. 새 토큰을 추가할 때는 `AUTOMATION_RULES`의 기대값과 함께 확인하세요.

## 검증 규칙 대응표

| 시트/Apps Script 검증 | 하네스 검사 |
| :--- | :--- |
| Devices id/name/category/icon 형식·중복 | `validate-catalog.mjs` `device_types` 섹션 |
| Capabilities/Aliases 존재·충돌 | 동일 (별칭 소유자 추적) |
| Protocols 중복 | `protocolSet` |
| Presets deviceId/protocol/qty | `presets` 섹션 |
| Products 필수값·category 일치·날짜·URL | `devices` 섹션 |
| `images`가 `images/` 상대경로 | + `images/devices/` 관례 경고, 파일 존재 확인 |
| requires_hub / hub_requirements 정합성 | 동일 |
| Community Reviews / Purchase Links / Category Specs | 동일 |
| JSON 파일 크기/내보내기 자체 | 하네스는 다운로드 후 로컬 파일만 검사 |

> Apps Script는 **생성 시점** 검증, 하네스는 **배포 직전** 검증입니다. 둘 다 통과해야 합니다.

## 레거시 schema 2

웹 `initializeCatalog()`는 `schemaVersion === 2`일 때 `catalog.devices`를 기기 종류로, `catalog.products`를 제품으로 읽습니다.
하네스는 현재 파이프라인 기준으로 **3만 허용**합니다. 과거 데이터를 복원해야 하면 하네스 검사를 우회하지 말고, 3으로 마이그레이션하는 절차를 먼저 진행하세요.

## `datas/automation-rules.json`

자동화 프리셋·점수·규칙 엔진 설정입니다. `schemaVersion`은 현재 2이며, 원본은 **`ShoppingThings_Automation_Rules` 스프레드시트**(ID `108mJeNvJiX4wya31MKTRTZfpwZXAfwwSJn94FauDYok`)입니다. 내보내기는 `tools/google-sheets/ExportAutomationRules.gs`의 `exportAutomationRulesJson()`이 담당합니다.

| 시트 탭 | 필드 | JSON 위치 |
| :--- | :--- | :--- |
| `Base Scores` | `key`, `score` 또는 `value_json` | `baseScores` |
| `Hub Rules` | `code`, `protocol`, `requiredHub`, `severity`, `impact`, `message` | `hubRules` |
| `Room Rules` | `code`, `severity`, `impact`, `message` | `roomRules` |
| `Automation Presets` | `id`, `name`, `coverageKey`, `primaryCaps`, `triggerCaps`, `passCode`, `passMessage`, `failCode`, `failImpact`, `failMessage` | `automationPresets` |
| `Automation Rules` | `id`, `name`, `icon`, `desc`, `groups_json` | `engineRules` |

- `primaryCaps`/`triggerCaps`는 `;` 또는 `,`로 구분합니다.
- `groups_json`은 규칙 매칭 그룹 배열입니다: `caps`, `capPrefixes`, `deviceIncludes`, `capMatch(any/all)`, `deviceMatch(any/all)`, `min`.
- `index.html`은 이 JSON을 읽어 `AUTOMATION_RULES`와 점수 분석기를 구성합니다. JSON이 없거나 비어 있으면 인라인 fallback을 사용합니다.
- 시트 탭/누락 컬럼은 Apps Script `setupAutomationSheets()`로 만들 수 있습니다.

> 사용자 체크리스트를 PNG/JSON으로 백업할 때 나오는 `schemaVersion: 10`는 **브라우저 localStorage 백업 버전**입니다. 카탈로그 JSON 버전과 아무 관계가 없으므로 혼동하지 마세요.
