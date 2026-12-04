'use client';

import React, { useMemo, useState } from 'react';
import { AcademicYearTrend, IngestedDataset, PdpaPolicy, SemesterCode } from '@/lib/types';
import { YDU_UNIT_DATA_BLUEPRINTS, UnitDataBlueprint } from '@/lib/moeDataCatalog';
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
} from 'lucide-react';

interface DataIngestModuleProps {
  canIngest: boolean;
  pdpaPolicy: PdpaPolicy;
  datasets: IngestedDataset[];
  annualTrends: AcademicYearTrend[];
  onDatasetsChange: (next: IngestedDataset[]) => void;
  onAnnualTrendsChange: (next: AcademicYearTrend[], autoSelectYear?: number) => void;
}

const SAMPLE_PII_CSV = `學年度,學期,學院,系所,學號,學生姓名,身分證字號,聯絡手機,電子郵件,狀態,休退人數
115,第1學期,休閒創意學院,餐旅經營系,11501001,王大明,K123456789,0912-345-678,daming@ydu.edu.tw,期中預警,3
115,第1學期,科技創新學院,資訊管理系(所),11502015,陳小芳,K223456781,0928-111-222,fang@ydu.edu.tw,缺曠觀察,8
115,第1學期,人文管理學院,幼兒保育系,11503009,林志遠,A129876543,0955-888-999,zhiyuan@ydu.edu.tw,工讀輔導,2
115,第1學期,科技創新學院,物聯網工程與應用學位學程,11504022,阮文雄,F180012345,0977-654-321,hung@ydu.edu.tw,華語銜接,6`;

function parseCsvText(text: string): Record<string, string | number>[] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim());
    const obj: Record<string, string | number> = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i] ?? '';
    });
    return obj;
  });
}

