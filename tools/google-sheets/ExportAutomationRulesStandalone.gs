/**
 * Bound Apps Script for ShoppingThings_Automation_Rules.
 * Adds a menu that validates the workbook and exports automation-rules.json.
 */
const AUTOMATION_EXPORT = {
  schemaVersion: 2,
  fileName: 'automation-rules.json',
  propertyKey: 'SHOPPINGTHINGS_AUTOMATION_JSON_FILE_ID',
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('ShoppingThings 자동화')
    .addItem('Export automation-rules.json', 'exportAutomationRulesJson')
    .addItem('시트 준비', 'setupAutomationSheets')
    .addToUi();
}

function exportAutomationRulesJson() {
  const ui = SpreadsheetApp.getUi();
  try {
    const payload = buildAutomationRulesJson_();
    const json = JSON.stringify(payload, null, 2) + '\n';
    const properties = PropertiesService.getDocumentProperties();
    const previousId = properties.getProperty(AUTOMATION_EXPORT.propertyKey);
    let file = null;

    if (previousId) {
      try {
        const previous = DriveApp.getFileById(previousId);
        if (!previous.isTrashed()) {
          previous.setContent(json);
          file = previous;
        }
      } catch (ignored) {
        // 이전 내보내기 파일이 삭제됐거나 권한이 바뀐 경우 새로 만든다.
      }
    }

    if (!file) {
      file = DriveApp.createFile(AUTOMATION_EXPORT.fileName, json, 'application/json');
      properties.setProperty(AUTOMATION_EXPORT.propertyKey, file.getId());
    }

    const downloadUrl = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(file.getId());
    const html = HtmlService.createHtmlOutput(
      '<div style="font:14px Arial,sans-serif;padding:20px;color:#0f172a">' +
        '<h2 style="margin:0 0 12px">automation-rules.json 준비 완료</h2>' +
        '<p>검증을 통과한 JSON 파일을 Google Drive에 저장했습니다. 다음 내보내기는 같은 파일을 갱신합니다.</p>' +
        '<p><a style="display:inline-block;background:#008DF7;color:white;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold" ' +
          'href="' + downloadUrl + '" target="_blank">automation-rules.json 다운로드</a></p>' +
        '<p style="color:#64748b;font-size:12px">다운로드한 파일을 프로젝트의 datas/automation-rules.json에 덮어쓴 뒤 배포하세요.</p>' +
      '</div>'
    ).setWidth(460).setHeight(230);
    ui.showModalDialog(html, 'ShoppingThings 자동화 JSON 내보내기');
  } catch (error) {
    ui.alert('자동화 내보내기를 중단했습니다', error.message || String(error), ui.ButtonSet.OK);
  }
}

