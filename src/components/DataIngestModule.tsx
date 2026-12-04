'use client';

import React, { useMemo, useState } from 'react';
import {
  AcademicYearTrend,
  DatasetCategory,
  IngestedDataset,
  PdpaPolicy,
  SemesterCode,
} from '@/lib/types';
import { OFFICIAL_CSV_TEMPLATES } from '@/lib/csvDriver';
import { YDU_UNIT_DATA_BLUEPRINTS, UnitDataBlueprint } from '@/lib/moeDataCatalog';
import {
  aiAnalyzeHeaders,
  applyColumnMappingToRows,
  CANONICAL_SCHEMAS,
  ParsedSheetData,
  parsePastedTableText,
  parseUniversalFile,
} from '@/lib/universalParser';
import {
  Upload,
  ShieldCheck,
  FileSpreadsheet,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Download,
  Database,
  CalendarPlus,
  FolderTree,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface DataIngestModuleProps {
  canIngest: boolean;
  pdpaPolicy: PdpaPolicy;
  datasets: IngestedDataset[];
  annualTrends: AcademicYearTrend[];
  onDataMutated: (preferredYear?: number) => Promise<void>;
}

const DATASET_CATEGORIES: DatasetCategory[] = [
  '各系所校務核心統計',
  '休退學原因結構',
  '境內外生源分布',
  '學生早期預警明細',
  '其他校務資料集',
];

export const DataIngestModule: React.FC<DataIngestModuleProps> = ({
  canIngest,
  pdpaPolicy,
  datasets,
  annualTrends,
  onDataMutated,
}) => {
  const maxExistingYear = annualTrends.length
    ? Math.max(...annualTrends.map((t) => t.rocYear))
    : 114;

  // Partition fields
  const [academicYear, setAcademicYear] = useState<number>(114);
  const [semester, setSemester] = useState<SemesterCode>('1');
  const [unitName, setUnitName] = useState<string>('教務處');
  const [snapshotDate, setSnapshotDate] = useState<string>('2025-10-15');
  const [category, setCategory] = useState<DatasetCategory>('各系所校務核心統計');
  const [fileName, setFileName] = useState<string>('');

  // Multi-format parsed state & AI schema mapper
  const [rawTextInput, setRawTextInput] = useState<string>('');
  const [sheets, setSheets] = useState<ParsedSheetData[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState<number>(0);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});
  const [aiScore, setAiScore] = useState<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [latestDataset, setLatestDataset] = useState<IngestedDataset | null>(datasets[0] || null);
  const [moeFilter, setMoeFilter] = useState<string>('全部');

  // Registry filters
  const [regYearFilter, setRegYearFilter] = useState<string>('ALL');
  const [regSemFilter, setRegSemFilter] = useState<string>('ALL');

  // New Academic Year manual opening form (optional school-level funding/research metrics)
  const [showPeriodForm, setShowPeriodForm] = useState(false);
  const [newPeriodYear, setNewPeriodYear] = useState<number>(maxExistingYear + 1);
  const [newPeriodEnrolled, setNewPeriodEnrolled] = useState<number>(0);
  const [newPeriodIntl, setNewPeriodIntl] = useState<number>(0);
  const [newPeriodRegRate, setNewPeriodRegRate] = useState<number>(0);
  const [newPeriodStabRate, setNewPeriodStabRate] = useState<number>(0);
  const [newPeriodSusp, setNewPeriodSusp] = useState<number>(0);
  const [newPeriodDrop, setNewPeriodDrop] = useState<number>(0);
  const [savingPeriod, setSavingPeriod] = useState(false);

  const activeSheet = sheets[activeSheetIdx] || null;

  const filteredBlueprints =
    moeFilter === '全部'
      ? YDU_UNIT_DATA_BLUEPRINTS
      : YDU_UNIT_DATA_BLUEPRINTS.filter((b) => b.moeCategory === moeFilter);

  const registryYears = useMemo(
    () => Array.from(new Set(datasets.map((d) => d.academicYear))).sort((a, b) => b - a),
    [datasets]
  );

  const filteredDatasets = useMemo(() => {
    return datasets.filter((ds) => {
      if (regYearFilter !== 'ALL' && String(ds.academicYear) !== regYearFilter) return false;
      if (regSemFilter === '1' && ds.semester !== '1') return false;
      if (regSemFilter === '2' && ds.semester !== '2') return false;
      if (regSemFilter === 'YEAR' && ds.semester !== 'ALL') return false;
      return true;
    });
  }, [datasets, regYearFilter, regSemFilter]);

  const applyAiAnalysis = (sheet: ParsedSheetData, forcedCat?: DatasetCategory) => {
    const analysis = aiAnalyzeHeaders(sheet.headers, forcedCat);
    setCategory(forcedCat || analysis.suggestedCategory);
    setColumnMap(analysis.columnMap);
    setAiScore(analysis.matchScore);
  };

  const handleYearOrSemesterChange = (nextYear: number, nextSem: SemesterCode) => {
    setAcademicYear(nextYear);
    setSemester(nextSem);
    const defaultDate =
      nextSem === '2' ? `${nextYear + 1912}-03-15` : `${nextYear + 1911}-10-15`;
    setSnapshotDate(defaultDate);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setFileName(file.name);
    try {
      const parsedSheets = await parseUniversalFile(file);
      setSheets(parsedSheets);
      setActiveSheetIdx(0);
      const first = parsedSheets[0];
      if (first && first.headers.length > 0 && first.rows.length > 0) {
        applyAiAnalysis(first);
        setRawTextInput('');
        setFeedback({
          type: 'ok',
          text: `已自動解析【${first.detectedFormat}】共 ${first.rows.length} 筆（${first.headers.length} 欄${
            first.encodingNote ? `・編碼：${first.encodingNote}` : ''
          }${parsedSheets.length > 1 ? `・偵測到 ${parsedSheets.length} 個工作表` : ''}），AI 語意欄位引擎已完成標準欄位自動對齊！請確認下方映射後點擊入庫。`,
        });
      } else {
        setFeedback({ type: 'err', text: '檔案中未偵測到有效資料列，請確認格式正確。' });
      }
    } catch {
      setFeedback({ type: 'err', text: '檔案解析失敗，請確認檔案未受密碼加密或損毀。' });
    }
  };

  const handleTextParse = (text: string) => {
    setRawTextInput(text);
    if (!text.trim()) {
      setSheets([]);
      setColumnMap({});
      setAiScore(0);
      return;
    }
    const parsed = parsePastedTableText(text);
    setSheets([parsed]);
    setActiveSheetIdx(0);
    if (parsed.headers.length > 0) {
      applyAiAnalysis(parsed);
      if (!fileName) {
        const semTag = semester === 'ALL' ? '全學年' : semester;
        setFileName(`${academicYear}-${semTag}_${unitName}_匯入資料.csv`);
      }
    }
  };

  const handleSelectSheet = (idx: number) => {
    setActiveSheetIdx(idx);
    const chosen = sheets[idx];
    if (chosen) applyAiAnalysis(chosen);
  };

  const handleCategoryChange = (nextCat: DatasetCategory) => {
    setCategory(nextCat);
    if (activeSheet && activeSheet.headers.length > 0) {
      const analysis = aiAnalyzeHeaders(activeSheet.headers, nextCat);
      setColumnMap(analysis.columnMap);
      setAiScore(analysis.matchScore);
    }
  };

  const downloadBlankTemplate = (cat: Exclude<DatasetCategory, '其他校務資料集'>) => {
    const tpl = OFFICIAL_CSV_TEMPLATES[cat];
    const blob = new Blob(['\uFEFF' + tpl.headers + '\r\n'], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = tpl.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadBlueprintHeadersOnly = (bp: UnitDataBlueprint) => {
    const headerLine = bp.sampleCsv.split(/\r?\n/)[0] || '';
    const semTag = semester === 'ALL' ? '全學年' : semester;
    setUnitName(bp.unitName);
    setFileName(`${academicYear}-${semTag}_${bp.unitName}_正式匯入.csv`);
    setRawTextInput(headerLine + '\n');
    setSheets([]);
    setFeedback({
      type: 'ok',
      text: `已帶入【${bp.unitName}（${bp.moeTableCodes}）】標準空白欄位標題列（不含假資料），請貼上真實數據或直接上傳 Excel／CSV／JSON 檔！`,
    });
  };

  const handleCreatePeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPeriod(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/ir/periods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rocYear: newPeriodYear,
          enrolled: newPeriodEnrolled,
          international: newPeriodIntl,
          registrationRate: newPeriodRegRate,
          dayStabilityRate: newPeriodStabRate,
          eveningStabilityRate: newPeriodStabRate,
          suspensionCount: newPeriodSusp,
          dropoutCount: newPeriodDrop,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || '開立新學年度失敗' });
      } else {
        await onDataMutated(newPeriodYear);
        handleYearOrSemesterChange(newPeriodYear, '1');
        setShowPeriodForm(false);
        setFeedback({
          type: 'ok',
          text: `已開立【${newPeriodYear} 學年度】並寫入私有儲存空間，Power BI 學年度切片器已同步更新。`,
        });
      }
    } catch {
      setFeedback({ type: 'err', text: '建立學年度分區連線異常' });
    } finally {
      setSavingPeriod(false);
    }
  };

  const handleIngest = async () => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const sheet = activeSheet || (rawTextInput.trim() ? parsePastedTableText(rawTextInput) : null);
      if (!sheet || sheet.rows.length === 0) {
        setFeedback({
          type: 'err',
          text: '請先上傳 Excel／CSV／TSV／JSON 檔案，或在下方貼上含標題列與至少一筆真實資料的表格。',
        });
        setSubmitting(false);
        return;
      }

      const mappedRows = applyColumnMappingToRows(sheet.rows, columnMap);
      const semTag = semester === 'ALL' ? '全學年' : semester;
      const finalName = fileName.trim() || `${academicYear}-${semTag}_${unitName}_${category}.csv`;

      const res = await fetch('/api/ir/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: finalName,
          category,
          academicYear,
          semester,
          unitName,
          snapshotDate,
          rows: mappedRows,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || '匯入失敗' });
      } else {
        setLatestDataset(json.dataset);
        await onDataMutated(academicYear);
        setFeedback({
          type: 'ok',
          text: `成功入庫至分區 [${academicYear}-${semester}]（${json.dataset.blobPartitionPath}）共 ${json.dataset.rowCount} 筆！已即時驅動 Power BI 圖表 ${json.dataset.appliedToDashboardCount} 筆真實紀錄；PDPA 自動去識別化 ${json.dataset.piiValuesMasked} 筆、k-匿名遮蔽 ${json.dataset.kSuppressedCells} 格。`,
        });
      }
    } catch {
      setFeedback({ type: 'err', text: '上傳連線異常' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDataset = async (ds: IngestedDataset) => {
    if (!window.confirm(`確定要移除資料集「${ds.name}」並同步從 Power BI 儀表板回滾其數據嗎？`)) {
      return;
    }
    setDeletingId(ds.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/ir/ingest?id=${encodeURIComponent(ds.id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || '移除資料集失敗' });
      } else {
        if (latestDataset?.id === ds.id) setLatestDataset(null);
        await onDataMutated();
        setFeedback({
          type: 'ok',
          text: `已移除「${ds.name}」並同步從 Power BI 圖表回滾其 ${ds.rowCount} 筆紀錄。`,
        });
      }
    } catch {
      setFeedback({ type: 'err', text: '移除資料集連線異常' });
    } finally {
      setDeletingId(null);
    }
  };

  if (!canIngest) {
    return (
      <div className="ir-card p-8 text-center space-y-3">
        <Lock className="w-10 h-10 text-amber-600 mx-auto" />
        <h3 className="text-base font-extrabold text-slate-900">
          RBAC 權限控管：此帳號無權匯入校務資料集（HTTP 403）
        </h3>
        <p className="text-xs text-slate-600 max-w-xl mx-auto">
          為確保校務資料治理品質與《個人資料保護法》合規，僅具總管理者授予「資料上傳」權限之帳號可匯入真實資料集。
        </p>
      </div>
    );
  }

  const canonicalOptions =
    category !== '其他校務資料集' ? CANONICAL_SCHEMAS[category] : [];

  return (
    <div className="space-y-4">
      {/* Real-Data-Driven Partition Governance Banner */}
      <div className="ir-card p-4 bg-gradient-to-r from-slate-900 to-[#11374F] text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
              <FolderTree className="w-4 h-4 text-amber-300" />
              全格式 AI 智慧匯入 × 學年度／學期物理分區（純真實資料驅動・零示範假資料）
            </div>
            <p className="text-xs text-teal-100/85 mt-0.5">
              支援 <b>Excel (.xlsx/.xls/.ods)</b>、<b>CSV (UTF-8/Big5自動轉碼)</b>、<b>TSV</b>、<b>JSON</b>、<b>Markdown 表格</b> 與 <b>直接從 Excel 複製貼上</b>；AI 語意欄位引擎自動對齊標準星狀結構後即時驅動全站 Power BI 圖表。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPeriodForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 transition-colors"
          >
            <CalendarPlus className="w-4 h-4" />
            {showPeriodForm ? '收合手動開帳表單' : `手動補登校級年度彙總`}
          </button>
        </div>

        {showPeriodForm && (
          <form onSubmit={handleCreatePeriod} className="pt-3 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs">
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">學年度 (民國)</label>
              <input
                type="number"
                min={105}
                max={135}
                value={newPeriodYear}
                onChange={(e) => setNewPeriodYear(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 font-bold"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">全校在學人數</label>
              <input
                type="number"
                value={newPeriodEnrolled}
                onChange={(e) => setNewPeriodEnrolled(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">境外學位生數</label>
              <input
                type="number"
                value={newPeriodIntl}
                onChange={(e) => setNewPeriodIntl(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">新生註冊率 (%)</label>
              <input
                type="number"
                step="0.01"
                value={newPeriodRegRate}
                onChange={(e) => setNewPeriodRegRate(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">就學穩定率 (%)</label>
              <input
                type="number"
                step="0.01"
                value={newPeriodStabRate}
                onChange={(e) => setNewPeriodStabRate(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">休學人次</label>
              <input
                type="number"
                value={newPeriodSusp}
                onChange={(e) => setNewPeriodSusp(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">退學人次</label>
              <input
                type="number"
                value={newPeriodDrop}
                onChange={(e) => setNewPeriodDrop(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 font-semibold"
                required
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={savingPeriod}
                className="w-full py-1.5 px-3 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold cursor-pointer disabled:opacity-50"
              >
                {savingPeriod ? '寫入中...' : '確認寫入'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 4 Official Blank Templates That Directly Drive Power BI Dashboards */}
      <div className="ir-card p-5 space-y-3">
        <div>
          <h3 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-2">
            <Download className="w-4 h-4 text-[#0F766E]" />
            四大 Power BI 儀表板標準空白範本（支援 Excel 開啟填寫，零假資料）
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            您也可以直接上傳校內既有 Excel（.xlsx/.xls）、CSV（含舊版 Big5）、TSV 或 JSON 檔，AI 語意欄位引擎會自動對齊欄位，無需手動改表頭！
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {(Object.keys(OFFICIAL_CSV_TEMPLATES) as Exclude<DatasetCategory, '其他校務資料集'>[]).map((cat) => {
            const tpl = OFFICIAL_CSV_TEMPLATES[cat];
            return (
              <div key={cat} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 flex flex-col justify-between gap-2.5">
                <div>
                  <div className="text-xs font-extrabold text-slate-900">{cat}</div>
                  <div className="text-[10.5px] font-bold text-[#0F766E] mt-1">
                    驅動：{tpl.drivesCharts}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{tpl.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlankTemplate(cat)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-white border border-[#0F766E] text-[#0F766E] hover:bg-[#0F766E] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  下載空白 Excel/CSV 範本
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Upload + AI Schema Mapper + Partitioned Registry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 ir-card p-5 space-y-3.5">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#0F766E]" />
              多格式智慧資料匯入與 PDPA 自動去識別化工作台
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              上傳 Excel／CSV／TSV／JSON 或貼上表格 → AI 自動語意對齊欄位 → 伺服器端 PDPA 去識別化 → 即時驅動全站 Power BI 統計與分析
            </p>
          </div>

          {/* 4 Partition Keys */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-teal-50/70 border border-teal-200">
            <div>
              <label className="block text-[11px] font-extrabold text-teal-950 mb-1">1. 歸屬學年度 *</label>
              <input
                type="number"
                min={105}
                max={135}
                value={academicYear}
                onChange={(e) => handleYearOrSemesterChange(Number(e.target.value), semester)}
                className="w-full px-2.5 py-1.5 text-xs font-bold border border-teal-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold text-teal-950 mb-1">2. 歸屬學期 *</label>
              <select
                value={semester}
                onChange={(e) => handleYearOrSemesterChange(academicYear, e.target.value as SemesterCode)}
                className="w-full px-2.5 py-1.5 text-xs font-bold border border-teal-300 rounded-lg bg-white"
              >
                <option value="1">第1學期（上・10/15）</option>
                <option value="2">第2學期（下・3/15）</option>
                <option value="ALL">全學年彙總</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-extrabold text-teal-950 mb-1">3. 提報單位</label>
              <select
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-semibold border border-teal-300 rounded-lg bg-white"
              >
                {YDU_UNIT_DATA_BLUEPRINTS.map((bp) => (
                  <option key={bp.id} value={bp.unitName}>
                    {bp.unitName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-extrabold text-teal-950 mb-1">4. 資料基準日</label>
              <input
                type="date"
                value={snapshotDate}
                onChange={(e) => setSnapshotDate(e.target.value)}
                className="w-full px-2 py-1.5 text-xs font-semibold border border-teal-300 rounded-lg bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">目標資料集類型（AI 可自動判別）</label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as DatasetCategory)}
                className="w-full px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
              >
                {DATASET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">資料集顯示名稱</label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="例如：114-1_教務處各系所統計.xlsx"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">上傳多格式檔案（Excel/CSV/JSON）</label>
              <input
                type="file"
                accept=".xlsx,.xls,.ods,.csv,.tsv,.json,.txt,.md"
                onChange={handleFileUpload}
                className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-800 hover:file:bg-teal-100"
              />
            </div>
          </div>

          {/* Excel Multi-Worksheet Picker */}
          {sheets.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs">
              <span className="font-bold text-indigo-900">偵測到多個 Excel 工作表，請選擇要匯入的工作表：</span>
              {sheets.map((sh, i) => (
                <button
                  key={sh.sheetName}
                  type="button"
                  onClick={() => handleSelectSheet(i)}
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                    i === activeSheetIdx ? 'bg-indigo-700 text-white' : 'bg-white text-indigo-800 border border-indigo-200'
                  }`}
                >
                  {sh.sheetName} ({sh.rows.length} 筆)
                </button>
              ))}
            </div>
          )}

          {/* Direct Paste Area (Excel / Word / JSON / Markdown / CSV) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              或直接貼上資料（支援 Excel 複製貼上 Tab 表格、CSV、JSON 陣列、Markdown 表格）：
            </label>
            <textarea
              rows={5}
              value={rawTextInput}
              onChange={(e) => handleTextParse(e.target.value)}
              placeholder="可直接從 Excel 選取儲存格 Ctrl+C → Ctrl+V 貼上，或貼入 CSV／JSON 內容；系統將自動辨識格式並以 AI 語意對齊欄位..."
              className="w-full p-3 font-mono text-[11.5px] bg-slate-900 text-emerald-200 placeholder:text-slate-500 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            />
          </div>

          {/* AI Semantic Schema Mapping Verification Panel */}
          {activeSheet && activeSheet.headers.length > 0 && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-teal-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#0F766E]" />
                  AI 語意欄位自動對齊確認（格式：{activeSheet.detectedFormat}・共 {activeSheet.rows.length} 筆・匹配度 {aiScore}%）
                </div>
                <span className="text-[10.5px] text-teal-800 font-semibold">
                  確認對應正確即可零誤差驅動統計分析（亦可手動微調）
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                {activeSheet.headers.map((srcHeader) => (
                  <div key={srcHeader} className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-1.5">
                    <span className="font-bold text-slate-700 truncate" title={srcHeader}>
                      {srcHeader}
                    </span>
                    <span className="text-slate-400">→</span>
                    <select
                      value={columnMap[srcHeader] || ''}
                      onChange={(e) =>
                        setColumnMap((prev) => ({ ...prev, [srcHeader]: e.target.value }))
                      }
                      className={`text-[11px] font-bold rounded px-1.5 py-0.5 border max-w-[130px] ${
                        columnMap[srcHeader]
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      <option value="">保留原欄名</option>
                      {canonicalOptions.map((opt) => (
                        <option key={opt.canonical} value={opt.canonical}>
                          {opt.canonical} ({opt.label})
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {feedback && (
            <div
              className={`flex items-start gap-2 p-3 rounded-lg text-xs font-semibold ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600">
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                k-匿名門檻：k ≥ {pdpaPolicy.kAnonymityThreshold}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-semibold">
                學號 SHA-256：{pdpaPolicy.hashStudentIds ? '強制開啟' : '關閉'}
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-semibold">
                身分證阻斷：{pdpaPolicy.blockRawNationalId ? '強制剝離' : '關閉'}
              </span>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleIngest}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-bold hover:bg-[#115E59] disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {submitting ? '正在去識別化並更新 Power BI 圖表...' : '執行 PDPA 去識別化並即時更新儀表板'}
            </button>
          </div>
        </div>

        {/* Partitioned Real Datasets Registry with Rollback Delete */}
        <div className="lg:col-span-5 ir-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#1E3A8A]" />
              已入庫真實資料集分區清冊（{filteredDatasets.length} / {datasets.length} 份）
            </h3>
            <div className="flex items-center gap-1.5">
              <select
                aria-label="清冊學年度篩選"
                value={regYearFilter}
                onChange={(e) => setRegYearFilter(e.target.value)}
                className="text-[11px] font-bold border border-slate-300 rounded px-2 py-1 bg-white"
              >
                <option value="ALL">全部學年</option>
                {registryYears.map((y) => (
                  <option key={y} value={String(y)}>
                    {y} 學年
                  </option>
                ))}
              </select>
              <select
                aria-label="清冊學期篩選"
                value={regSemFilter}
                onChange={(e) => setRegSemFilter(e.target.value)}
                className="text-[11px] font-bold border border-slate-300 rounded px-2 py-1 bg-white"
              >
                <option value="ALL">全部學期</option>
                <option value="1">第1學期</option>
                <option value="2">第2學期</option>
                <option value="YEAR">全學年彙總</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {filteredDatasets.map((ds) => {
              const periodTag =
                ds.semester === 'ALL'
                  ? `${ds.academicYear} 全學年`
                  : `${ds.academicYear}-${ds.semester} 學期`;
              return (
                <div
                  key={ds.id}
                  onClick={() => setLatestDataset(ds)}
                  className={`p-3 rounded-lg border transition-all cursor-pointer ${
                    latestDataset?.id === ds.id
                      ? 'border-[#0F766E] bg-teal-50/60'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">{ds.name}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#0B1F3A] text-amber-300">
                        {periodTag}
                      </span>
                      <button
                        type="button"
                        disabled={deletingId === ds.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDataset(ds);
                        }}
                        title="移除此資料集並回滾儀表板"
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 text-[10px] font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        移除
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5">
                    <span className="font-semibold text-[#0F766E]">{ds.category}</span>
                    {ds.unitName && <span>單位：<b>{ds.unitName}</b></span>}
                    <span>總筆數：<b>{ds.rowCount}</b></span>
                    <span>驅動圖表：<b className="text-emerald-700">{ds.appliedToDashboardCount}</b></span>
                    <span>攔截個資：<b className="text-rose-700">{ds.piiValuesMasked}</b></span>
                  </div>
                  {ds.blobPartitionPath && (
                    <div className="text-[10px] font-mono text-slate-400 mt-1 truncate">
                      分區路徑：{ds.blobPartitionPath}
                    </div>
                  )}
                </div>
              );
            })}
            {filteredDatasets.length === 0 && (
              <div className="text-xs text-slate-500 text-center py-8 border border-dashed border-slate-200 rounded-lg">
                目前尚無已匯入之真實資料集（已全面移除示範假資料）
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sanitized Output Preview Table */}
      {latestDataset && (
        <div className="ir-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">
                🛡️ 去識別化結果實測預覽：{latestDataset.name}
              </h3>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {latestDataset.piiFieldsDetected.length > 0 ? (
                  latestDataset.piiFieldsDetected.map((f) => (
                    <span
                      key={f}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 font-semibold"
                    >
                      已保護：{f}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-emerald-700 font-semibold">未偵測到敏感個資欄位（安全彙總表）</span>
                )}
              </div>
            </div>
          </div>

          {latestDataset.previewRows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                    {Object.keys(latestDataset.previewRows[0]).map((col) => (
                      <th key={col} className="py-2 px-2.5 font-semibold whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {latestDataset.previewRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      {Object.values(row).map((v, ci) => {
                        const s = String(v);
                        const isMasked = s.includes('PDPA') || s.includes('YDU-ANON') || s.includes('k-匿名') || s.includes('○');
                        return (
                          <td
                            key={ci}
                            className={`py-2 px-2.5 whitespace-nowrap ${
                              isMasked ? 'font-mono font-bold text-[#0F766E] bg-teal-50/40' : 'text-slate-700'
                            }`}
                          >
                            {s}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* YDU 2026/11/2 Units x MOE Database Blueprint Matrix */}
      <div className="ir-card p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0F766E]" />
              育達科大 2026 行政單位職能 × 教育部技專校務基本資料庫（學／教／研／校／財／ESG）匯入藍圖
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              依最新校內一級單位編制盤點各處室應定期匯入之表冊，點擊按鈕可帶入標準空白標題列（不含假資料）
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {['全部', '學類 (學生)', '教類 (師資)', '研類 (產學)', '校類 (校務資源)', '財類 (財務)', '永續與治理 (ESG/ISMS)'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setMoeFilter(cat)}
                className={`px-2.5 py-1 text-[11px] rounded-full font-bold cursor-pointer transition-colors ${
                  moeFilter === cat
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1">
          {filteredBlueprints.map((bp) => (
            <div key={bp.id} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 flex flex-col justify-between gap-2.5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{bp.unitName}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 shrink-0">
                    {bp.moeCategory}
                  </span>
                </div>
                <div className="text-[10.5px] text-slate-500 mt-0.5">{bp.subUnits}</div>
                <div className="text-[11px] font-mono font-bold text-[#1E3A8A] mt-1.5">
                  教育部表冊：{bp.moeTableCodes}
                </div>
                <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-700 list-disc pl-4">
                  {bp.coreDatasets.map((ds) => (
                    <li key={ds}>{ds}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                  <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-semibold">
                    週期：{bp.updateCadence}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      bp.piiRiskLevel.startsWith('高敏感')
                        ? 'bg-rose-100 text-rose-800'
                        : bp.piiRiskLevel.startsWith('中敏感')
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {bp.piiRiskLevel.split(' ')[0]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => loadBlueprintHeadersOnly(bp)}
                  className="w-full py-1.5 text-[11.5px] font-bold rounded-lg bg-white border border-[#0F766E] text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors cursor-pointer"
                >
                  帶入此單位標準空白表頭
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
