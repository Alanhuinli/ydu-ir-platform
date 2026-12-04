'use client';

import React, { useState } from 'react';
import { AiAnalysisReport } from '@/lib/types';
import { Sparkles, ShieldCheck, Lock, Download, Play, CheckCircle2, AlertTriangle, TrendingUp } from 'lucide-react';

interface AiAnalystModuleProps {
  canRunAi: boolean;
  rlsScope: string;
}

const PRESET_TOPICS = [
  '114學年度全校休退學風險深度診斷與留任介入方案',
  '境外學位生（1,197人）結構依賴度與新南向招生策略評估',
  '三大學院註冊率、證照成效與畢業就業力全景診斷',
  '高風險異常系所 Z-Score 偵測與輔導資源優先配置建議',
];

export const AiAnalystModule: React.FC<AiAnalystModuleProps> = ({ canRunAi, rlsScope }) => {
  const [topic, setTopic] = useState(PRESET_TOPICS[0]);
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
        body: JSON.stringify({ topic: t }),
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
    const md = [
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
      '',
      `## 四、短中長期行動方案與責任單位`,
      ...report.actionPlan.map((a) => `- **${a.horizon}**｜${a.owner}：${a.action}（目標 KPI：${a.kpi}）`),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + md], { type: 'text/markdown;charset=utf-8;' });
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
          RBAC 權限控管：唯讀帳號 (bi_reader) 無法執行 AI 深度診斷引擎
        </h3>
        <p className="text-xs text-slate-600 max-w-xl mx-auto">
          AI 自動化校務分析涉及跨維度異常偵測與系所風險評級，僅開放予系統管理員、IR 分析師與各學院院長／系主任使用。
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
              育達科大 IR AI 自動化統計推理與決策簡報生成器
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              自動運算 Pearson 相關係數、線性趨勢斜率與系所 Z-Score 異常偵測，即時產出可執行之校務決策報告（目前 RLS 範圍：{rlsScope}）
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            地端零個資外洩推理模式 (Zero-Leakage)
          </span>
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
            {loading ? 'AI 統計推理運算中...' : '啟動 AI 自動化分析'}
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
                匯出 Markdown 決策報告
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
              <div className="text-[11px] text-slate-500 mt-1">顯著負相關（招生媒合度影響留任）</div>
            </div>
            <div className="ir-card p-4">
              <div className="text-xs text-slate-500">Z-Score 最高異常預警系所</div>
              <div className="text-lg font-extrabold text-amber-700 mt-1 truncate">
                {report.statisticalHighlights.topAnomalyDept}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Z = +{report.statisticalHighlights.topAnomalyZScore}（需優先介入）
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
