'use client';

import React, { useState } from 'react';
import { AiAnalysisReport } from '@/lib/types';
import {
  Sparkles,
  ShieldCheck,
  Lock,
  Download,
  Play,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Compass,
  Globe2,
} from 'lucide-react';

interface AiAnalystModuleProps {
  canRunAi: boolean;
  rlsScope: string;
}

const PRESET_TOPICS = [
  '當期全校休退學風險深度診斷與留任介入方案',
  '境外學位生結構依賴度與新南向招生策略評估',
  '三大學院註冊率、證照成效與畢業就業力全景診斷',
  '高風險異常系所 Z-Score 偵測與輔導資源優先配置建議',
];

export const AiAnalystModule: React.FC<AiAnalystModuleProps> = ({ canRunAi, rlsScope }) => {
  const [topic, setTopic] = useState(PRESET_TOPICS[0]);
  const [includeSwot, setIncludeSwot] = useState(true);
  const [includePest, setIncludePest] = useState(true);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<AiAnalysisReport | null>(null);
  const [error, setError] = useState('');

  const runAnalysis = async (customTopic?: string) => {
    const t = customTopic || topic;
    setTopic(t);
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: t, includeSwot, includePest }),
      });
      const json = await res.json();
      if (!res.ok) setError(json.error || 'AI 分析失敗');
      else setReport(json.report);
    } catch {
      setError('連線異常，無法呼叫 AI 統計分析引擎');
    } finally {
      setLoading(false);
    }
  };

  const downloadMarkdown = () => {
    if (!report) return;
    const sections: string[] = [
      `# 育達科技大學 IR AI 自動化校務決策報告`,
      `- **分析主題**：${report.topic}`,
      `- **分析範圍**：${report.scopeLabel}`,
      `- **產出時間**：${report.generatedAt}`,
      `- **隱私保障**：${report.privacyGuarantee}`,
      '',
      `## 一、高管決策摘要`,
      report.executiveSummary,
      '',
      `## 二、量化統計關鍵檢定`,
      `- 註冊率 vs 休退學率相關係數 (Pearson r)：${report.statisticalHighlights.pearsonRegVsDropout}`,
      `- 歷年在學人數線性斜率：${report.statisticalHighlights.enrollmentSlopePerYear} 人/年`,
      `- 境外生佔比：${report.statisticalHighlights.intlSharePct}%`,
      `- 最高異常休退系所：${report.statisticalHighlights.topAnomalyDept} (Z-Score = +${report.statisticalHighlights.topAnomalyZScore})`,
      '',
      `## 三、關鍵異常與亮點發現`,
      ...report.keyFindings.map((f, i) => `${i + 1}. **${f.title}**（${f.metric}）：${f.detail}`),
    ];

    if (report.swot) {
      sections.push(
        '',
        `## 四、SWOT 策略環境分析與 TOWS 交叉策略`,
        `### 內部優勢 (Strengths)`,
        ...report.swot.strengths.map((s) => `- ${s}`),
        `### 內部劣勢 (Weaknesses)`,
        ...report.swot.weaknesses.map((w) => `- ${w}`),
        `### 外部機會 (Opportunities)`,
        ...report.swot.opportunities.map((o) => `- ${o}`),
        `### 外部威脅 (Threats)`,
        ...report.swot.threats.map((t) => `- ${t}`),
        `### TOWS 交叉行動策略`,
        ...report.swot.towsStrategies.map((st) => `- **${st.type}**：${st.strategy}`)
      );
    }

    if (report.pest) {
      sections.push(
        '',
        `## 五、PEST 總體環境四構面分析`,
        `### P｜政治與高教政策 (Political)`,
        ...report.pest.political.map((p) => `- **${p.factor}**（${p.impact}）：${p.detail}`),
        `### E｜經濟與產業結構 (Economic)`,
        ...report.pest.economic.map((p) => `- **${p.factor}**（${p.impact}）：${p.detail}`),
        `### S｜社會與少子化人口趨勢 (Social)`,
        ...report.pest.social.map((p) => `- **${p.factor}**（${p.impact}）：${p.detail}`),
        `### T｜科技與 AI 數位轉型 (Technological)`,
        ...report.pest.technological.map((p) => `- **${p.factor}**（${p.impact}）：${p.detail}`)
      );
    }

    sections.push(
      '',
      `## 六、短中長期行動方案與責任單位`,
      ...report.actionPlan.map((a) => `- **${a.horizon}**｜${a.owner}：${a.action}（目標 KPI：${a.kpi}）`)
    );

    const blob = new Blob(['\uFEFF' + sections.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `育達科大IR_AI決策報告_${report.generatedAt.slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!canRunAi) {
    return (
      <div className="ir-card p-8 text-center space-y-3">
        <Lock className="w-10 h-10 text-amber-600 mx-auto" />
        <h3 className="text-base font-extrabold text-slate-900">
          RBAC 權限控管：此帳號未獲授權執行 AI 深度診斷引擎
        </h3>
        <p className="text-xs text-slate-600 max-w-xl mx-auto">
          AI 自動化校務分析涉及跨維度異常偵測、SWOT／PEST 策略診斷與系所風險評級，僅開放予獲總管理者授予「AI 診斷」權限之帳號使用。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Control Prompt Card */}
      <div className="ir-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              育達科大 IR AI 自動化統計推理、SWOT 與 PEST 環境分析引擎
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              基於實測匯入之真實資料自動運算 Pearson 相關係數、趨勢斜率、Z-Score 異常偵測，並可同步產出 SWOT／TOWS 與 PEST 總體環境策略報告（RLS 範圍：{rlsScope}）
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            地端零個資外洩推理模式 (Zero-Leakage)
          </span>
        </div>

        {/* Toggleable SWOT & PEST Environmental Analysis Options */}
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-xs font-extrabold text-slate-700">同步環境策略模組：</span>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-teal-200 text-xs font-bold text-slate-800 cursor-pointer hover:bg-teal-50/60 transition-colors">
            <input
              type="checkbox"
              checked={includeSwot}
              onChange={(e) => setIncludeSwot(e.target.checked)}
              className="w-4 h-4 accent-[#0F766E]"
            />
            <Compass className="w-3.5 h-3.5 text-[#0F766E]" />
            同步執行 SWOT 內部／外部策略矩陣（含 TOWS 交叉策略）
          </label>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-xs font-bold text-slate-800 cursor-pointer hover:bg-indigo-50/60 transition-colors">
            <input
              type="checkbox"
              checked={includePest}
              onChange={(e) => setIncludePest(e.target.checked)}
              className="w-4 h-4 accent-indigo-700"
            />
            <Globe2 className="w-3.5 h-3.5 text-indigo-700" />
            同步執行 PEST 總體環境分析（政治／經濟／社會／科技）
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_TOPICS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => runAnalysis(preset)}
              className={`px-3 py-1.5 text-xs rounded-full border font-semibold transition-all cursor-pointer ${
                topic === preset
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="輸入想讓 AI 自動診斷的校務研究問題..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => runAnalysis()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#0B1F3A] to-[#0F766E] text-white text-sm font-bold hover:opacity-95 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Play className="w-4 h-4" />
            {loading ? 'AI 統計與環境分析運算中...' : '啟動 AI 自動化分析'}
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}
      </div>

      {/* Rendered Executive AI Report */}
      {report && (
        <div className="space-y-4">
          <div className="ir-card p-5 border-l-4 border-l-[#0F766E]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <div className="text-[11px] font-bold text-[#0F766E] uppercase tracking-wider">
                  AI Executive Diagnostic Report｜{report.generatedAt}
                </div>
                <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">{report.topic}</h4>
              </div>
              <button
                type="button"
                onClick={downloadMarkdown}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold hover:bg-[#115E59] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                匯出完整 Markdown 決策報告（含 SWOT/PEST）
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200">
              {report.executiveSummary}
            </p>
            <div className="mt-3 text-[11.5px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {report.privacyGuarantee}
            </div>
          </div>

          {/* 4 Statistical Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="ir-card p-4">
              <div className="text-xs text-slate-500">註冊率 vs 休退學率 (Pearson r)</div>
              <div className="text-2xl font-extrabold text-rose-700 mt-1">
                {report.statisticalHighlights.pearsonRegVsDropout}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">招生媒合度與留任連動檢定</div>
            </div>
            <div className="ir-card p-4">
              <div className="text-xs text-slate-500">Z-Score 最高異常預警系所</div>
              <div className="text-lg font-extrabold text-amber-700 mt-1 truncate">
                {report.statisticalHighlights.topAnomalyDept}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Z = +{report.statisticalHighlights.topAnomalyZScore}（優先關注介入）
              </div>
            </div>
            <div className="ir-card p-4">
              <div className="text-xs text-slate-500">境外生佔比結構指標</div>
              <div className="text-2xl font-extrabold text-[#0F766E] mt-1">
                {report.statisticalHighlights.intlSharePct}%
              </div>
              <div className="text-[11px] text-slate-500 mt-1">少子化關鍵生源支撐柱</div>
            </div>
            <div className="ir-card p-4">
              <div className="text-xs text-slate-500">預警紅區系所家數</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {report.statisticalHighlights.highRiskDeptCount} <span className="text-sm font-semibold">個系所</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">休退學率 ≥10% 或註冊率 &lt;74%</div>
            </div>
          </div>

          {/* SWOT & TOWS Matrix Card */}
          {report.swot && (
            <div className="ir-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#0F766E]" />
                  SWOT 校務策略環境矩陣與 TOWS 交叉行動方案（實測數據驅動）
                </h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                  S・W 內部盤點 × O・T 外部機會與威脅
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="rounded-xl p-4 bg-emerald-50/70 border border-emerald-200">
                  <div className="text-xs font-extrabold text-emerald-900 mb-2">
                    S｜內部優勢 (Strengths)
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {report.swot.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl p-4 bg-rose-50/70 border border-rose-200">
                  <div className="text-xs font-extrabold text-rose-900 mb-2">
                    W｜內部劣勢 (Weaknesses)
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {report.swot.weaknesses.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl p-4 bg-sky-50/70 border border-sky-200">
                  <div className="text-xs font-extrabold text-sky-900 mb-2">
                    O｜外部機會 (Opportunities)
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {report.swot.opportunities.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl p-4 bg-amber-50/70 border border-amber-200">
                  <div className="text-xs font-extrabold text-amber-900 mb-2">
                    T｜外部威脅 (Threats)
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {report.swot.threats.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-extrabold text-slate-800 mb-2">
                  🧭 TOWS 交叉策略組合建議
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
                  {report.swot.towsStrategies.map((st, i) => (
                    <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1">
                      <span className="inline-block text-[11px] font-extrabold px-2 py-0.5 rounded bg-[#0B1F3A] text-amber-300">
                        {st.type}
                      </span>
                      <p className="text-xs text-slate-700 leading-relaxed">{st.strategy}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PEST Macro-Environment Card */}
          {report.pest && (
            <div className="ir-card p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-indigo-700" />
                  PEST 總體環境四構面掃描（政治政策／經濟產業／社會人口／科技轉型）
                </h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                  技職高教總體環境評估
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {(
                  [
                    ['P｜政治與高教政策', report.pest.political, 'border-t-indigo-600'],
                    ['E｜經濟與產業結構', report.pest.economic, 'border-t-emerald-600'],
                    ['S｜社會與人口趨勢', report.pest.social, 'border-t-amber-600'],
                    ['T｜科技與 AI 轉型', report.pest.technological, 'border-t-cyan-600'],
                  ] as const
                ).map(([title, factors, borderCls]) => (
                  <div key={title} className={`rounded-xl border border-slate-200 border-t-4 ${borderCls} bg-slate-50/70 p-3.5 space-y-2.5`}>
                    <div className="text-xs font-extrabold text-slate-900">{title}</div>
                    {factors.map((f, idx) => (
                      <div key={idx} className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11.5px] font-bold text-slate-900">{f.factor}</span>
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                              f.impact === '正向'
                                ? 'bg-emerald-100 text-emerald-800'
                                : f.impact === '挑戰'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {f.impact}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{f.detail}</p>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Findings & Action Plan */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 ir-card p-5 space-y-3">
              <h4 className="text-[15px] font-bold text-slate-900">🔍 AI 自動化關鍵診斷發現</h4>
              {report.keyFindings.map((f, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-lg border ${
                    f.severity === 'high'
                      ? 'bg-rose-50/70 border-rose-200'
                      : f.severity === 'positive'
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-amber-50/70 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      {f.severity === 'high' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      ) : f.severity === 'positive' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      {f.title}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800">
                      {f.metric}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{f.detail}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-6 ir-card p-5 space-y-3">
              <h4 className="text-[15px] font-bold text-slate-900">📌 校務治理短中長期行動方案與 KPI</h4>
              <div className="space-y-3">
                {report.actionPlan.map((a, i) => (
                  <div key={i} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0B1F3A] text-white">
                        {a.horizon}
                      </span>
                      <span className="text-xs font-bold text-[#0F766E]">主責單位：{a.owner}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{a.action}</p>
                    <div className="mt-2 pt-2 border-t border-slate-200 text-[11.5px] font-bold text-slate-900">
                      🎯 預期成效 KPI：{a.kpi}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
