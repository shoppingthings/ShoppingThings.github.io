/**
 * Container-bound Google Apps Script for ShoppingThings_Automation_Rules.
 * Exports automation-rules.json to Google Drive with a direct download link.
 */
const AUTOMATION_EXPORT = {
  schemaVersion: 1,
  fileName: 'automation-rules.json',
  propertyKey: 'SHOPPINGTHINGS_AUTOMATION_JSON_FILE_ID',
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('ShoppingThings Automation JSON')
    .addItem('Export automation-rules.json', 'exportAutomationRulesJson')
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
      } catch (ignored) {}
    }

    if (!file) {
      file = DriveApp.createFile(AUTOMATION_EXPORT.fileName, json, 'application/json');
      properties.setProperty(AUTOMATION_EXPORT.propertyKey, file.getId());
    }

    const downloadUrl = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(file.getId());
    const html = HtmlService.createHtmlOutput(
      '<div style="font:14px Arial,sans-serif;padding:20px;color:#0f172a">' +
        '<h2 style="margin:0 0 12px">automation-rules.json 준비 완료</h2>' +
        '<p><a style="display:inline-block;background:#008DF7;color:white;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold" ' +
          'href="' + downloadUrl + '" target="_blank">automation-rules.json 다운로드</a></p>' +
        '<p style="color:#64748b;font-size:12px">다운로드한 파일을 프로젝트의 datas/automation-rules.json에 덮어쓰세요.</p>' +
      '</div>'
    ).setWidth(420).setHeight(200);
    ui.showModalDialog(html, 'ShoppingThings Automation JSON 내보내기');
  } catch (error) {
    ui.alert('내보내기를 중단했습니다', error.message || String(error), ui.ButtonSet.OK);
  }
}

function buildAutomationRulesJson_() {
  const baseRows = readTab_('Base Scores');
  const baseScores = {};
  baseRows.forEach(r => { if (r.key) baseScores[r.key] = Number(r.score); });

  const hubRules = readTab_('Hub Rules').map(r => ({
    code: String(r.code || '').trim(),
    protocol: String(r.protocol || '').trim(),
    requiredHub: String(r.requiredHub || '').trim(),
    severity: String(r.severity || 'critical').trim(),
    impact: Number(r.impact) || 0,
    message: String(r.message || '').trim(),
  }));

  const roomRules = readTab_('Room Rules').map(r => ({
    code: String(r.code || '').trim(),
    severity: String(r.severity || 'minor').trim(),
    impact: Number(r.impact) || 0,
    message: String(r.message || '').trim(),
  }));

  const automationPresets = readTab_('Automation Presets').map(r => ({
    id: String(r.id || '').trim(),
    coverageKey: String(r.coverageKey || '').trim(),
    primaryCaps: String(r.primaryCaps || '').split(',').map(s => s.trim()).filter(Boolean),
    triggerCaps: String(r.triggerCaps || '').split(',').map(s => s.trim()).filter(Boolean),
    passCode: String(r.passCode || '').trim(),
    failCode: String(r.failCode || '').trim(),
    failImpact: Number(r.failImpact) || 0,
  }));

  return {
    schemaVersion: AUTOMATION_EXPORT.schemaVersion,
    baseScores,
    hubRules,
    roomRules,
    automationPresets,
  };
}

function readTab_(name) {
  const sheet = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sheet) throw new Error('탭을 찾을 수 없습니다: ' + name);
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(h => String(h).trim());
  return values.slice(1)
    .filter(row => row.some(c => String(c).trim() !== ''))
    .map(row => Object.fromEntries(headers.map((h, i) => [h, row[i]])));
}
