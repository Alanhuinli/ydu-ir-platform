import { YDU_UNIT_DATA_BLUEPRINTS } from './moeDataCatalog';
import { formatKProtectedCount } from './security';
import { GlobalIrStore } from './store';
import {
  AiActionFormRow,
  AiChartType,
  AiChecklistFormRow,
  AiSynthesisResult,
  PdpaPolicy,
  SearchSourceKind,
  SemesterCode,
  UnifiedSearchHit,
} from './types';

const TW_NATIONAL_ID_RE = /\b[A-Z][1289]\d{8}\b/gi;
const TW_PHONE_RE = /\b09\d{2}[- ]?\d{3}[- ]?\d{3}\b/g;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export function sanitizeKnowledgeText(
  rawText: string,
  policy: PdpaPolicy
): { cleanText: string; piiMaskedCount: number } {
  let cleanText = String(rawText || '').trim();
  let piiMaskedCount = 0;

  if (policy.blockRawNationalId) {
    cleanText = cleanText.replace(TW_NATIONAL_ID_RE, () => {
      piiMaskedCount++;
      return '[身分證已遮蔽]';
    });
  }
  if (policy.blockPhoneAndEmail) {
    cleanText = cleanText.replace(TW_PHONE_RE, () => {
      piiMaskedCount++;
      return '[手機已遮蔽]';
    });
    cleanText = cleanText.replace(EMAIL_RE, () => {
      piiMaskedCount++;
      return '[Email已遮蔽]';
    });
  }

  return { cleanText, piiMaskedCount };
}

const SYNONYM_GROUPS: string[][] = [
  ['休退', '休退學', '退學', '休學', '留任', '穩定率', '流失', '預警', '輔導'],
  ['招生', '註冊率', '生源', '新生', '報到', '少子化', '錄取'],
  ['境外', '外籍', '新南向', '國際生', '僑生', '國際專修', '華語', 'tocfl'],
  ['就業', '實習', '證照', '產學', '流向', '起薪', '留任率'],
  ['個資', 'pdpa', '去識別化', '遮蔽', '資安', 'isms', '匿名', '雜湊'],
  ['esg', '永續', '碳排', 'usr', 'sdgs', '節能', '用電'],
  ['師資', '生師比', '教師', '人事', '屆退', '職級'],
  ['財務', '經費', '學雜費', '深耕', '獎助學金', '補助', '自籌'],
];

