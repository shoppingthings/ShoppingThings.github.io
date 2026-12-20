/**
 * ShoppingThings 자동화 시트의 초기 스냅샷.
 *
 * 이 파일이 만드는 JSON은 "지금 사이트 엔진과 같은 결과"를 내는 시작 데이터입니다.
 * 구글 시트를 채운 뒤에는 시트가 원본이고, datas/automation-rules.json은 내보내기 산출물입니다.
 * 시트를 되돌릴 때만 이 스크립트를 다시 실행하세요.
 *
 *   node tools/google-sheets/automation-snapshot.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const caps = (list, minCount = 1, capMode = 'any') => ({ match: 'all', capMode, caps: list, minCount });
const capsAll = (list, minCount = 1) => caps(list, minCount, 'all');
const capsPrefix = (list, minCount = 1) => caps(list, minCount, 'prefix');
const names = (list, nameMode = 'includes', minCount = 1) => ({ match: 'all', nameMode, nameTerms: list, minCount });
const both = (capList, nameList, nameMode = 'equals') => ({
  match: 'all', capMode: 'any', caps: capList, nameMode, nameTerms: nameList, minCount: 1,
});
const either = (capList, nameList) => ({
  match: 'any', capMode: 'any', caps: capList, nameMode: 'includes', nameTerms: nameList, minCount: 1,
});

const rule = (id, name, icon, desc, groups) => ({ id, name, icon, desc, groups });

export const AUTOMATION_SNAPSHOT = {
  schemaVersion: 2,
  last_updated: '2026-12-20',
  baseScores: { default: 20, hub1: 50, hub2Plus: 60 },
  scoreBands: [
    { minScore: 100, status: '최적', color: '#008DF7', message: '완벽한 스마트홈입니다!' },
    { minScore: 66, status: '양호', color: '#22c55e', message: '훌륭한 구성입니다.' },
    { minScore: 33, status: '경고', color: '#F97316', message: '제안 항목을 확인해보세요.' },
    { minScore: -999999, status: '위험', color: '#EF4444', message: '제안 항목을 확인해보세요.' },
  ],
  hubCapabilities: [
    { source: 'capability', match: 'hub_zigbee', hubType: 'Zigbee' },
    { source: 'capability', match: 'hub_thread', hubType: 'Thread' },
    { source: 'capability', match: 'hub_zwave', hubType: 'Z-Wave' },
    { source: 'protocol', match: 'wi-fi', hubType: 'Wi-Fi' },
    { source: 'protocol', match: 'matter', hubType: 'Wi-Fi' },
  ],
  hubRules: [
    { code: 'ZIGBEE_NO_HUB', protocol: 'zigbee', requiredHub: 'Zigbee', severity: 'critical', impact: -50, message: 'Zigbee 기기가 있지만 허브가 없습니다.' },
    { code: 'ZWAVE_NO_HUB', protocol: 'z-wave', requiredHub: 'Z-Wave', severity: 'critical', impact: -50, message: 'Z-Wave 기기가 있지만 허브가 없습니다.' },
    { code: 'THREAD_NO_HUB', protocol: 'thread', requiredHub: 'Thread', severity: 'critical', impact: -45, message: 'Thread 기기를 위한 허브가 필요합니다.' },
  ],
  roomRules: [
    { code: 'ALL_ROOMS_EMPTY', severity: 'critical', impact: -40, message: '모든 방이 비어있습니다. 기기를 추가하세요.' },
    { code: 'ROOM_EMPTY', severity: 'minor', impact: -3, message: "'{room}' 방이 비어있습니다." },
    { code: 'HUB_PRESENT_ZIGBEE', severity: 'major', impact: 20, message: 'Zigbee 허브 보유' },
    { code: 'HUB_PRESENT_THREAD', severity: 'major', impact: 20, message: 'Thread 허브 보유' },
    { code: 'HUB_PRESENT_ZWAVE', severity: 'major', impact: 20, message: 'Z-Wave 허브 보유' },
    { code: 'HUB_IN_SAME_ROOM', severity: 'minor', impact: 6, message: '허브가 기기와 같은 공간에 배치됨' },
    { code: 'MULTI_HUB_NETWORK', severity: 'major', impact: 10, message: '멀티 허브 네트워크 구성' },
  ],
  hubPresence: [
    { hubType: 'Zigbee', code: 'HUB_PRESENT_ZIGBEE' },
    { hubType: 'Thread', code: 'HUB_PRESENT_THREAD' },
    { hubType: 'Z-Wave', code: 'HUB_PRESENT_ZWAVE' },
  ],
  placementRules: [
    { code: 'HUB_IN_SAME_ROOM', when: 'hub_in_room', hubCapPrefix: 'hub' },
    { code: 'MULTI_HUB_NETWORK', when: 'hub_types_gte', threshold: 2 },
  ],
  scorePresets: [
    {
      id: 'light', coverageKey: 'light',
      primaryCaps: ['light'], primaryMode: 'any',
      triggerCaps: ['sensor_motion', 'sensor_presence', 'switch'], triggerMode: 'any',
      passCode: 'AUTO_LIGHT', passSeverity: 'info', passImpact: 0, passMessage: '{room}: 조명 자동화 가능',
      failCode: 'MISS_AUTO_LIGHT', failSeverity: 'minor', failImpact: -6, failMessage: '{room}: 조명 자동화 센서 부족',
    },
    {
      id: 'air', coverageKey: 'air',
      primaryCaps: ['sensor_air'], primaryMode: 'any',
      triggerCaps: ['hvac', 'ventilation'], triggerMode: 'any',
      passCode: 'AUTO_AIR', passSeverity: 'info', passImpact: 0, passMessage: '{room}: 공기질 자동화 가능',
      failCode: 'MISS_AUTO_AIR', failSeverity: 'minor', failImpact: -8, failMessage: '{room}: 공기질 센서 활용 기기 부족',
    },
    {
      id: 'kitchen', coverageKey: 'kitchen',
      primaryCaps: ['cooktop'], primaryMode: 'any',
      triggerCaps: ['hood'], triggerMode: 'any',
      passCode: 'AUTO_KITCHEN', passSeverity: 'info', passImpact: 0, passMessage: '{room}: 주방 환기 자동화 가능',
      failCode: 'MISS_KITCHEN', failSeverity: 'minor', failImpact: -6, failMessage: '{room}: 쿡탑 연동 후드 부족',
    },
    {
      id: 'security', coverageKey: 'sec',
      primaryCaps: ['doorlock', 'camera'], primaryMode: 'any',
      triggerCaps: ['sensor_contact', 'sensor_motion'], triggerMode: 'any',
      passCode: 'AUTO_SEC', passSeverity: 'info', passImpact: 0, passMessage: '{room}: 보안 자동화 가능',
      failCode: 'MISS_SEC', failSeverity: 'major', failImpact: -10, failMessage: '{room}: 보안 기기 연동 센서 부족',
    },
    {
      id: 'energy', coverageKey: '',
      primaryCaps: ['energy_monitor', 'smart_plug'], primaryMode: 'any',
      triggerCaps: ['sensor_motion', 'sensor_presence', 'switch'], triggerMode: 'any',
      passCode: 'AUTO_ENERGY', passSeverity: 'info', passImpact: 0, passMessage: '{room}: 에너지 절약 자동화 가능',
    },
  ],
  scoreBonuses: [
    { code: 'ISOLATED_DEVICES', kind: 'isolated_ratio', severity: 'major', impact: -12, message: '연동 불가능한 독립 기기 비율이 높습니다.', threshold: 6, ratio: 0.6 },
    { code: 'AUTOMATION_SINGLE', kind: 'automation_at_least', severity: 'info', impact: 18, message: '자동화 규칙 발견 (양호 도달)', threshold: 1 },
    { code: 'AUTOMATION_EXTRA', kind: 'automation_extra', severity: 'info', impact: 0, message: '추가 자동화 {count}건 발견', threshold: 1, impactPerExtra: 22 },
    { code: 'COVERAGE_BONUS', kind: 'coverage_at_least', severity: 'major', impact: 10, message: '핵심 3개 이상 영역 커버', threshold: 3 },
    { code: 'WIFI_ONLY_OK', kind: 'wifi_only', severity: 'info', impact: 4, message: 'Wi-Fi 전용 구성', protocolIncludes: 'Wi-Fi', excludeProtocols: ['zigbee', 'z-wave', 'thread'] },
    { code: 'ROBUSTNESS_BONUS', kind: 'sensor_at_least', severity: 'minor', impact: 6, message: '센서 중복성/신뢰성 확보', threshold: 3, sensorPrefix: 'sensor' },
  ],
  rules: [
    rule('auto_light', '자동불 자동화', 'Sun', '동작감지센서나 재실센서를 통해 사람이 감지되면 자동으로 조명을 켭니다.', [caps(['sensor_motion', 'sensor_presence']), caps(['light'])]),
    rule('wakeup_light', '기상불 자동화', 'Sunrise', '아침 기상 시간에 맞춰 조명이 서서히 밝아지며 자연스러운 기상을 돕습니다.', [caps(['light'])]),
    rule('wakeup_horn', '기상나팔 자동화', 'Volume2', '설정된 시간에 스피커에서 지정된 소리를 재생하여 알람 역할을 합니다.', [caps(['speaker'])]),
    rule('brief', '브리핑 자동화', 'Volume2', '설정된 시간에 오늘 하루 날씨와 일정, 뉴스를 브리핑 받습니다.', [caps(['speaker'])]),
    rule('mom_emergency', '엄크 자동화', 'ShieldOff', '외부 움직임을 감지하면 지정된 기기(TV, PC 등)의 전원을 즉시 차단합니다.', [caps(['sensor']), capsAll(['switch', 'power'])]),
    rule('ai_purifying', '인공지능 청정', 'AirVent', '실내 미세먼지 수치를 파악하여 공기청정기가 자동으로 작동 모드를 조절합니다.', [caps(['air_purifier']), names(['공기질 센서'], 'equals')]),
    rule('range_hood', '후드 자동화', 'Fan', '가스 감지 센서 또는 요리 시작 시점 감지 센서에 따라 주방 후드를 자동으로 켜고 끕니다.', [both(['fan'], ['후드']), caps(['sensor'])]),
    rule('sensor_light', '센서등 자동화', 'Zap', '움직임이 감지될 때만 조명을 켜고, 일정 시간 후 자동으로 끕니다.', [caps(['sensor']), caps(['light'])]),
    rule('cleaning_bot', '청소 자동화', 'brush', '사용자가 외출하거나 마지막 사람이 집을 나설 때 로봇 청소기가 청소를 시작합니다.', [caps(['vacuum'])]),
    rule('sleep_light', '수면등 자동화', 'Moon', '취침 시간에 맞춰 수면에 방해되지 않는 은은한 조명으로 자동 전환합니다.', [caps(['light'])]),
    rule('bulk_off', '일괄소등 자동화', 'LogOut', '외출 시 버튼 하나로 집안의 모든 조명을 한 번에 끕니다.', [caps(['switch']), caps(['light'], 2)]),
    rule('circadian', '하루조명', 'Sun', '시간대에 따라 태양광과 유사한 색온도로 조명이 자동 조절됩니다.', [caps(['light'])]),
    rule('music_sync', '뮤직싱크', 'Music', '음악 비트에 맞춰 조명 색상이 변하여 파티 분위기를 연출합니다.', [caps(['audio_out']), caps(['light'])]),
    rule('pc_auto', 'PC 자동화', 'Monitor', 'PC 전원이 켜지면 주변 조명을 게이밍 모드로 전환하거나 스피커를 켭니다.', [caps(['smart_plug'])]),
    rule('curtain_auto', '커튼/블라인드 자동화', 'Columns', '일출/일몰 시간이나 기상 시간에 맞춰 커튼을 자동으로 여닫습니다.', [names(['커튼', '블라인드'])]),
    rule('cooling_auto', '냉방 자동화', 'Wind', '실내 온도가 설정값보다 높아지면 에어컨을 자동으로 가동합니다.', [caps(['hvac']), caps(['sensor_temp'])]),
    rule('vent_auto', '환기 자동화', 'Fan', '공기질이 나빠지면 환기 시스템을 가동하거나 창문을 엽니다.', [either(['ventilation'], ['창문']), caps(['sensor_air'])]),
    rule('air_care', '공기조화 자동화', 'Fan', '창문이 닫혀있을 때만 공기청정기나 에어컨을 가동하여 효율을 높입니다.', [caps(['sensor_contact']), either(['hvac'], ['공기청정기'])]),
    rule('sleep_mode', '취침 자동화', 'Moon', '취침 모드 실행 시 가전제품을 조용하게 만들고 불필요한 전원을 차단합니다.', [caps(['switch', 'light'])]),
    rule('power_restore', '정전보상 자동화', 'Zap', '정전 후 전기가 복구될 때 조명이 갑자기 켜지지 않도록 이전 상태를 유지합니다.', [caps(['light'])]),
    rule('fire_safety', '소방 대비 자동화', 'AlertTriangle', '화재 감지 시 모든 조명을 켜고 대피 경로를 확보하며 알림을 보냅니다.', [names(['연기', '화재'])]),
    rule('ai_energy', 'AI 절약모드', 'Zap', 'AI가 사용 패턴을 분석하여 가전제품의 에너지 사용량을 최적화합니다.', [names(['에어컨', '냉장고', '세탁기', '건조기', '에어드레서'])]),
    rule('energy_save', '전기 절약 자동화', 'Zap', '사용하지 않는 시간대에 대기전력을 차단하여 전기요금을 절약합니다.', [caps(['smart_plug', 'energy_monitor'])]),
    rule('phone_noti', '스마트폰 알림 자동화', 'Smartphone', '집안의 상태(문 열림, 누수 등)의 바뀜을 스마트폰으로 즉시 알려줍니다.', [capsPrefix(['sensor'])]),
    rule('middle_door', '중문 자동화', 'Door', '현관에 들어서면 중문이 자동으로 열려 짐이 있어도 편하게 들어갑니다.', [caps(['sensor_motion'])]),
    rule('ac_dry', '에어컨 송풍', 'Wind', '에어컨 끄기 전 자동 건조 기능을 활성화하여 곰팡이를 방지합니다.', [names(['에어컨'])]),
    rule('heating', '난방 자동화', 'Sun', '외출 시 난방을 줄이고 귀가 전에 미리 따뜻하게 데워둡니다.', [names(['보일러', '온열'])]),
    rule('window_auto', '자바라 자동화', 'Columns', '창문 개폐기를 통해 환기하거나 비가 올 때 자동으로 창문을 닫습니다.', [names(['창문', '개폐기'])]),
  ],
};

function writeOutputs() {
  const jsonPath = path.join(root, 'datas', 'automation-rules.json');
  const gsPath = path.join(root, 'tools', 'google-sheets', 'ExportAutomationRulesJson.gs');
  const json = JSON.stringify(AUTOMATION_SNAPSHOT, null, 2) + '\n';
  fs.writeFileSync(jsonPath, json);
  const gs = fs.readFileSync(gsPath, 'utf8');
  const next = gs.replace(
    /\/\/ SNAPSHOT-START[\s\S]*?\/\/ SNAPSHOT-END/,
    `// SNAPSHOT-START\nconst AUTOMATION_SNAPSHOT = ${json.trim()};\n// SNAPSHOT-END`,
  );
  if (next === gs) throw new Error('ExportAutomationRulesJson.gs에서 SNAPSHOT 구간을 찾지 못했습니다.');
  fs.writeFileSync(gsPath, next);
  console.log(`wrote ${jsonPath}`);
  console.log(`updated snapshot in ${gsPath}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeOutputs();
}