function buildAutomationRulesJson_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const baseScores = {};
  for (const row of readSheetRows_('Base Scores', ['key', 'score?', 'value_json?'], ss)) {
    const settingKey = text_(row.key);
    if (!settingKey) continue;
    if (text_(row.value_json)) {
      try {
        baseScores[settingKey] = JSON.parse(text_(row.value_json));
      } catch (error) {
        throw new Error('Base Scores.value_json이 올바른 JSON이 아닙니다: ' + settingKey);
      }
    } else if (text_(row.score) !== '') {
      baseScores[settingKey] = Number(row.score);
    }
  }

  const hubRules = readSheetRows_('Hub Rules', ['code', 'protocol', 'requiredHub', 'severity', 'impact', 'message'], ss)
    .filter(row => text_(row.code))
    .map(row => ({
      code: text_(row.code),
      protocol: text_(row.protocol),
      requiredHub: text_(row.requiredHub),
      severity: text_(row.severity) || 'minor',
      impact: Number(row.impact) || 0,
      message: text_(row.message),
    }));

  const roomRules = readSheetRows_('Room Rules', ['code', 'severity', 'impact', 'message'], ss)
    .filter(row => text_(row.code))
    .map(row => ({
      code: text_(row.code),
      severity: text_(row.severity) || 'minor',
      impact: Number(row.impact) || 0,
      message: text_(row.message),
    }));

  const presetRows = readSheetRows_('Automation Presets', ['id', 'name?', 'coverageKey?', 'primaryCaps?', 'triggerCaps?', 'passCode?', 'passMessage?', 'failCode?', 'failImpact?', 'failMessage?'], ss);
  const automationPresets = presetRows.filter(row => text_(row.id)).map(row => ({
    id: text_(row.id),
    ...(text_(row.name) ? { name: text_(row.name) } : {}),
    ...(text_(row.coverageKey) ? { coverageKey: text_(row.coverageKey) } : {}),
    primaryCaps: splitList_(row.primaryCaps),
    triggerCaps: splitList_(row.triggerCaps),
    ...(text_(row.passCode) ? { passCode: text_(row.passCode) } : {}),
    ...(text_(row.passMessage) ? { passMessage: text_(row.passMessage) } : {}),
    ...(text_(row.failCode) ? { failCode: text_(row.failCode) } : {}),
    failImpact: Number(row.failImpact) || 0,
    ...(text_(row.failMessage) ? { failMessage: text_(row.failMessage) } : {}),
  }));

  const ruleRows = readSheetRows_('Automation Rules', ['id', 'name', 'icon', 'desc', 'groups_json'], ss);
  const engineRules = ruleRows.filter(row => text_(row.id)).map(row => {
    const id = text_(row.id);
    let groups;
    try {
      groups = JSON.parse(text_(row.groups_json) || '[]');
    } catch (error) {
      throw new Error('Automation Rules.groups_json이 올바른 JSON이 아닙니다: ' + id);
    }
    if (!Array.isArray(groups)) throw new Error('Automation Rules.groups_json은 배열이어야 합니다: ' + id);
    return { id, name: text_(row.name), icon: text_(row.icon), desc: text_(row.desc), groups };
  });

  if (!automationPresets.length) throw new Error('Automation Presets 탭에 프리셋이 없습니다.');
  if (!engineRules.length) throw new Error('Automation Rules 탭에 규칙이 없습니다.');
  if (!Object.keys(baseScores).length) throw new Error('Base Scores 탭에 점수가 없습니다.');

  return {
    schemaVersion: AUTOMATION_EXPORT.schemaVersion,
    baseScores,
    hubRules,
    roomRules,
    automationPresets,
    engineRules,
  };
}

function setupAutomationSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const definitions = [
    ['Base Scores', ['key', 'score', 'value_json']],
    ['Hub Rules', ['code', 'protocol', 'requiredHub', 'severity', 'impact', 'message']],
    ['Room Rules', ['code', 'severity', 'impact', 'message']],
    ['Automation Presets', ['id', 'name', 'coverageKey', 'primaryCaps', 'triggerCaps', 'passCode', 'passMessage', 'failCode', 'failImpact', 'failMessage']],
    ['Automation Rules', ['id', 'name', 'icon', 'desc', 'groups_json']],
  ];
  for (const [name, headers] of definitions) {
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    } else {
      const width = Math.max(sheet.getLastColumn(), 1);
      const existing = sheet.getRange(1, 1, 1, width).getValues()[0].map(text_);
      const present = new Set(existing.filter(Boolean));
      const missing = headers.filter(header => !present.has(header));
      if (missing.length) sheet.getRange(1, width + 1, 1, missing.length).setValues([missing]);
    }
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, sheet.getLastColumn()).setBackground('#008DF7').setFontColor('#FFFFFF').setFontWeight('bold');
  }
  return '자동화 시트 준비 완료';
}

function readSheetRows_(sheetName, requiredHeaders, spreadsheet) {
  const ss = spreadsheet || SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error('자동화 시트에서 탭을 찾지 못했습니다: ' + sheetName);
  const values = sheet.getDataRange().getValues();
  if (!values.length) throw new Error(sheetName + ' 탭에 헤더가 없습니다.');
  const headers = values[0].map(value => text_(value));
  const indexes = {};
  for (const requestedHeader of requiredHeaders) {
    const optional = requestedHeader.endsWith('?');
    const header = optional ? requestedHeader.slice(0, -1) : requestedHeader;
    indexes[header] = headers.indexOf(header);
    if (indexes[header] < 0 && !optional) throw new Error(sheetName + ' 탭에 ' + header + ' 헤더가 없습니다.');
  }
  return values.slice(1)
    .filter(row => row.some(value => text_(value) !== ''))
    .map(row => Object.fromEntries(requiredHeaders.map(requestedHeader => {
      const header = requestedHeader.endsWith('?') ? requestedHeader.slice(0, -1) : requestedHeader;
      return [header, indexes[header] < 0 ? '' : row[indexes[header]]];
    })));
}

function text_(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function splitList_(value) {
  return [...new Set(text_(value).split(/[;,|\n]/).map(text_).filter(Boolean))];
}