export const DataIngestModule: React.FC<DataIngestModuleProps> = ({
  canIngest,
  pdpaPolicy,
  datasets,
  annualTrends,
  onDatasetsChange,
  onAnnualTrendsChange,
}) => {
  const maxExistingYear = annualTrends.length
    ? Math.max(...annualTrends.map((t) => t.rocYear))
    : 114;

  // Partition fields for CSV upload
  const [academicYear, setAcademicYear] = useState<number>(115);
  const [semester, setSemester] = useState<SemesterCode>('1');
  const [unitName, setUnitName] = useState<string>('教務處');
  const [snapshotDate, setSnapshotDate] = useState<string>('2026-10-15');
  const [category, setCategory] = useState<IngestedDataset['category']>('休退學異動');
  const [fileName, setFileName] = useState('115-1_校務預警含個資測試檔.csv');
  const [csvInput, setCsvInput] = useState(SAMPLE_PII_CSV);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [latestDataset, setLatestDataset] = useState<IngestedDataset | null>(datasets[0] || null);
  const [moeFilter, setMoeFilter] = useState<string>('全部');

  // Registry partition filter
  const [regYearFilter, setRegYearFilter] = useState<string>('ALL');
  const [regSemFilter, setRegSemFilter] = useState<string>('ALL');

  // New Academic Year Opening Form
  const [showPeriodForm, setShowPeriodForm] = useState(false);
  const [newPeriodYear, setNewPeriodYear] = useState<number>(maxExistingYear + 1);
  const [newPeriodEnrolled, setNewPeriodEnrolled] = useState<number>(3560);
  const [newPeriodIntl, setNewPeriodIntl] = useState<number>(1260);
  const [newPeriodRegRate, setNewPeriodRegRate] = useState<number>(77.8);
  const [newPeriodStabRate, setNewPeriodStabRate] = useState<number>(82.9);
  const [newPeriodSusp, setNewPeriodSusp] = useState<number>(172);
  const [newPeriodDrop, setNewPeriodDrop] = useState<number>(140);
  const [savingPeriod, setSavingPeriod] = useState(false);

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

  const handleYearOrSemesterChange = (nextYear: number, nextSem: SemesterCode) => {
    setAcademicYear(nextYear);
    setSemester(nextSem);
    const defaultDate =
      nextSem === '2' ? `${nextYear + 1912}-03-15` : `${nextYear + 1911}-10-15`;
    setSnapshotDate(defaultDate);
    const semTag = nextSem === 'ALL' ? '全學年' : nextSem;
    setFileName((prev) => prev.replace(/^\d{3}(?:-[12]|_全學年)?_/, `${nextYear}-${semTag}_`));
  };

  const loadBlueprintTemplate = (bp: UnitDataBlueprint) => {
    const semTag = semester === 'ALL' ? '全學年' : semester;
    setUnitName(bp.unitName);
    setFileName(`${academicYear}-${semTag}_${bp.unitName}_${bp.moeCategory.slice(0, 2)}標準匯入.csv`);
    setCsvInput(bp.sampleCsv);
    if (bp.moeCategory.includes('學類')) setCategory('休退學異動');
    else if (bp.moeCategory.includes('研類')) setCategory('產學與證照');
    else setCategory('學習成效與問卷');
    setFeedback({
      type: 'ok',
      text: `已載入【${bp.unitName}】對應教育部「${bp.moeTableCodes}」標準 CSV 範本，並套用目前分區標籤「${academicYear} 學年度 ${semester === 'ALL' ? '全學年' : `第${semester}學期`}」！`,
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
          eveningStabilityRate: Math.min(98, Number((newPeriodStabRate + 2.3).toFixed(2))),
          suspensionCount: newPeriodSusp,
          dropoutCount: newPeriodDrop,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || '開立新學年度失敗' });
      } else {
        onAnnualTrendsChange(json.annualTrends, newPeriodYear);
        handleYearOrSemesterChange(newPeriodYear, '1');
        setShowPeriodForm(false);
        setFeedback({
          type: 'ok',
          text: `已成功開立【${newPeriodYear} 學年度（${newPeriodYear + 1911}–${newPeriodYear + 1912}）】並永久寫入私有儲存空間！Power BI 學年度切片器與歷年趨勢圖已立即新增「${newPeriodYear}學年」。`,
        });
      }
    } catch {
      setFeedback({ type: 'err', text: '建立學年度分區連線異常' });
    } finally {
      setSavingPeriod(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setCsvInput(String(reader.result || ''));
    };
    reader.readAsText(file, 'UTF-8');
  };

  const downloadSampleCsv = () => {
    const blob = new Blob(['\uFEFF' + SAMPLE_PII_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '育達IR_匯入範例檔_含個資測試攔截.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleIngest = async () => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const rows = parseCsvText(csvInput);
      if (rows.length === 0) {
        setFeedback({ type: 'err', text: 'CSV 內容至少需包含標題列與一筆資料列。' });
        setSubmitting(false);
        return;
      }
      const res = await fetch('/api/ir/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fileName,
          category,
          academicYear,
          semester,
          unitName,
          snapshotDate,
          rows,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || '匯入失敗' });
      } else {
        onDatasetsChange(json.allDatasets);
        if (Array.isArray(json.annualTrends)) {
          onAnnualTrendsChange(json.annualTrends);
        }
        setLatestDataset(json.dataset);
        setFeedback({
          type: 'ok',
          text: `成功入庫至分區 [${academicYear}-${semester}]（${json.dataset.blobPartitionPath}），共 ${json.dataset.rowCount} 筆！PDPA 引擎自動去識別化 ${json.dataset.piiValuesMasked} 筆個資值、k-匿名遮蔽 ${json.dataset.kSuppressedCells} 格小樣本數值。`,
        });
      }
    } catch {
      setFeedback({ type: 'err', text: '上傳連線異常' });
    } finally {
      setSubmitting(false);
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
          為確保校務資料治理品質與《個人資料保護法》合規，僅「系統最高管理員 (SUPER_ADMIN)」與「校務研究分析師 (IR_ANALYST)」可上傳校內 CSV／JSON 資料集。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Academic Year & Semester Partition Governance Bar */}
      <div className="ir-card p-4 bg-gradient-to-r from-slate-900 to-[#11374F] text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <FolderTree className="w-4 h-4 text-amber-300" />
              學年度 × 學期資料分區治理（對齊教育部 10/15 上學期、3/15 下學期基準日）
            </div>
            <p className="text-xs text-teal-100/85 mt-0.5">
              所有匯入資料強制以 <code className="px-1.5 py-0.5 rounded bg-white/10 text-amber-200">datasets/&lt;學年度&gt;/&lt;學期&gt;/&lt;id&gt;.json</code> 隔離存放，確保歷年與上下學期統計互不混用；開立新學年後 Power BI 切片器將即時同步新增。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPeriodForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 transition-colors"
          >
            <CalendarPlus className="w-4 h-4" />
            {showPeriodForm ? '收合新學年開帳表單' : `開立新學年度（如 ${maxExistingYear + 1} 學年）`}
          </button>
        </div>

        {showPeriodForm && (
          <form onSubmit={handleCreatePeriod} className="pt-3 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs">
            <div>
              <label className="block text-[11px] text-teal-100 font-bold mb-1">新學年度 (民國)</label>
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
                {savingPeriod ? '寫入中...' : '確認開立學年'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* YDU 2026/11/2 Units x MOE Database Blueprint Matrix */}
      <div className="ir-card p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0F766E]" />
              育達科大 2026 行政單位職能 × 教育部技專校務基本資料庫（學／教／研／校／財／ESG）匯入藍圖
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              依最新校內一級單位編制盤點各處室應定期匯入 IR 平台之標準表冊，點擊「套用單位範本」即可直接測試上傳與去識別化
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

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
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
                  onClick={() => loadBlueprintTemplate(bp)}
                  className="w-full py-1.5 text-[11.5px] font-bold rounded-lg bg-white border border-[#0F766E] text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition-colors cursor-pointer"
                >
                  套用此單位標準 CSV 範本測試匯入
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Upload & PDPA Scanner Workbench */}
        <div className="lg:col-span-7 ir-card p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#0F766E]" />
                多源校務資料蒐集與 PDPA 個資自動去識別化匯入
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                支援匯入校務系統、招生、期中預警與問卷 CSV；入庫前強制於伺服器端進行 PII 偵測、雜湊與 k-匿名遮蔽
              </p>
            </div>
            <button
              type="button"
              onClick={downloadSampleCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#0F766E] text-[#0F766E] rounded-lg hover:bg-teal-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              下載範例 CSV
            </button>
          </div>

          {/* Mandatory Academic Year / Semester / Unit Partition Keys */}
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
              <label className="block text-xs font-bold text-slate-700 mb-1">資料集類別</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IngestedDataset['category'])}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              >
                <option value="休退學異動">休退學異動</option>
                <option value="招生與註冊">招生與註冊</option>
                <option value="學習成效與問卷">學習成效與問卷</option>
                <option value="產學與證照">產學與證照</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">檔案名稱</label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">選擇本機 CSV 檔</label>
              <input
                type="file"
                accept=".csv,.txt"
                onChange={handleFileUpload}
                className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                待匯入原始 CSV 內容（預載含身分證／學號／手機測試資料，可直接測試自動攔截）：
              </label>
            </div>
            <textarea
              rows={6}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="w-full p-3 font-mono text-[11.5px] bg-slate-900 text-emerald-200 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            />
          </div>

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
              {submitting ? '正在掃描個資並安全入庫...' : '執行 PDPA 去識別化掃描並入庫'}
            </button>
          </div>
        </div>

        {/* Ingested Datasets Registry (Partitioned by Academic Year & Semester) */}
        <div className="lg:col-span-5 ir-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#1E3A8A]" />
              已入庫資料集分區清冊（{filteredDatasets.length} / {datasets.length} 份）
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
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredDatasets.map((ds) => {
              const periodTag =
                ds.semester === 'ALL'
                  ? `${ds.academicYear} 全學年`
                  : `${ds.academicYear}-${ds.semester} 學期`;
              return (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => setLatestDataset(ds)}
                  className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer ${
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
                      <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                        {ds.category}
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                    {ds.unitName && <span>單位：<b>{ds.unitName}</b></span>}
                    {ds.snapshotDate && <span>基準日：{ds.snapshotDate}</span>}
                    <span>筆數：<b>{ds.rowCount}</b></span>
                    <span>攔截個資：<b className="text-rose-700">{ds.piiValuesMasked}</b></span>
                    <span>k-匿名：<b className="text-amber-700">{ds.kSuppressedCells}</b></span>
                  </div>
                  {ds.blobPartitionPath && (
                    <div className="text-[10px] font-mono text-slate-400 mt-1 truncate">
                      分區路徑：{ds.blobPartitionPath}
                    </div>
                  )}
                </button>
              );
            })}
            {filteredDatasets.length === 0 && (
              <div className="text-xs text-slate-500 text-center py-6 border border-dashed border-slate-200 rounded-lg">
                目前篩選之學年度／學期尚無已匯入資料集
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
                  <span className="text-xs text-emerald-700 font-semibold">未偵測到敏感個資欄位</span>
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
    </div>
  );
};