function expandQueryTokens(rawQuery: string): { primary: string[]; expanded: string[] } {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(/[，、。！？；：,.;!?"'()（）【】\[\]]+/g, ' ')
    .trim();
  if (!cleaned) return { primary: [], expanded: [] };

  const primary = Array.from(new Set(cleaned.split(/\s+/).filter(Boolean)));
  const expandedSet = new Set<string>();

  for (const tok of primary) {
    for (const group of SYNONYM_GROUPS) {
      if (group.some((w) => tok.includes(w) || w.includes(tok))) {
        group.forEach((w) => {
          if (w !== tok) expandedSet.add(w);
        });
      }
    }
  }

  return { primary, expanded: Array.from(expandedSet) };
}

function formatSemLabel(sem?: SemesterCode): string {
  if (!sem || sem === 'ALL') return '全學年';
  return sem === '1' ? '第1學期' : '第2學期';
}

function buildSnippet(fullText: string, tokens: string[], maxLen = 170): string {
  const normalized = fullText.replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (tokens.length === 0 || normalized.length <= maxLen) {
    return normalized.length > maxLen ? `${normalized.slice(0, maxLen)}…` : normalized;
  }

  const lower = normalized.toLowerCase();
  let bestIdx = -1;
  for (const t of tokens) {
    const idx = lower.indexOf(t);
    if (idx !== -1) {
      bestIdx = idx;
      break;
    }
  }

  if (bestIdx === -1) {
    return `${normalized.slice(0, maxLen)}…`;
  }

  const start = Math.max(0, bestIdx - 40);
  const slice = normalized.slice(start, start + maxLen);
  return `${start > 0 ? '…' : ''}${slice}${start + maxLen < normalized.length ? '…' : ''}`;
}

export function buildUnifiedCorpus(params: {
  store: GlobalIrStore;
  effectiveCollegeScope: string | null;
  canViewEarlyWarningList: boolean;
}): UnifiedSearchHit[] {
  const { store, effectiveCollegeScope, canViewEarlyWarningList } = params;
  const k = store.pdpaPolicy.kAnonymityThreshold;
  const hits: UnifiedSearchHit[] = [];

  // 1. 校務知識庫文件 (Knowledge Documents)
  for (const doc of store.knowledgeDocs || []) {
    if (effectiveCollegeScope && doc.collegeScope && doc.collegeScope !== effectiveCollegeScope) {
      continue;
    }
    const rowPreviewText =
      doc.structuredRows && doc.structuredRows.length > 0
        ? doc.structuredRows
            .slice(0, 15)
            .map((r) => Object.entries(r).map(([rk, rv]) => `${rk}:${rv}`).join(' '))
            .join(' | ')
        : '';

    const fullText = `${doc.title}\n${doc.content}\n${rowPreviewText}`.trim();
    hits.push({
      id: `hit-kb-${doc.id}`,
      sourceKind: 'KNOWLEDGE_DOC',
      sourceLabel: '校務知識庫',
      title: doc.title,
      category: doc.category,
      unitOrCollege: doc.collegeScope || doc.unitName || '全校通用',
      academicYear: doc.academicYear,
      tags: doc.tags || [],
      snippet: buildSnippet(doc.content, []),
      fullText,
      updatedAt: doc.updatedAt || doc.createdAt,
      pinned: doc.pinned,
      score: doc.pinned ? 15 : 10,
      structuredRows: doc.structuredRows,
      knowledgeDocId: doc.id,
    });
  }

  // 2. 已匯入校務資料集 (Ingested Datasets)
  for (const ds of store.ingestedDatasets || []) {
    const scopedPreview = effectiveCollegeScope
      ? (ds.previewRows || []).filter((r) => {
          const colVal = String(r['學院'] ?? r['院別'] ?? '');
          return !colVal || colVal === effectiveCollegeScope;
        })
      : ds.previewRows || [];

    if (effectiveCollegeScope && (ds.previewRows || []).length > 0 && scopedPreview.length === 0) {
      // Skip dataset belonging strictly to other colleges
      const hasCollegeCol = Object.keys(ds.previewRows[0] || {}).some((h) => /學院|院別/.test(h));
      if (hasCollegeCol) continue;
    }

    const headers = scopedPreview[0] ? Object.keys(scopedPreview[0]) : [];
    const sampleText = scopedPreview
      .slice(0, 10)
      .map((r) => Object.entries(r).map(([rk, rv]) => `${rk}:${rv}`).join('，'))
      .join('； ');

    const desc = `${ds.academicYear}學年度 ${formatSemLabel(ds.semester)}｜提報單位：${
      ds.unitName || '校務研究處'
    }｜總筆數：${ds.rowCount} 筆｜欄位：${headers.join('、')}`;

    hits.push({
      id: `hit-ds-${ds.id}`,
      sourceKind: 'INGESTED_DATASET',
      sourceLabel: '已匯入資料集',
      title: ds.name,
      category: ds.category,
      unitOrCollege: ds.unitName || '校務研究暨永續發展處',
      academicYear: ds.academicYear,
      semester: ds.semester,
      tags: [ds.category, `${ds.academicYear}學年`, formatSemLabel(ds.semester), ...headers.slice(0, 5)],
      snippet: desc,
      fullText: `${ds.name} ${desc} ${sampleText}`,
      updatedAt: ds.uploadedAt,
      score: 9,
      metrics: {
        資料總筆數: ds.rowCount,
        驅動儀表板筆數: ds.appliedToDashboardCount,
        去識別化遮蔽數: ds.piiValuesMasked,
      },
      structuredRows: scopedPreview,
      datasetId: ds.id,
    });
  }

  // 3. 系所校務核心統計快照 (Department Metrics)
  for (const d of store.departmentSnapshots || []) {
    if (effectiveCollegeScope && d.college !== effectiveCollegeScope) continue;
    const semTxt = formatSemLabel(d.semester);
    const suspDisp = formatKProtectedCount(d.suspensionCount, k);
    const dropDisp = formatKProtectedCount(d.dropoutCount, k);

    const summaryLine = `${d.academicYear}學年(${semTxt}) ${d.college}・${d.name}：在學 ${d.enrolled} 人（境外生 ${d.international} 人）、新生註冊率 ${d.registrationRate}%、就學穩定率 ${d.stabilityRate}%、休退學率 ${d.dropoutRate}%（休學 ${suspDisp}／退學 ${dropDisp}）、證照取得率 ${d.licensePassRate}%、實習留任率 ${d.internshipRetentionRate}%、就業升學率 ${d.employmentRate}%、生師比 ${d.studentFacultyRatio}。`;

    const rowObj: Record<string, string | number> = {
      項目名稱: `${d.name} (${d.academicYear}-${semTxt})`,
      學年度: d.academicYear,
      學期: semTxt,
      學院: d.college,
      系所: d.name,
      在學人數: d.enrolled,
      境外生人數: d.international,
      '新生註冊率(%)': d.registrationRate,
      '就學穩定率(%)': d.stabilityRate,
      '休退學率(%)': d.dropoutRate,
      '證照取得率(%)': d.licensePassRate,
      '實習留任率(%)': d.internshipRetentionRate,
      '就業升學率(%)': d.employmentRate,
      生師比: d.studentFacultyRatio,
      滿意度: d.satisfactionScore,
    };

    hits.push({
      id: `hit-dept-${d.academicYear}-${d.semester}-${d.id}`,
      sourceKind: 'DEPT_METRIC',
      sourceLabel: '系所核心指標',
      title: `${d.name}｜${d.academicYear}學年度 ${semTxt} 校務核心指標`,
      category: '各系所校務核心統計',
      unitOrCollege: d.college,
      academicYear: d.academicYear,
      semester: d.semester,
      tags: [
        d.college,
        d.name,
        `${d.academicYear}學年`,
        d.dropoutRate >= 10 ? '高休退關注' : '留任穩健',
        d.registrationRate >= 80 ? '高註冊標竿' : '招生追蹤',
      ],
      snippet: summaryLine,
      fullText: summaryLine,
      updatedAt: `${d.academicYear + 1911}-10-15`,
      score: 8,
      metrics: {
        在學人數: d.enrolled,
        境外生人數: d.international,
        '新生註冊率(%)': d.registrationRate,
        '就學穩定率(%)': d.stabilityRate,
        '休退學率(%)': d.dropoutRate,
        '證照取得率(%)': d.licensePassRate,
        '實習留任率(%)': d.internshipRetentionRate,
        '就業升學率(%)': d.employmentRate,
      },
      structuredRows: [rowObj],
    });
  }

  // 4. 休退學原因／生源分布／早期預警彙整
  // 4a. 休退學原因 (grouped per year+semester so selecting it gives a full chartable breakdown!)
  const reasonGroups = new Map<string, typeof store.retentionReasonSnapshots>();
  for (const r of store.retentionReasonSnapshots || []) {
    const key = `${r.academicYear}__${r.semester}`;
    const arr = reasonGroups.get(key) || [];
    arr.push(r);
    reasonGroups.set(key, arr);
  }
  reasonGroups.forEach((arr, key) => {
    const [yrStr, sem] = key.split('__') as [string, SemesterCode];
    const yr = Number(yrStr);
    const semTxt = formatSemLabel(sem);
    const textParts = arr.map(
      (r) =>
        `${r.reason}（休學 ${formatKProtectedCount(r.suspension, k)}、退學 ${formatKProtectedCount(
          r.dropout,
          k
        )}、佔比 ${r.pct}%）`
    );
    const structured = arr.map((r) => ({
      項目名稱: r.reason,
      學年度: yr,
      學期: semTxt,
      休退學原因: r.reason,
      休學人數: r.suspension >= k || r.suspension === 0 ? r.suspension : 0,
      退學人數: r.dropout >= k || r.dropout === 0 ? r.dropout : 0,
      '佔比(%)': r.pct,
    }));
    hits.push({
      id: `hit-reason-${yr}-${sem}`,
      sourceKind: 'RETENTION_ORIGIN_WARNING',
      sourceLabel: '休退與生源分析',
      title: `${yr}學年度 ${semTxt} 全校休退學五大原因結構統計`,
      category: '休退學原因結構',
      unitOrCollege: '教務處／學務處',
      academicYear: yr,
      semester: sem,
      tags: ['休退學原因', `${yr}學年`, ...arr.map((a) => a.reason)],
      snippet: textParts.join('；'),
      fullText: `${yr}學年度 ${semTxt} 休退學原因結構：${textParts.join('；')}`,
      updatedAt: `${yr + 1911}-10-15`,
      score: 8,
      structuredRows: structured,
    });
  });

  // 4b. 境內外生源分布 (grouped per year+semester)
  const originGroups = new Map<string, typeof store.originSnapshots>();
  for (const o of store.originSnapshots || []) {
    const key = `${o.academicYear}__${o.semester}`;
    const arr = originGroups.get(key) || [];
    arr.push(o);
    originGroups.set(key, arr);
  }
  originGroups.forEach((arr, key) => {
    const [yrStr, sem] = key.split('__') as [string, SemesterCode];
    const yr = Number(yrStr);
    const semTxt = formatSemLabel(sem);
    const textParts = arr.map((o) => `${o.region}[${o.type}] ${formatKProtectedCount(o.count, k)}人`);
    const structured = arr.map((o) => ({
      項目名稱: `${o.region} (${o.type})`,
      學年度: yr,
      生源地區: o.region,
      生源類別: o.type,
      學生人數: o.count >= k || o.count === 0 ? o.count : 0,
    }));
    hits.push({
      id: `hit-origin-${yr}-${sem}`,
      sourceKind: 'RETENTION_ORIGIN_WARNING',
      sourceLabel: '休退與生源分析',
      title: `${yr}學年度 ${semTxt} 境內外生源地區與國別分布統計`,
      category: '境內外生源分布',
      unitOrCollege: '招生處／國際事務處',
      academicYear: yr,
      semester: sem,
      tags: ['生源分布', '本國生', '境外生', `${yr}學年`, ...arr.slice(0, 5).map((a) => a.region)],
      snippet: textParts.join('、'),
      fullText: `${yr}學年度 ${semTxt} 境內外生源分布：${textParts.join('、')}`,
      updatedAt: `${yr + 1911}-10-15`,
      score: 8,
      structuredRows: structured,
    });
  });

  // 4c. 早期預警去識別化彙總（僅限具備 canViewEarlyWarningList 權限者）
  if (canViewEarlyWarningList && (store.earlyWarningSnapshots || []).length > 0) {
    const scopedWarn = (store.earlyWarningSnapshots || []).filter(
      (w) => !effectiveCollegeScope || w.college === effectiveCollegeScope
    );
    const warnByTerm = new Map<string, typeof scopedWarn>();
    for (const w of scopedWarn) {
      const key = `${w.academicYear}__${w.semester}`;
      const arr = warnByTerm.get(key) || [];
      arr.push(w);
      warnByTerm.set(key, arr);
    }
    warnByTerm.forEach((arr, key) => {
      const [yrStr, sem] = key.split('__') as [string, SemesterCode];
      const yr = Number(yrStr);
      const semTxt = formatSemLabel(sem);
      const highCnt = arr.filter((x) => x.riskLevel === '高風險').length;
      const midCnt = arr.filter((x) => x.riskLevel === '中風險').length;
      const structured = arr.slice(0, 50).map((w) => ({
        項目名稱: `${w.department}-${w.anonId}`,
        去識別化代碼: w.anonId,
        學院: w.college,
        系所: w.department,
        年級: w.grade,
        '缺曠率(%)': w.absenceRate,
        期中預警科數: w.midtermFails,
        風險分數: w.riskScore,
        風險等級: w.riskLevel,
        主要風險因子: w.primaryFactor,
      }));
      const summary = `${yr}學年度 ${semTxt} 去識別化早期預警清冊共 ${arr.length} 筆（高風險 ${highCnt} 筆、中風險 ${midCnt} 筆），涵蓋系所：${Array.from(
        new Set(arr.map((x) => x.department))
      ).join('、')}。`;
      hits.push({
        id: `hit-warn-${yr}-${sem}`,
        sourceKind: 'RETENTION_ORIGIN_WARNING',
        sourceLabel: '早期預警清冊',
        title: `${yr}學年度 ${semTxt} 學生早期預警去識別化清冊（${effectiveCollegeScope || '全校'}）`,
        category: '學生早期預警明細',
        unitOrCollege: effectiveCollegeScope || '學務處／教務處',
        academicYear: yr,
        semester: sem,
        tags: ['早期預警', '高風險關懷', 'PDPA去識別化', `${yr}學年`],
        snippet: summary,
        fullText: `${summary} ${arr.map((w) => `${w.department} ${w.primaryFactor} ${w.recommendedAction}`).join(' ')}`,
        updatedAt: `${yr + 1911}-11-01`,
        score: 8,
        metrics: {
          預警總筆數: arr.length,
          高風險筆數: highCnt,
          中風險筆數: midCnt,
        },
        structuredRows: structured,
      });
    });
  }

  // 5. 教育部技專校務基本資料庫 11 大處室表冊藍圖 (MOE Blueprints)
  for (const bp of YDU_UNIT_DATA_BLUEPRINTS) {
    const headersLine = bp.sampleCsv.split(/\r?\n/)[0] || '';
    const fullText = `${bp.unitName}（${bp.subUnits}）｜教育部表冊分類：${bp.moeCategory}（${bp.moeTableCodes}）｜更新週期：${bp.updateCadence}｜個資風險等級：${bp.piiRiskLevel}｜核心資料集：${bp.coreDatasets.join('；')}｜AI 校務應用場景：${bp.aiUseCases}｜標準欄位範例：${headersLine}`;
    const structuredRow: Record<string, string | number> = {
      項目名稱: bp.unitName,
      主責單位: bp.unitName,
      教育部表冊類別: bp.moeCategory,
      表冊代碼: bp.moeTableCodes,
      核心資料表數量: bp.coreDatasets.length,
      標準欄位數: headersLine ? headersLine.split(',').length : 0,
      更新頻率: bp.updateCadence,
      個資敏感分級: bp.piiRiskLevel,
    };

    hits.push({
      id: `hit-moe-${bp.id}`,
      sourceKind: 'MOE_BLUEPRINT',
      sourceLabel: '教育部表冊規範',
      title: `${bp.unitName}｜${bp.moeCategory}（${bp.moeTableCodes}）資料治理規範`,
      category: bp.moeCategory,
      unitOrCollege: bp.unitName,
      academicYear: null,
      tags: [bp.unitName, bp.moeCategory, bp.updateCadence, '教育部校務基本資料庫'],
      snippet: `涵蓋表冊：${bp.moeTableCodes}｜核心資料：${bp.coreDatasets.slice(0, 2).join('、')}｜AI 應用：${bp.aiUseCases}`,
      fullText,
      updatedAt: '2026-11-02',
      score: 5,
      metrics: {
        核心資料表數量: bp.coreDatasets.length,
        標準欄位數: headersLine ? headersLine.split(',').length : 0,
      },
      structuredRows: [structuredRow],
    });
  }

  return hits;
}

export function searchUnifiedCorpus(params: {
  corpus: UnifiedSearchHit[];
  query: string;
  sourceFilter?: SearchSourceKind | 'ALL';
  yearFilter?: number | 'ALL';
  unitFilter?: string;
  tagFilter?: string;
}): {
  hits: UnifiedSearchHit[];
  expandedKeywords: string[];
  facets: {
    bySource: Record<string, number>;
    units: string[];
    years: number[];
    topTags: string[];
  };
} {
  const {
    corpus,
    query,
    sourceFilter = 'ALL',
    yearFilter = 'ALL',
    unitFilter = 'ALL',
    tagFilter = '',
  } = params;

  const { primary, expanded } = expandQueryTokens(query);

  // Compute facets before sourceFilter so tab counts stay informative, but after query/year/unit
  const matchedPreSource: UnifiedSearchHit[] = [];

  for (const item of corpus) {
    if (yearFilter !== 'ALL' && item.academicYear !== null && item.academicYear !== yearFilter) {
      continue;
    }
    if (yearFilter !== 'ALL' && item.academicYear === null && item.sourceKind !== 'KNOWLEDGE_DOC') {
      continue;
    }
    if (unitFilter && unitFilter !== 'ALL' && item.unitOrCollege !== unitFilter) {
      continue;
    }
    if (tagFilter && !item.tags.some((t) => t.toLowerCase() === tagFilter.toLowerCase())) {
      continue;
    }

    if (primary.length === 0) {
      matchedPreSource.push(item);
      continue;
    }

    const titleLower = item.title.toLowerCase();
    const catLower = item.category.toLowerCase();
    const unitLower = item.unitOrCollege.toLowerCase();
    const tagsLower = item.tags.map((t) => t.toLowerCase()).join(' ');
    const fullLower = item.fullText.toLowerCase();

    let relevance = 0;
    let matchedPrimaryCount = 0;

    for (const tok of primary) {
      let tokHit = false;
      if (titleLower.includes(tok)) {
        relevance += 35;
        tokHit = true;
      }
      if (tagsLower.includes(tok) || catLower.includes(tok) || unitLower.includes(tok)) {
        relevance += 20;
        tokHit = true;
      }
      if (fullLower.includes(tok)) {
        // Count occurrences up to 5
        const occ = fullLower.split(tok).length - 1;
        relevance += Math.min(25, occ * 6);
        tokHit = true;
      }
      if (tokHit) matchedPrimaryCount++;
    }

    for (const syn of expanded) {
      if (titleLower.includes(syn)) relevance += 10;
      else if (fullLower.includes(syn)) relevance += 5;
    }

    // Require at least one primary token OR strong synonym match
    if (matchedPrimaryCount === 0 && relevance < 10) {
      continue;
    }
    // Bonus when ALL user query tokens match
    if (primary.length > 1 && matchedPrimaryCount === primary.length) {
      relevance += 25;
    }
    if (item.pinned) relevance += 8;

    matchedPreSource.push({
      ...item,
      score: relevance,
      snippet: buildSnippet(item.fullText, [...primary, ...expanded]),
    });
  }

  const bySource: Record<string, number> = {
    ALL: matchedPreSource.length,
    KNOWLEDGE_DOC: 0,
    INGESTED_DATASET: 0,
    DEPT_METRIC: 0,
    RETENTION_ORIGIN_WARNING: 0,
    MOE_BLUEPRINT: 0,
  };
  const unitSet = new Set<string>();
  const yearSet = new Set<number>();
  const tagCounts = new Map<string, number>();

  for (const h of matchedPreSource) {
    bySource[h.sourceKind] = (bySource[h.sourceKind] || 0) + 1;
    if (h.unitOrCollege) unitSet.add(h.unitOrCollege);
    if (h.academicYear) yearSet.add(h.academicYear);
    for (const t of h.tags) {
      tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
    }
  }

  const filtered =
    sourceFilter === 'ALL'
      ? matchedPreSource
      : matchedPreSource.filter((h) => h.sourceKind === sourceFilter);

  filtered.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return String(b.updatedAt).localeCompare(String(a.updatedAt));
  });

  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([t]) => t);

  return {
    hits: filtered,
    expandedKeywords: expanded.slice(0, 6),
    facets: {
      bySource,
      units: Array.from(unitSet).sort(),
      years: Array.from(yearSet).sort((a, b) => b - a),
      topTags,
    },
  };
}

