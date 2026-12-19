# 신제품 추가 체크리스트

복사해서 제품별 이슈/PR 본문에 붙여 넣으세요.

## 기본 정보

- [ ] `device_id`: `^[a-z0-9_]+$`
- [ ] 연결할 `device_type_ids` (없으면 `Devices` 탭에 종류 먼저 추가)
- [ ] `brand` / `model_name` / `category` / `country` / `model_code`
- [ ] `protocols` / `local_protocols` / `cloud_protocols`
- [ ] `requires_hub` / `hub_requirements`

## 이미지

- [ ] 삼성닷컴 고해상도 + 투명 배경 원본 사용
- [ ] `images/devices/<제품 폴더>/`에 저장 (폴더 하나, 파일 여러 개 가능)
- [ ] `Products.images`에 `images/devices/...` 상대경로를 `;`로 구분해 입력
- [ ] `npm run audit:images`에서 새 이미지가 참조되는지 확인

## 연동 정보

- [ ] `smartthings_support.status` (`official_wwst` / `community_edge_driver`)
- [ ] `driver_type`, `requires_hub`, `hub_requirements`
- [ ] `clean_things.grade` (`CleanThings` / `SpeciousThings`)
- [ ] `community_reviews[]` (source/title/url)
- [ ] `purchase_links[]` (store/url/price_krw/in_stock)
- [ ] `category_specs` (해당 카테고리 스펙이 있다면)

## 내보내기 & 검증

- [ ] 시트 메뉴 `ShoppingThings JSON > Export devices.json` 실행
- [ ] 다운로드 파일을 `datas/devices.json`에 덮어쓰기
- [ ] `npm run doctor` → 오류 0
- [ ] `npm run dev` → `?view=catalog` 카드 확인
- [ ] `?iotdevice=<device_id>` 상세 확인 (이미지/배지/리뷰/구매 링크)
- [ ] 사용자에게 푸시 요청 → 실서비스 확인