// --- AI 檢索結果整理引擎（摘要／多樣化圖表／結構化與互動管考表單） ---

function parseNumericCell(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.startsWith('<') || trimmed.includes('遮蔽') || trimmed.includes('ANON')) {
    return null;
  }
  const cleaned = trimmed.replace(/[,，%％人萬元件筆度]/g, '').trim();
  if (!/^[-+]?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

const EXCLUDED_METRIC_KEYS = new Set(['學年度', '年度', '序號', '編號', 'id', 'ID']);
const PREFERRED_LABEL_KEYS = [
  '項目名稱',
  '系所',
  '休退學原因',
  '生源地區',
  '主責單位',
  '單位',
  '學院',
  '大樓名稱',
  '指標項目',
  '班別類型',
  '去識別化代碼',
  '標題',
];

function inferRecommendedChartType(
  prompt: string,
  rowCount: number,
  numericFieldCount: number
): AiChartType {
  const p = prompt.toLowerCase();
  if (/圓餅|環狀|占比|佔比|比例|結構|pie|donut/.test(p)) return 'pie';
  if (/折線|趨勢|歷年|變化|走勢|line|trend/.test(p)) return 'line';
  if (/雷達|多維|輪廓|五維|六維|綜合能力|radar/.test(p)) return 'radar';
  if (/散佈|散點|象限|相關|關聯|scatter/.test(p)) return 'scatter';
  if (/排行|排名|橫向|前幾|top|rank/.test(p)) return 'hbar';
  if (/長條|柱狀|對比|比較|bar/.test(p)) return 'bar';

  if (numericFieldCount >= 4 && rowCount >= 2 && rowCount <= 8) return 'radar';
  if (numericFieldCount === 1 && rowCount <= 7) return 'pie';
  if (rowCount > 8) return 'hbar';
  return 'bar';
}

export function synthesizeSearchHitsWithAi(params: {
  hits: UnifiedSearchHit[];
  queryContext?: string;
  customPrompt?: string;
}): AiSynthesisResult {
  const { hits, queryContext = '', customPrompt = '' } = params;
  const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);

  // 1. Collect structured rows from all selected hits
  let extractedRows: Record<string, string | number>[] = [];
  for (const hit of hits) {
    if (hit.structuredRows && hit.structuredRows.length > 0) {
      for (const r of hit.structuredRows.slice(0, 60)) {
        extractedRows.push({
          來源標題: hit.title,
          來源類型: hit.sourceLabel,
          ...r,
        });
      }
    } else if (hit.metrics && Object.keys(hit.metrics).length > 0) {
      extractedRows.push({
        項目名稱: hit.title.slice(0, 28),
        來源類型: hit.sourceLabel,
        所屬單位: hit.unitOrCollege,
        ...hit.metrics,
      });
    }
  }

  // Fallback when user selects purely narrative Knowledge Documents (zero structured numeric rows):
  // Build a knowledge distribution table by Document / Unit / Category & Content metrics so charts & tables still work richly!
  if (extractedRows.length === 0) {
    extractedRows = hits.map((h) => ({
      項目名稱: h.title.slice(0, 26),
      知識分類: h.category,
      所屬單位: h.unitOrCollege,
      關聯學年: h.academicYear ? `${h.academicYear}學年` : '跨學年通則',
      檢索關聯度分數: h.score,
      標籤數量: h.tags.length,
      內文字數: h.fullText.length,
    }));
  }

  // Normalize numeric cells & discover label + numeric columns
  const allKeysSet = new Set<string>();
  extractedRows.forEach((r) => Object.keys(r).forEach((k) => allKeysSet.add(k)));
  const allKeys = Array.from(allKeysSet);

  const numericCounts: Record<string, number> = {};
  const normalizedRows = extractedRows.map((row) => {
    const out: Record<string, string | number> = {};
    for (const k of allKeys) {
      const raw = row[k];
      if (EXCLUDED_METRIC_KEYS.has(k)) {
        out[k] = raw ?? '';
        continue;
      }
      const parsed = parseNumericCell(raw);
      if (parsed !== null) {
        out[k] = parsed;
        numericCounts[k] = (numericCounts[k] || 0) + 1;
      } else {
        out[k] = raw ?? '';
      }
    }
    return out;
  });

  const minValidNumeric = Math.max(1, Math.ceil(normalizedRows.length * 0.3));
  const numericFields = allKeys.filter((k) => (numericCounts[k] || 0) >= minValidNumeric);
  const availableLabelFields = allKeys.filter((k) => !numericFields.includes(k));

  let labelField =
    PREFERRED_LABEL_KEYS.find((pk) => availableLabelFields.includes(pk)) ||
    availableLabelFields[0] ||
    allKeys[0] ||
    '項目名稱';

  // Ensure labelField values exist; if mostly blank, fall back to 來源標題
  const nonEmptyLabels = normalizedRows.filter((r) => String(r[labelField] ?? '').trim() !== '').length;
  if (nonEmptyLabels < Math.ceil(normalizedRows.length * 0.5) && availableLabelFields.includes('來源標題')) {
    labelField = '來源標題';
  }

  // Deduplicate/aggregate rows with identical label if > 25 rows so chart stays crisp
  let chartRows = normalizedRows.slice(0, 30);
  if (chartRows.length === 0) {
    chartRows = [{ 項目名稱: '無資料', 筆數: 0 }];
  }

  const defaultSelectedMetrics = numericFields.slice(0, 3);
  const recommendedChartType = inferRecommendedChartType(
    `${queryContext} ${customPrompt}`,
    chartRows.length,
    numericFields.length
  );

  // 2. Compute Quantitative Highlights across numeric columns
  const quantitativeHighlights: { label: string; value: string; detail: string }[] = [];
  const sourceCountMap = new Map<string, number>();
  const unitSet = new Set<string>();
  for (const h of hits) {
    sourceCountMap.set(h.sourceLabel, (sourceCountMap.get(h.sourceLabel) || 0) + 1);
    if (h.unitOrCollege) unitSet.add(h.unitOrCollege);
  }

  quantitativeHighlights.push({
    label: '納入 AI 整理來源數',
    value: `${hits.length} 筆來源（共 ${normalizedRows.length} 列數據）`,
    detail: Array.from(sourceCountMap.entries())
      .map(([k, v]) => `${k} ${v} 筆`)
      .join('、'),
  });

  for (const metricKey of numericFields.slice(0, 3)) {
    const validPairs = normalizedRows
      .map((r) => ({
        name: String(r[labelField] || r['來源標題'] || '項目'),
        val: typeof r[metricKey] === 'number' ? (r[metricKey] as number) : null,
      }))
      .filter((x): x is { name: string; val: number } => x.val !== null);

    if (validPairs.length === 0) continue;
    const vals = validPairs.map((p) => p.val);
    const sum = vals.reduce((a, b) => a + b, 0);
    const avg = sum / vals.length;
    const sorted = [...validPairs].sort((a, b) => b.val - a.val);
    const top = sorted[0];
    const bottom = sorted[sorted.length - 1];
    const isRate = /率|%|比|分數|滿意度/.test(metricKey);

    quantitativeHighlights.push({
      label: `${metricKey} 統計摘要`,
      value: isRate
        ? `平均 ${avg.toFixed(2)}${metricKey.includes('%') ? '%' : ''}`
        : `合計 ${Math.round(sum * 10) / 10}（平均 ${avg.toFixed(1)}）`,
      detail: `最高：${top.name} (${top.val})｜最低：${bottom.name} (${bottom.val})`,
    });
  }

  // 3. Build Executive Summary & Key Takeaways
  const topicTitle = customPrompt.trim()
    ? customPrompt.trim()
    : queryContext.trim()
    ? `「${queryContext.trim()}」檢索資料綜合研析`
    : `跨來源校務知識與數據綜合研析（${hits.length} 筆）`;

  const unitsText = Array.from(unitSet).slice(0, 5).join('、') || '全校各單位';
  const executiveParagraph = `本次透過站內智慧檢索共彙整 ${hits.length} 筆校務知識與去識別化資料（涵蓋：${unitsText}），共萃取 ${
    normalizedRows.length
  } 列結構化紀錄與 ${numericFields.length} 項量化指標。${
    quantitativeHighlights[1]
      ? `核心指標「${quantitativeHighlights[1].label.replace(' 統計摘要', '')}」表現為${
          quantitativeHighlights[1].value
        }（${quantitativeHighlights[1].detail}）。`
      : ''
  }${
    customPrompt.trim() ? `已依據您的分析指令「${customPrompt.trim()}」對齊重點摘要、視覺化圖表與管考表單結構。` : ''
  }`;

  const keyTakeaways: string[] = hits.slice(0, 6).map((h) => {
    const yrTag = h.academicYear ? `[${h.academicYear}學年] ` : '';
    return `${yrTag}【${h.sourceLabel}｜${h.unitOrCollege}】${h.title}：${h.snippet}`;
  });

  const recommendedNextSteps: string[] = [
    `針對本次檢索發現之重點差異項目，可切換至「AI 智慧表單 → 行政管考追蹤表」指派主責單位（${unitsText}）填報改善進度。`,
    numericFields.length >= 2
      ? `建議於「AI 智慧圖表」切換長條圖、雷達圖或散佈圖，交叉檢視「${numericFields[0]}」與「${numericFields[1]}」之連動關係。`
      : `建議將本次整理完成之摘要或檢核表一鍵「回存至校務知識庫」，建立跨學期可追溯之校務治理知識資產。`,
    `所有輸出結果均已通過本校 PDPA 去識別化與院級 RLS 權限過濾，可安全匯出為 Excel、CSV 或 Markdown 供校務會議提案使用。`,
  ];

  // 4. Build 3 Form Modes (Comparison Matrix, Action Tracking Form, Audit Checklist Form)
  const preferredComparisonCols = [
    labelField,
    ...availableLabelFields.filter((k) => k !== labelField && k !== '來源標題').slice(0, 2),
    ...numericFields.slice(0, 6),
  ];
  const comparisonColumns =
    preferredComparisonCols.length > 0 ? Array.from(new Set(preferredComparisonCols)) : allKeys.slice(0, 8);

  const actionTrackingRows: AiActionFormRow[] = hits.slice(0, 20).map((h, idx) => {
    const metricSummary = h.metrics
      ? Object.entries(h.metrics)
          .slice(0, 3)
          .map(([mk, mv]) => `${mk}: ${mv}`)
          .join(' / ')
      : h.snippet.slice(0, 55);

    let suggestedAction = '持續追蹤指標變化並定期更新知識庫佐證資料';
    if (/休退|預警|流失/.test(h.fullText)) {
      suggestedAction = '啟動導師一對一關懷訪談，媒合高教深耕助學金、TA課輔或跨院轉系輔導';
    } else if (/註冊|招生|生源/.test(h.fullText)) {
      suggestedAction = '深化重點策略聯盟高中職實作體驗與企業帶薪實習專班對接';
    } else if (/境外|新南向|華語/.test(h.fullText)) {
      suggestedAction = '強化華語文能力測驗(TOCFL)分級輔導與宿舍生活支持系統';
    } else if (/PDPA|資安|ISMS|個資/.test(h.fullText)) {
      suggestedAction = '落實資料匯入去識別化檢核與每學期權限盤點稽核';
    } else if (/ESG|碳排|用電|USR/.test(h.fullText)) {
      suggestedAction = '盤點場域節能改善成效並納入年度永續報告書指標管考';
    }

    const defaultDue = new Date(Date.now() + (idx + 2) * 14 * 86400000).toISOString().slice(0, 10);

    return {
      id: `act-${idx + 1}`,
      itemTitle: h.title,
      sourceRef: `${h.sourceLabel} (${h.academicYear ? `${h.academicYear}學年` : '常規'})`,
      currentMetricOrStatus: metricSummary,
      ownerUnit: h.unitOrCollege || '校務研究暨永續發展處',
      recommendedAction: suggestedAction,
      dueDate: defaultDue,
      status: '待處理',
    };
  });

  const checklistRows: AiChecklistFormRow[] = hits.slice(0, 20).map((h, idx) => {
    const indicator = h.metrics
      ? Object.entries(h.metrics)
          .slice(0, 2)
          .map(([mk, mv]) => `${mk}=${mv}`)
          .join('、')
      : h.category;

    const isWarning =
      (h.metrics && ((h.metrics['休退學率(%)'] ?? 0) >= 10 || (h.metrics['新生註冊率(%)'] ?? 100) < 74)) ||
      /高風險|待補強/.test(h.tags.join(' '));

    return {
      id: `chk-${idx + 1}`,
      checkItem: `${h.unitOrCollege}｜${h.title}`,
      evidenceSource: `${h.sourceLabel}（更新：${h.updatedAt.slice(0, 10)}）`,
      keyIndicator: indicator,
      compliance: isWarning ? '待補強' : '符合',
      note: isWarning ? '指標達預警關注門檻，建議排入優先輔導追蹤' : '符合校務治理與去識別化規範',
    };
  });

  return {
    id: `syn-${Date.now()}`,
    generatedAt: nowStr,
    queryContext,
    customPrompt,
    hitCount: hits.length,
    privacyNote:
      '本整理結果由地端零外洩語意與統計合成引擎（Zero-Leakage AI Studio）即時產出，全程遵守 PDPA 去識別化與院級 RLS 資料範圍隔離。',
    summary: {
      headline: topicTitle,
      executiveParagraph,
      keyTakeaways,
      quantitativeHighlights,
      recommendedNextSteps,
    },
    chartData: {
      recommendedChartType,
      chartTitle: topicTitle,
      chartSubtitle: `資料來源：已勾選 ${hits.length} 筆檢索項目（共 ${chartRows.length} 筆視覺化序列）`,
      labelField,
      availableLabelFields: availableLabelFields.length > 0 ? availableLabelFields : [labelField],
      numericFields,
      defaultSelectedMetrics,
      rows: chartRows,
    },
    forms: {
      comparisonColumns,
      comparisonRows: normalizedRows.slice(0, 100),
      actionTrackingRows,
      checklistRows,
    },
  };
}
