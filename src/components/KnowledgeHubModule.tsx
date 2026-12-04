'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts';
import * as XLSX from 'xlsx';
import { parseUniversalFile } from '@/lib/universalParser';
import {
  AiActionFormRow,
  AiChartType,
  AiChecklistFormRow,
  AiFormMode,
  AiSynthesisResult,
  KnowledgeCategory,
  KnowledgeDocument,
  SearchSourceKind,
  UnifiedSearchHit,
} from '@/lib/types';
import { EChartBox } from './EChartBox';
import {
  Search,
  BookOpen,
  Sparkles,
  BarChart3,
  Table2,
  FileText,
  Plus,
  Upload,
  Pin,
  Trash2,
  Edit3,
  CheckSquare,
  Square,
  Download,
  Copy,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  X,
  ShieldCheck,
  Tag,
  Filter,
  Image as ImageIcon,
  CheckCircle2,
  FolderKanban,
} from 'lucide-react';

interface KnowledgeHubModuleProps {
  initialQuery?: string;
  initialMode?: 'search_ai' | 'manage_kb';
  initialDocs: KnowledgeDocument[];
  rlsScope: string;
  userCollegeScope: string | null;
  canManageKnowledge: boolean;
  canExport: boolean;
  previewUserId: string | null;
  onKnowledgeMutated: () => Promise<void>;
}

const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  '校務規章與辦法',
  '校務評鑑與高教深耕',
  '會議紀錄與決議',
  'IR 專題研究與摘要',
  'SOP 作業與表單規範',
  'ESG 永續與 USR',
  '其他校務知識',
];

const QUICK_SEARCH_CHIPS = [
  '休退學預警',
  '註冊率',
  '境外生',
  'PDPA 個資',
  '教育部校務基本資料庫',
  '就業證照',
  'ESG 永續',
  '生師比',
];

const SOURCE_TABS: { id: SearchSourceKind | 'ALL'; label: string }[] = [
  { id: 'ALL', label: '全部來源' },
  { id: 'KNOWLEDGE_DOC', label: '校務知識庫' },
  { id: 'INGESTED_DATASET', label: '已匯入資料集' },
  { id: 'DEPT_METRIC', label: '系所核心指標' },
  { id: 'RETENTION_ORIGIN_WARNING', label: '休退／生源／預警' },
  { id: 'MOE_BLUEPRINT', label: '教育部表冊規範' },
];

const CHART_TYPE_OPTIONS: { id: AiChartType; label: string }[] = [
  { id: 'bar', label: '長條比較圖' },
  { id: 'line', label: '折線趨勢圖' },
  { id: 'pie', label: '圓餅／環狀圖' },
  { id: 'radar', label: '多維雷達圖' },
  { id: 'scatter', label: '散佈象限圖' },
  { id: 'hbar', label: '橫向排行圖' },
];

const CHART_COLORS = ['#0F766E', '#0B1F3A', '#D97706', '#2563EB', '#E11D48', '#7C3AED'];

function sourceBadgeStyle(kind: SearchSourceKind): string {
  switch (kind) {
    case 'KNOWLEDGE_DOC':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'INGESTED_DATASET':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'DEPT_METRIC':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'RETENTION_ORIGIN_WARNING':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'MOE_BLUEPRINT':
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

function highlightMatches(text: string, query: string): React.ReactNode {
  const tokens = query
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 1)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (tokens.length === 0 || !text) return text;
  const regex = new RegExp(`(${tokens.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <mark key={idx} className="bg-amber-200/80 text-slate-950 rounded px-0.5 font-semibold">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export const KnowledgeHubModule: React.FC<KnowledgeHubModuleProps> = ({
  initialQuery = '',
  initialMode = 'search_ai',
  initialDocs,
  rlsScope,
  userCollegeScope,
  canManageKnowledge,
  canExport,
  previewUserId,
  onKnowledgeMutated,
}) => {
  // Top view mode: Search & AI Studio vs Knowledge Base Management
  const [hubMode, setHubMode] = useState<'search_ai' | 'manage_kb'>(initialMode);

  // Search state
  const [query, setQuery] = useState(initialQuery);
  const [sourceFilter, setSourceFilter] = useState<SearchSourceKind | 'ALL'>('ALL');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [unitFilter, setUnitFilter] = useState<string>('ALL');
  const [tagFilter, setTagFilter] = useState<string>('');
  const [searching, setSearching] = useState(false);
  const [hits, setHits] = useState<UnifiedSearchHit[]>([]);
  const [expandedKeywords, setExpandedKeywords] = useState<string[]>([]);
  const [facets, setFacets] = useState<{
    bySource: Record<string, number>;
    units: string[];
    years: number[];
    topTags: string[];
  }>({ bySource: {}, units: [], years: [], topTags: [] });
  const [expandedHitIds, setExpandedHitIds] = useState<Record<string, boolean>>({});

  // Selection & AI Synthesis state
  const [selectedHitIds, setSelectedHitIds] = useState<Set<string>>(new Set());
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiToast, setAiToast] = useState('');
  const [synthesis, setSynthesis] = useState<AiSynthesisResult | null>(null);
  const [aiOutputTab, setAiOutputTab] = useState<'summary' | 'chart' | 'form'>('summary');

  // Interactive Chart customization state
  const [activeChartType, setActiveChartType] = useState<AiChartType>('bar');
  const [chartLabelField, setChartLabelField] = useState<string>('項目名稱');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);
  const aiStudioRef = useRef<HTMLDivElement | null>(null);

  // Interactive Form customization state
  const [activeFormMode, setActiveFormMode] = useState<AiFormMode>('comparison_matrix');
  const [formSearchText, setFormSearchText] = useState('');
  const [sortCol, setSortCol] = useState<string>('');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [editableActionRows, setEditableActionRows] = useState<AiActionFormRow[]>([]);
  const [editableChecklistRows, setEditableChecklistRows] = useState<AiChecklistFormRow[]>([]);

  // Knowledge Base Management state
  const [kbDocs, setKbDocs] = useState<KnowledgeDocument[]>(initialDocs);
  const [kbFilterCat, setKbFilterCat] = useState<string>('ALL');
  const [kbSearch, setKbSearch] = useState('');
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<KnowledgeCategory>('IR 專題研究與摘要');
  const [formUnit, setFormUnit] = useState('校務研究暨永續發展處');
  const [formCollegeScope, setFormCollegeScope] = useState<string>(userCollegeScope || '');
  const [formYear, setFormYear] = useState<string>('114');
  const [formTags, setFormTags] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formPinned, setFormPinned] = useState(false);
  const [formStructuredRows, setFormStructuredRows] = useState<
    Record<string, string | number>[] | undefined
  >(undefined);
  const [kbMsg, setKbMsg] = useState('');
  const [kbErr, setKbErr] = useState('');
  const [savingKb, setSavingKb] = useState(false);

  useEffect(() => {
    setKbDocs(initialDocs);
  }, [initialDocs]);

  useEffect(() => {
    setHubMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const executeSearch = useCallback(async () => {
    setSearching(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (sourceFilter !== 'ALL') params.set('source', sourceFilter);
      if (yearFilter !== 'ALL') params.set('year', yearFilter);
      if (unitFilter !== 'ALL') params.set('unit', unitFilter);
      if (tagFilter) params.set('tag', tagFilter);
      if (previewUserId) params.set('previewUserId', previewUserId);

      const res = await fetch(`/api/knowledge/search?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setHits(json.hits || []);
        setExpandedKeywords(json.expandedKeywords || []);
        if (json.facets) setFacets(json.facets);
      }
    } finally {
      setSearching(false);
    }
  }, [query, sourceFilter, yearFilter, unitFilter, tagFilter, previewUserId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      executeSearch();
    }, 180);
    return () => clearTimeout(timer);
  }, [executeSearch]);

  const toggleHitSelection = (id: string) => {
    setSelectedHitIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = hits.slice(0, 40).map((h) => h.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedHitIds.has(id));
    setSelectedHitIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const runAiSynthesis = async (
    preferredTab?: 'summary' | 'chart' | 'form',
    overrideHitIds?: string[]
  ) => {
    const ids = overrideHitIds || Array.from(selectedHitIds);
    const effectiveIds = ids.length > 0 ? ids : hits.slice(0, 6).map((h) => h.id);
    if (effectiveIds.length === 0) {
      setAiError('目前無可整理的檢索結果，請調整檢索條件或先新增知識／匯入資料。');
      return;
    }
    if (ids.length === 0) {
      setSelectedHitIds(new Set(effectiveIds));
    }

    setAiLoading(true);
    setAiError('');
    setAiToast('');
    if (preferredTab) setAiOutputTab(preferredTab);

    try {
      const res = await fetch('/api/knowledge/ai-synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hitIds: effectiveIds,
          queryContext: query,
          customPrompt,
          previewUserId,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error || 'AI 整理失敗');
        return;
      }
      const syn: AiSynthesisResult = json.synthesis;
      setSynthesis(syn);
      setActiveChartType(syn.chartData.recommendedChartType);
      setChartLabelField(syn.chartData.labelField);
      setSelectedMetrics(
        syn.chartData.defaultSelectedMetrics.length > 0
          ? syn.chartData.defaultSelectedMetrics
          : syn.chartData.numericFields.slice(0, 2)
      );
      setEditableActionRows(syn.forms.actionTrackingRows);
      setEditableChecklistRows(syn.forms.checklistRows);
      setTimeout(() => {
        aiStudioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
    } catch {
      setAiError('網路連線異常，無法呼叫 AI 檢索整理引擎');
    } finally {
      setAiLoading(false);
    }
  };

  // Dynamic ECharts Option Builder for all 6 chart types
  const echartsOption = useMemo(() => {
    if (!synthesis) return {};
    const rows = synthesis.chartData.rows;
    const metrics =
      selectedMetrics.length > 0 ? selectedMetrics : synthesis.chartData.numericFields.slice(0, 1);
    const labels = rows.map((r, i) => String(r[chartLabelField] || `項目${i + 1}`).slice(0, 18));

    if (metrics.length === 0 || rows.length === 0) {
      return {
        title: { text: '所選資料無數值欄位可供繪圖', left: 'center', top: 'center' },
      };
    }

    if (activeChartType === 'pie') {
      const targetMetric = metrics[0];
      const pieData = rows
        .map((r, i) => ({
          name: labels[i],
          value: Number(r[targetMetric]) || 0,
        }))
        .filter((d) => d.value > 0);

      return {
        color: CHART_COLORS,
        tooltip: { trigger: 'item', formatter: '{b}：{c} ({d}%)' },
        legend: { bottom: 0, type: 'scroll', textStyle: { fontSize: 11 } },
        series: [
          {
            name: targetMetric,
            type: 'pie',
            radius: ['38%', '68%'],
            center: ['50%', '45%'],
            itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
            label: { formatter: '{b}\n{d}%', fontSize: 11 },
            data: pieData.length > 0 ? pieData : [{ name: '無大於0數值', value: 1 }],
          },
        ],
      };
    }

    if (activeChartType === 'radar') {
      const radarMetrics =
        metrics.length >= 3
          ? metrics.slice(0, 6)
          : synthesis.chartData.numericFields.slice(0, 5).length >= 3
          ? synthesis.chartData.numericFields.slice(0, 5)
          : metrics;

      const indicators = radarMetrics.map((m) => {
        const maxVal = Math.max(...rows.map((r) => Number(r[m]) || 0), 10);
        return { name: m, max: Math.ceil(maxVal * 1.15) };
      });
      const radarSeriesRows = rows.slice(0, 6);

      return {
        color: CHART_COLORS,
        tooltip: { trigger: 'item' },
        legend: { bottom: 0, type: 'scroll', textStyle: { fontSize: 11 } },
        radar: {
          indicator: indicators,
          radius: '62%',
          center: ['50%', '46%'],
          axisName: { color: '#334155', fontWeight: 700, fontSize: 11 },
        },
        series: [
          {
            type: 'radar',
            data: radarSeriesRows.map((r, idx) => ({
              name: labels[idx],
              value: radarMetrics.map((m) => Number(r[m]) || 0),
              areaStyle: { opacity: 0.14 },
            })),
          },
        ],
      };
    }

    if (activeChartType === 'scatter') {
      const xMetric = metrics[0];
      const yMetric = metrics[1] || synthesis.chartData.numericFields[1] || metrics[0];
      const scatterPts = rows.map((r, idx) => ({
        name: labels[idx],
        value: [Number(r[xMetric]) || 0, Number(r[yMetric]) || 0],
      }));

      return {
        color: ['#0F766E'],
        tooltip: {
          trigger: 'item',
          formatter: (p: any) =>
            `<b>${p.data.name}</b><br/>${xMetric}：${p.data.value[0]}<br/>${yMetric}：${p.data.value[1]}`,
        },
        grid: { left: 56, right: 32, top: 30, bottom: 48 },
        xAxis: {
          type: 'value',
          name: xMetric,
          nameLocation: 'middle',
          nameGap: 28,
          splitLine: { lineStyle: { type: 'dashed' } },
        },
        yAxis: {
          type: 'value',
          name: yMetric,
          splitLine: { lineStyle: { type: 'dashed' } },
        },
        series: [
          {
            type: 'scatter',
            symbolSize: 16,
            label: {
              show: rows.length <= 15,
              position: 'top',
              formatter: (p: any) => p.data.name,
              fontSize: 10.5,
              color: '#1e293b',
            },
            data: scatterPts,
          },
        ],
      };
    }

    if (activeChartType === 'hbar') {
      const targetMetric = metrics[0];
      const paired = rows
        .map((r, i) => ({ label: labels[i], val: Number(r[targetMetric]) || 0 }))
        .sort((a, b) => a.val - b.val);

      return {
        color: ['#0F766E'],
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 135, right: 36, top: 20, bottom: 32 },
        xAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' } } },
        yAxis: {
          type: 'category',
          data: paired.map((p) => p.label),
          axisLabel: { fontSize: 11, color: '#1e293b' },
        },
        series: [
          {
            name: targetMetric,
            type: 'bar',
            barMaxWidth: 22,
            itemStyle: { borderRadius: [0, 6, 6, 0] },
            label: { show: true, position: 'right', fontSize: 11 },
            data: paired.map((p) => p.val),
          },
        ],
      };
    }

    // Default: 'bar' or 'line'
    return {
      color: CHART_COLORS,
      tooltip: { trigger: 'axis' },
      legend: { top: 0, type: 'scroll', textStyle: { fontSize: 11.5 } },
      grid: { left: 52, right: 24, top: 38, bottom: labels.length > 6 ? 68 : 42 },
      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: {
          rotate: labels.length > 6 ? 25 : 0,
          fontSize: 11,
          color: '#334155',
        },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { type: 'dashed' } },
      },
      series: metrics.map((m) => ({
        name: m,
        type: activeChartType === 'line' ? 'line' : 'bar',
        smooth: activeChartType === 'line',
        barMaxWidth: 28,
        itemStyle: activeChartType === 'bar' ? { borderRadius: [5, 5, 0, 0] } : undefined,
        data: rows.map((r) => Number(r[m]) || 0),
      })),
    };
  }, [synthesis, activeChartType, chartLabelField, selectedMetrics]);

  const toggleMetricColumn = (col: string) => {
    setSelectedMetrics((prev) => {
      if (prev.includes(col)) {
        return prev.length > 1 ? prev.filter((c) => c !== col) : prev;
      }
      return [...prev, col];
    });
  };

  const downloadChartPng = () => {
    const chart = chartInstanceRef.current;
    if (!chart || !synthesis) return;
    const dataUrl = chart.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#ffffff',
    });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `育達科大IR_AI圖表_${activeChartType}_${synthesis.generatedAt.slice(0, 10)}.png`;
    a.click();
  };

  // Filtered & sorted comparison matrix rows
  const displayComparisonRows = useMemo(() => {
    if (!synthesis) return [];
    let list = [...synthesis.forms.comparisonRows];
    if (formSearchText.trim()) {
      const qLower = formSearchText.trim().toLowerCase();
      list = list.filter((r) =>
        Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(qLower))
      );
    }
    if (sortCol) {
      list.sort((a, b) => {
        const va = a[sortCol];
        const vb = b[sortCol];
        if (typeof va === 'number' && typeof vb === 'number') {
          return sortAsc ? va - vb : vb - va;
        }
        return sortAsc
          ? String(va ?? '').localeCompare(String(vb ?? ''))
          : String(vb ?? '').localeCompare(String(va ?? ''));
      });
    }
    return list;
  }, [synthesis, formSearchText, sortCol, sortAsc]);

  const getActiveFormExportData = (): Record<string, string | number>[] => {
    if (!synthesis) return [];
    if (activeFormMode === 'action_tracking') {
      return editableActionRows.map((r, i) => ({
        項次: i + 1,
        管考議題與項目: r.itemTitle,
        資料來源依據: r.sourceRef,
        現況指標與摘要: r.currentMetricOrStatus,
        主責單位: r.ownerUnit,
        AI建議改善對策: r.recommendedAction,
        預定完成期限: r.dueDate,
        管考狀態: r.status,
      }));
    }
    if (activeFormMode === 'audit_checklist') {
      return editableChecklistRows.map((r, i) => ({
        項次: i + 1,
        檢核項目: r.checkItem,
        佐證資料來源: r.evidenceSource,
        關鍵指標或規範: r.keyIndicator,
        符合度評定: r.compliance,
        檢核備註: r.note,
      }));
    }
    return displayComparisonRows.map((r) => {
      const out: Record<string, string | number> = {};
      synthesis.forms.comparisonColumns.forEach((col) => {
        out[col] = r[col] ?? '';
      });
      return out;
    });
  };

  const exportFormAsExcel = () => {
    const data = getActiveFormExportData();
    if (data.length === 0) return;
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'AI整理表單');
    XLSX.writeFile(wb, `育達科大IR_AI表單_${activeFormMode}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportFormAsCsv = () => {
    const data = getActiveFormExportData();
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvLines = [
      headers.join(','),
      ...data.map((row) =>
        headers
          .map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `育達科大IR_AI表單_${activeFormMode}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildSummaryMarkdown = (): string => {
    if (!synthesis) return '';
    return [
      `# ${synthesis.summary.headline}`,
      `- **產出時間**：${synthesis.generatedAt}`,
      `- **納入檢索筆數**：${synthesis.hitCount} 筆`,
      `- **隱私保證**：${synthesis.privacyNote}`,
      '',
      `## 一、高管綜合摘要`,
      synthesis.summary.executiveParagraph,
      '',
      `## 二、量化統計指標彙整`,
      ...synthesis.summary.quantitativeHighlights.map(
        (q) => `- **${q.label}**：${q.value}（${q.detail}）`
      ),
      '',
      `## 三、跨來源關鍵重點摘錄`,
      ...synthesis.summary.keyTakeaways.map((k, i) => `${i + 1}. ${k}`),
      '',
      `## 四、建議後續行動`,
      ...synthesis.summary.recommendedNextSteps.map((s) => `- ${s}`),
    ].join('\n');
  };

  const downloadSummaryMd = () => {
    const md = buildSummaryMarkdown();
    if (!md) return;
    const blob = new Blob(['\uFEFF' + md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `育達科大IR_AI檢索摘要_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveSynthesisToKnowledgeBase = async (mode: 'summary' | 'form') => {
    if (!synthesis) return;
    setAiToast('');
    setAiError('');
    const formData = mode === 'form' ? getActiveFormExportData() : synthesis.chartData.rows;
    const contentText =
      mode === 'summary'
        ? buildSummaryMarkdown()
        : `【AI 智慧整理表單存檔｜模式：${
            activeFormMode === 'action_tracking'
              ? '校務行政管考追蹤表'
              : activeFormMode === 'audit_checklist'
              ? '評鑑與法規遵循檢核表'
              : '跨來源綜合對照總表'
          }】\n\n${synthesis.summary.executiveParagraph}`;

    const res = await fetch('/api/knowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title:
          mode === 'summary'
            ? `[AI摘要] ${synthesis.summary.headline}`
            : `[AI表單] ${synthesis.summary.headline}`,
        category: mode === 'summary' ? 'IR 專題研究與摘要' : 'SOP 作業與表單規範',
        unitName: userCollegeScope || '校務研究暨永續發展處',
        collegeScope: userCollegeScope,
        academicYear: 114,
        tags: ['AI智慧整理', query.trim() || '跨源綜合研析', mode === 'summary' ? '高管摘要' : '管考表單'],
        content: contentText,
        structuredRows: formData.slice(0, 200),
        sourceType: 'AI_SYNTHESIS',
        pinned: false,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setAiToast(`✅ 已成功將「${json.doc.title}」回存至校務知識庫，日後可隨時檢索調閱！`);
      await onKnowledgeMutated();
      await executeSearch();
    } else {
      setAiError(json.error || '存入知識庫失敗');
    }
  };

  // --- Knowledge Base Management Handlers ---
  const resetKbForm = () => {
    setEditingDocId(null);
    setFormTitle('');
    setFormCategory('IR 專題研究與摘要');
    setFormUnit(userCollegeScope || '校務研究暨永續發展處');
    setFormCollegeScope(userCollegeScope || '');
    setFormYear('114');
    setFormTags('');
    setFormContent('');
    setFormPinned(false);
    setFormStructuredRows(undefined);
  };

  const handleFileImportForKnowledge = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setKbErr('');
    setKbMsg('');
    const lower = file.name.toLowerCase();
    const baseTitle = file.name.replace(/\.[^.]+$/, '');

    try {
      if (lower.endsWith('.md') || lower.endsWith('.txt')) {
        const buf = await file.arrayBuffer();
        let text = new TextDecoder('utf-8', { fatal: false }).decode(buf);
        if (text.includes('\uFFFD')) {
          try {
            text = new TextDecoder('big5').decode(buf);
          } catch {
            // fallback utf-8
          }
        }
        setFormTitle(baseTitle);
        setFormContent(text.trim());
        setFormStructuredRows(undefined);
        setKbMsg(`✅ 已載入文字文件「${file.name}」，確認標題與分類後點擊儲存即可入庫（自動執行 PDPA 個資掃描）。`);
      } else {
        const sheets = await parseUniversalFile(file);
        const first = sheets[0];
        if (!first || first.rows.length === 0) {
          setKbErr('檔案內容為空或無法識別欄位，請確認檔案格式');
          return;
        }
        setFormTitle(baseTitle);
        setFormStructuredRows(first.rows.slice(0, 300));
        const previewSummary = `【檔案匯入結構化知識表】\n- 原始檔名：${file.name}（工作表：${first.sheetName}）\n- 偵測格式：${first.detectedFormat}\n- 總資料列數：${first.rows.length} 列\n- 欄位清單：${first.headers.join('、')}\n\n（本條目已附帶結構化資料列，於站內檢索勾選後可直接由 AI 產出長條圖、折線圖、圓餅圖、雷達圖與各式表單！）`;
        setFormContent(previewSummary);
        setFormTags(first.headers.slice(0, 5).join(', '));
        setKbMsg(
          `✅ 已解析結構化檔案「${file.name}」（共 ${first.rows.length} 列、${first.headers.length} 個欄位），儲存後即可供站內檢索與 AI 繪圖！`
        );
      }
    } catch {
      setKbErr('讀取匯入檔案失敗，請確認檔案為有效之 Markdown、TXT、CSV、Excel 或 JSON 格式');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveKnowledgeDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setKbErr('');
    setKbMsg('');
    setSavingKb(true);
    try {
      const payload = {
        id: editingDocId || undefined,
        title: formTitle,
        category: formCategory,
        unitName: formUnit,
        collegeScope: userCollegeScope || formCollegeScope || null,
        academicYear: formYear ? Number(formYear) : null,
        tags: formTags,
        content: formContent,
        structuredRows: formStructuredRows,
        sourceType: formStructuredRows ? 'FILE_IMPORT' : 'MANUAL',
        pinned: formPinned,
      };
      const res = await fetch('/api/knowledge', {
        method: editingDocId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setKbErr(json.error || '儲存失敗');
        return;
      }
      setKbDocs(json.knowledgeDocs || []);
      setKbMsg(
        editingDocId
          ? `✅ 已更新知識文件「${json.doc.title}」！`
          : `✅ 已新增知識文件「${json.doc.title}」${
              json.doc.piiMaskedCount > 0
                ? `（PDPA 自動攔截遮蔽 ${json.doc.piiMaskedCount} 處敏感個資）`
                : ''
            }！`
      );
      resetKbForm();
      await onKnowledgeMutated();
      await executeSearch();
    } finally {
      setSavingKb(false);
    }
  };

  const handleTogglePin = async (doc: KnowledgeDocument) => {
    const res = await fetch('/api/knowledge', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: doc.id, pinned: !doc.pinned }),
    });
    if (res.ok) {
      const json = await res.json();
      setKbDocs(json.knowledgeDocs || []);
      await onKnowledgeMutated();
      await executeSearch();
    }
  };

  const handleDeleteDoc = async (doc: KnowledgeDocument) => {
    const res = await fetch(`/api/knowledge?id=${encodeURIComponent(doc.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const json = await res.json();
      setKbDocs(json.knowledgeDocs || []);
      if (editingDocId === doc.id) resetKbForm();
      await onKnowledgeMutated();
      await executeSearch();
    }
  };

  const startEditDoc = (doc: KnowledgeDocument) => {
    setEditingDocId(doc.id);
    setFormTitle(doc.title);
    setFormCategory(doc.category);
    setFormUnit(doc.unitName);
    setFormCollegeScope(doc.collegeScope || '');
    setFormYear(doc.academicYear ? String(doc.academicYear) : '');
    setFormTags(doc.tags.join(', '));
    setFormContent(doc.content);
    setFormPinned(doc.pinned);
    setFormStructuredRows(doc.structuredRows);
    setHubMode('manage_kb');
  };

  const filteredKbDocs = useMemo(() => {
    return kbDocs.filter((d) => {
      if (kbFilterCat !== 'ALL' && d.category !== kbFilterCat) return false;
      if (kbSearch.trim()) {
        const q = kbSearch.trim().toLowerCase();
        const text = `${d.title} ${d.content} ${d.unitName} ${d.tags.join(' ')}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [kbDocs, kbFilterCat, kbSearch]);

  const checklistPassCount = editableChecklistRows.filter((r) => r.compliance === '符合').length;

  return (
    <div className="space-y-4">
      {/* Top Sub-Navigation Banner */}
      <div className="ir-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 border-l-4 border-l-[#0F766E]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-[#0F766E]" />
              全站智慧檢索、校務知識管理與 AI 圖表／表單／摘要工作台
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              RLS 檢索範圍：{rlsScope}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            同時檢索「校務知識庫文件、已匯入去識別化資料集、系所指標、休退生源與教育部 11 大處室表冊規範」，勾選任意檢索項目即可用 AI 整理成摘要、6 種互動圖表與 3 種管考表單。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHubMode('search_ai')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              hubMode === 'search_ai'
                ? 'bg-[#0B1F3A] text-amber-300 shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            站內檢索 ＆ AI 整理工作台
          </button>
          <button
            type="button"
            onClick={() => setHubMode('manage_kb')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              hubMode === 'manage_kb'
                ? 'bg-[#0F766E] text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            知識庫管理中心（{kbDocs.length} 篇）
          </button>
        </div>
      </div>

      {/* ===================== MODE 1: UNIFIED SEARCH + AI STUDIO ===================== */}
      {hubMode === 'search_ai' && (
        <div className="space-y-4">
          {/* Search & Multi-Facet Filter Box */}
          <div className="ir-card p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="輸入關鍵字跨源檢索（如：休退學預警、餐旅經營系、註冊率、PDPA、新南向、生師比...）"
                  className="w-full pl-10 pr-9 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 focus:border-[#0F766E]"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="清除關鍵字"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => executeSearch()}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-bold cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
                {searching ? '檢索中...' : '立即檢索'}
              </button>
            </div>

            {/* Quick Suggestion Chips & Synonym Hint */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500">熱門知識檢索：</span>
                {QUICK_SEARCH_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      query === chip
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              {expandedKeywords.length > 0 && (
                <div className="text-[11px] text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                  ✨ AI 同義詞自動擴展：{expandedKeywords.join('、')}
                </div>
              )}
            </div>

            {/* Source Category Tabs + Year/Unit/Tag Slicers */}
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {SOURCE_TABS.map((st) => {
                  const active = sourceFilter === st.id;
                  const count = facets.bySource[st.id] ?? 0;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSourceFilter(st.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {st.label}
                      <span
                        className={`text-[10.5px] px-1.5 py-0.2 rounded-full ${
                          active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-[#0F766E]" />
                <select
                  aria-label="學年度篩選"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                >
                  <option value="ALL">全部學年度</option>
                  {facets.years.map((y) => (
                    <option key={y} value={String(y)}>
                      {y} 學年度
                    </option>
                  ))}
                </select>
                <select
                  aria-label="單位與學院篩選"
                  value={unitFilter}
                  onChange={(e) => setUnitFilter(e.target.value)}
                  className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white max-w-[200px]"
                >
                  <option value="ALL">全部處室／學院</option>
                  {facets.units.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                {tagFilter && (
                  <button
                    type="button"
                    onClick={() => setTagFilter('')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer"
                  >
                    <Tag className="w-3 h-3" />
                    #{tagFilter} <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Search Results + AI Action Trigger Bar */}
          <div className="ir-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleSelectAllVisible}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-[#0F766E]" />
                  {hits.length > 0 && hits.slice(0, 40).every((h) => selectedHitIds.has(h.id))
                    ? '取消全選'
                    : '全選檢索結果'}
                </button>
                <span className="text-xs font-bold text-slate-700">
                  共檢索到 <b className="text-[#0F766E]">{hits.length}</b> 筆知識與數據
                  {selectedHitIds.size > 0 && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 font-extrabold">
                      已勾選 {selectedHitIds.size} 筆待 AI 整理
                    </span>
                  )}
                </span>
                {selectedHitIds.size > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedHitIds(new Set())}
                    className="text-xs text-slate-500 hover:text-rose-600 underline cursor-pointer"
                  >
                    清空勾選
                  </button>
                )}
              </div>

              {/* Direct Quick Launch AI Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => runAiSynthesis('summary')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#0B1F3A] to-[#0F766E] text-white text-xs font-bold hover:opacity-95 disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-300" />
                  AI 整理成摘要
                </button>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => runAiSynthesis('chart')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-amber-200" />
                  AI 整理成圖表
                </button>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => runAiSynthesis('form')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  <Table2 className="w-3.5 h-3.5 text-amber-200" />
                  AI 整理成表單
                </button>
              </div>
            </div>

            {/* Optional Custom Instruction Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 hidden sm:block ml-1" />
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="（選填）輸入給 AI 的整理指令，例如：「用雷達圖比較各系證照與就業率」、「整理成校務評鑑管考追蹤表」..."
                className="flex-1 bg-white px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiSynthesis()}
                className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0"
              >
                {aiLoading
                  ? 'AI 整理運算中...'
                  : selectedHitIds.size > 0
                  ? `啟動 AI 整理（已選 ${selectedHitIds.size} 筆）`
                  : '啟動 AI 整理（自動取前 6 筆）'}
              </button>
            </div>

            {aiError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
                {aiError}
              </div>
            )}
            {aiToast && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                {aiToast}
              </div>
            )}

            {/* Search Hits List */}
            <div className="max-h-[460px] overflow-y-auto space-y-2.5 pr-1">
              {hits.length === 0 ? (
                <div className="py-10 text-center space-y-2 text-slate-500">
                  <Search className="w-8 h-8 mx-auto text-slate-300" />
                  <div className="text-sm font-bold text-slate-700">找不到符合條件的站內知識或資料</div>
                  <div className="text-xs">
                    請嘗試更換關鍵字、切換「全部來源」，或前往「知識庫管理中心」新增／匯入文件。
                  </div>
                </div>
              ) : (
                hits.slice(0, 60).map((hit) => {
                  const isChecked = selectedHitIds.has(hit.id);
                  const isExpanded = Boolean(expandedHitIds[hit.id]);
                  return (
                    <div
                      key={hit.id}
                      className={`rounded-xl border p-3.5 transition-all ${
                        isChecked
                          ? 'bg-teal-50/50 border-[#0F766E] ring-1 ring-[#0F766E]/30'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          aria-label={`勾選 ${hit.title}`}
                          onClick={() => toggleHitSelection(hit.id)}
                          className="mt-0.5 text-[#0F766E] cursor-pointer shrink-0"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 fill-[#0F766E]/10" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-[10.5px] font-extrabold px-2 py-0.5 rounded-full border ${sourceBadgeStyle(
                                  hit.sourceKind
                                )}`}
                              >
                                {hit.sourceLabel}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                {hit.unitOrCollege}
                              </span>
                              {hit.academicYear && (
                                <span className="text-[11px] font-bold text-[#0B1F3A] bg-amber-100/80 px-2 py-0.5 rounded">
                                  {hit.academicYear}學年
                                </span>
                              )}
                              {hit.pinned && (
                                <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                                  <Pin className="w-3 h-3" /> 置頂
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {hit.knowledgeDocId && canManageKnowledge && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const found = kbDocs.find((d) => d.id === hit.knowledgeDocId);
                                    if (found) startEditDoc(found);
                                  }}
                                  className="text-[11px] font-bold text-slate-500 hover:text-[#0F766E] inline-flex items-center gap-0.5 cursor-pointer"
                                >
                                  <Edit3 className="w-3 h-3" /> 編輯知識
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedHitIds((prev) => ({ ...prev, [hit.id]: !prev[hit.id] }))
                                }
                                className="text-[11px] font-bold text-[#0F766E] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                              >
                                {isExpanded ? (
                                  <>
                                    收合詳情 <ChevronUp className="w-3.5 h-3.5" />
                                  </>
                                ) : (
                                  <>
                                    展開詳情 <ChevronDown className="w-3.5 h-3.5" />
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          <div
                            onClick={() => toggleHitSelection(hit.id)}
                            className="text-sm font-extrabold text-slate-900 cursor-pointer hover:text-[#0F766E]"
                          >
                            {highlightMatches(hit.title, query)}
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">
                            {highlightMatches(hit.snippet, query)}
                          </p>

                          {/* Tags */}
                          {hit.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {hit.tags.slice(0, 7).map((t) => (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => setTagFilter(t)}
                                  className="text-[10.5px] px-2 py-0.5 rounded bg-slate-100 hover:bg-teal-100 text-slate-600 hover:text-teal-900 transition-colors cursor-pointer"
                                >
                                  #{t}
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Expanded Full Content & Attached Table Preview */}
                          {isExpanded && (
                            <div className="mt-2 pt-2.5 border-t border-slate-200 space-y-2.5">
                              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                                {hit.fullText}
                              </pre>
                              {hit.structuredRows && hit.structuredRows.length > 0 && (
                                <div className="overflow-x-auto rounded-lg border border-slate-200">
                                  <table className="w-full text-[11px] text-left border-collapse">
                                    <thead className="bg-slate-100 text-slate-700">
                                      <tr>
                                        {Object.keys(hit.structuredRows[0])
                                          .slice(0, 8)
                                          .map((col) => (
                                            <th key={col} className="py-1.5 px-2 font-bold border-b border-slate-200">
                                              {col}
                                            </th>
                                          ))}
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                      {hit.structuredRows.slice(0, 5).map((r, rIdx) => (
                                        <tr key={rIdx}>
                                          {Object.keys(hit.structuredRows![0])
                                            .slice(0, 8)
                                            .map((col) => (
                                              <td key={col} className="py-1.5 px-2 text-slate-700">
                                                {String(r[col] ?? '')}
                                              </td>
                                            ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => runAiSynthesis('chart', [hit.id])}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#0F766E] text-white text-xs font-bold hover:bg-[#115E59] cursor-pointer"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  單獨將此筆資料送交 AI 繪圖／製表／摘要
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* ===================== AI SYNTHESIS STUDIO OUTPUT ===================== */}
          {synthesis && (
            <div ref={aiStudioRef} className="ir-card p-5 space-y-4 border-2 border-[#0F766E]/40 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <div className="text-[11px] font-extrabold text-[#0F766E] uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    AI 檢索資料智慧整理工作台｜已彙整 {synthesis.hitCount} 筆來源｜{synthesis.generatedAt}
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                    {synthesis.summary.headline}
                  </h3>
                </div>

                {/* Output Switcher: Summary / Charts / Forms */}
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ['summary', '📝 AI 智慧摘要', <FileText key="s" className="w-3.5 h-3.5" />],
                      ['chart', '📊 AI 互動圖表 (6種)', <BarChart3 key="c" className="w-3.5 h-3.5" />],
                      ['form', '📋 AI 結構化與管考表單 (3種)', <Table2 key="f" className="w-3.5 h-3.5" />],
                    ] as const
                  ).map(([tabKey, label]) => (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setAiOutputTab(tabKey)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                        aiOutputTab === tabKey
                          ? 'bg-[#0B1F3A] text-amber-300 shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* --- SUBTAB 1: AI EXECUTIVE SUMMARY --- */}
              {aiOutputTab === 'summary' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      {synthesis.privacyNote}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(buildSummaryMarkdown());
                          setAiToast('✅ 已將 Markdown 摘要複製到剪貼簿！');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> 複製摘要
                      </button>
                      {canExport && (
                        <button
                          type="button"
                          onClick={downloadSummaryMd}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" /> 匯出 Markdown (.md)
                        </button>
                      )}
                      {canManageKnowledge && (
                        <button
                          type="button"
                          onClick={() => saveSynthesisToKnowledgeBase('summary')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" /> 存入校務知識庫
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed">
                    {synthesis.summary.executiveParagraph}
                  </div>

                  {/* Quantitative Highlights Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {synthesis.summary.quantitativeHighlights.map((qh, i) => (
                      <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
                        <div className="text-[11px] font-bold text-slate-500">{qh.label}</div>
                        <div className="text-base font-extrabold text-[#0B1F3A]">{qh.value}</div>
                        <div className="text-[11px] text-slate-600">{qh.detail}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-7 p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
                      <h4 className="text-xs font-extrabold text-slate-900">
                        📌 跨來源檢索重點摘錄（Key Takeaways）
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-700 list-decimal pl-4 leading-relaxed">
                        {synthesis.summary.keyTakeaways.map((kt, idx) => (
                          <li key={idx}>{kt}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="lg:col-span-5 p-4 rounded-xl border border-teal-200 bg-teal-50/40 space-y-2.5">
                      <h4 className="text-xs font-extrabold text-teal-950">
                        🧭 AI 建議後續行動與應用指引
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                        {synthesis.summary.recommendedNextSteps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* --- SUBTAB 2: AI INTERACTIVE CHARTS --- */}
              {aiOutputTab === 'chart' && (
                <div className="space-y-4">
                  {/* Chart Type Selector + Axis Customizer */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-extrabold text-slate-700 mr-1">圖表類型：</span>
                        {CHART_TYPE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setActiveChartType(opt.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              activeChartType === opt.id
                                ? 'bg-[#0F766E] text-white shadow-sm'
                                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {canExport && (
                        <button
                          type="button"
                          onClick={downloadChartPng}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5 text-amber-300" />
                          下載高解析 PNG 圖表
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        分類維度 (X軸／標籤)：
                        <select
                          value={chartLabelField}
                          onChange={(e) => setChartLabelField(e.target.value)}
                          className="border border-slate-300 rounded-lg px-2.5 py-1 bg-white text-xs font-semibold"
                        >
                          {synthesis.chartData.availableLabelFields.map((lf) => (
                            <option key={lf} value={lf}>
                              {lf}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-700">數值指標 (Y軸／系列)：</span>
                        {synthesis.chartData.numericFields.map((nf) => {
                          const checked = selectedMetrics.includes(nf);
                          return (
                            <button
                              key={nf}
                              type="button"
                              onClick={() => toggleMetricColumn(nf)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                                checked
                                  ? 'bg-teal-700 text-white border-teal-700'
                                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {checked ? '✓ ' : '+ '}
                              {nf}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-xs text-slate-500 mb-2">{synthesis.chartData.chartSubtitle}</div>
                    <EChartBox
                      option={echartsOption}
                      height={380}
                      chartInstanceRef={chartInstanceRef}
                    />
                  </div>
                </div>
              )}

              {/* --- SUBTAB 3: AI STRUCTURED & ACTIONABLE FORMS --- */}
              {aiOutputTab === 'form' && (
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          ['comparison_matrix', '📊 跨來源綜合對照總表'],
                          ['action_tracking', '📝 校務管考與行動追蹤表單（可線上編輯）'],
                          ['audit_checklist', '✅ 評鑑佐證與合規檢核表單（可勾選填報）'],
                        ] as const
                      ).map(([mId, mLabel]) => (
                        <button
                          key={mId}
                          type="button"
                          onClick={() => setActiveFormMode(mId)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                            activeFormMode === mId
                              ? 'bg-indigo-700 text-white shadow-sm'
                              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {mLabel}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {canExport && (
                        <>
                          <button
                            type="button"
                            onClick={exportFormAsExcel}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> 匯出 Excel (.xlsx)
                          </button>
                          <button
                            type="button"
                            onClick={exportFormAsCsv}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1F3A] hover:opacity-90 text-white text-xs font-bold cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> 匯出 CSV
                          </button>
                        </>
                      )}
                      {canManageKnowledge && (
                        <button
                          type="button"
                          onClick={() => saveSynthesisToKnowledgeBase('form')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" /> 將表單存入知識庫
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Form Mode 1: Comparison Matrix */}
                  {activeFormMode === 'comparison_matrix' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={formSearchText}
                          onChange={(e) => setFormSearchText(e.target.value)}
                          placeholder="在對照總表內快速篩選列..."
                          className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg w-64"
                        />
                        <span className="text-xs text-slate-500">
                          點擊欄位標題可排序｜共 {displayComparisonRows.length} 列
                        </span>
                      </div>
                      <div className="overflow-x-auto max-h-[420px] overflow-y-auto rounded-xl border border-slate-200">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="sticky top-0 bg-slate-100 text-slate-800">
                            <tr>
                              {synthesis.forms.comparisonColumns.map((col) => (
                                <th
                                  key={col}
                                  onClick={() => {
                                    if (sortCol === col) setSortAsc(!sortAsc);
                                    else {
                                      setSortCol(col);
                                      setSortAsc(false);
                                    }
                                  }}
                                  className="py-2.5 px-3 font-extrabold border-b border-slate-200 cursor-pointer hover:bg-slate-200 whitespace-nowrap"
                                >
                                  {col} {sortCol === col ? (sortAsc ? '▲' : '▼') : ''}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {displayComparisonRows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                {synthesis.forms.comparisonColumns.map((col) => (
                                  <td key={col} className="py-2 px-3 text-slate-700 whitespace-nowrap">
                                    {String(row[col] ?? '-')}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Form Mode 2: Interactive Action & KPI Tracking Form */}
                  {activeFormMode === 'action_tracking' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-600 font-semibold">
                          💡 可直接於下方欄位修改主責單位、改善對策、期限與管考狀態，完成後可匯出 Excel 或回存知識庫：
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditableActionRows((prev) => [
                              ...prev,
                              {
                                id: `act-custom-${Date.now()}`,
                                itemTitle: '新增校務管考追蹤事項',
                                sourceRef: '人工新增',
                                currentMetricOrStatus: '-',
                                ownerUnit: userCollegeScope || '校務研究暨永續發展處',
                                recommendedAction: '請填寫具體執行方案',
                                dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
                                status: '待處理',
                              },
                            ])
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> 新增管考列
                        </button>
                      </div>
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="bg-slate-100 text-slate-800">
                            <tr>
                              <th className="py-2.5 px-2.5 font-extrabold">議題／檢索項目</th>
                              <th className="py-2.5 px-2.5 font-extrabold">現況數據／依據</th>
                              <th className="py-2.5 px-2.5 font-extrabold">主責單位</th>
                              <th className="py-2.5 px-2.5 font-extrabold">AI 建議改善對策（可編輯）</th>
                              <th className="py-2.5 px-2.5 font-extrabold">預定完成日</th>
                              <th className="py-2.5 px-2.5 font-extrabold">管考狀態</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {editableActionRows.map((row, idx) => (
                              <tr key={row.id} className="hover:bg-slate-50">
                                <td className="py-2 px-2.5 font-bold text-slate-900 max-w-[200px]">
                                  <input
                                    type="text"
                                    value={row.itemTitle}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setEditableActionRows((prev) =>
                                        prev.map((r, i) => (i === idx ? { ...r, itemTitle: val } : r))
                                      );
                                    }}
                                    className="w-full bg-transparent border-b border-transparent focus:border-[#0F766E] focus:outline-none font-bold"
                                  />
                                  <div className="text-[10.5px] text-slate-400 font-normal">{row.sourceRef}</div>
                                </td>
                                <td className="py-2 px-2.5 text-slate-600 max-w-[180px] truncate">
                                  {row.currentMetricOrStatus}
                                </td>
                                <td className="py-2 px-2.5">
                                  <input
                                    type="text"
                                    value={row.ownerUnit}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setEditableActionRows((prev) =>
                                        prev.map((r, i) => (i === idx ? { ...r, ownerUnit: val } : r))
                                      );
                                    }}
                                    className="w-28 px-2 py-1 border border-slate-200 rounded bg-slate-50 text-xs"
                                  />
                                </td>
                                <td className="py-2 px-2.5 min-w-[240px]">
                                  <input
                                    type="text"
                                    value={row.recommendedAction}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setEditableActionRows((prev) =>
                                        prev.map((r, i) => (i === idx ? { ...r, recommendedAction: val } : r))
                                      );
                                    }}
                                    className="w-full px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                                  />
                                </td>
                                <td className="py-2 px-2.5">
                                  <input
                                    type="date"
                                    value={row.dueDate}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setEditableActionRows((prev) =>
                                        prev.map((r, i) => (i === idx ? { ...r, dueDate: val } : r))
                                      );
                                    }}
                                    className="px-2 py-1 border border-slate-200 rounded text-xs"
                                  />
                                </td>
                                <td className="py-2 px-2.5">
                                  <select
                                    value={row.status}
                                    onChange={(e) => {
                                      const val = e.target.value as AiActionFormRow['status'];
                                      setEditableActionRows((prev) =>
                                        prev.map((r, i) => (i === idx ? { ...r, status: val } : r))
                                      );
                                    }}
                                    className={`px-2 py-1 rounded font-bold text-xs border ${
                                      row.status === '已完成'
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                        : row.status === '進行中'
                                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                                        : 'bg-slate-50 text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    <option value="待處理">待處理</option>
                                    <option value="進行中">進行中</option>
                                    <option value="已完成">已完成</option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Form Mode 3: Audit & Compliance Checklist Form */}
                  {activeFormMode === 'audit_checklist' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50/60 border border-emerald-200 px-3.5 py-2 rounded-lg text-xs">
                        <span className="font-bold text-emerald-950">
                          檢核符合進度：{checklistPassCount} / {editableChecklistRows.length} 項符合（
                          {editableChecklistRows.length
                            ? Math.round((checklistPassCount / editableChecklistRows.length) * 100)
                            : 0}
                          %）
                        </span>
                        <span className="text-emerald-800">支援直接切換評定結果並填寫佐證備註</span>
                      </div>
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="bg-slate-100 text-slate-800">
                            <tr>
                              <th className="py-2.5 px-3 font-extrabold">檢核項目</th>
                              <th className="py-2.5 px-3 font-extrabold">佐證資料來源</th>
                              <th className="py-2.5 px-3 font-extrabold">關鍵指標／規範</th>
                              <th className="py-2.5 px-3 font-extrabold">符合度評定</th>
                              <th className="py-2.5 px-3 font-extrabold">檢核備註（可填寫）</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {editableChecklistRows.map((row, idx) => (
                              <tr key={row.id} className="hover:bg-slate-50">
                                <td className="py-2 px-3 font-bold text-slate-900">{row.checkItem}</td>
                                <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                                  {row.evidenceSource}
                                </td>
                                <td className="py-2 px-3 text-slate-700">{row.keyIndicator}</td>
                                <td className="py-2 px-3">
                                  <select
                                    value={row.compliance}
                                    onChange={(e) => {
                                      const val = e.target.value as AiChecklistFormRow['compliance'];
                                      setEditableChecklistRows((prev) =>
                                        prev.map((r, i) => (i === idx ? { ...r, compliance: val } : r))
                                      );
                                    }}
                                    className={`px-2 py-1 rounded font-bold text-xs border ${
                                      row.compliance === '符合'
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                        : row.compliance === '待補強'
                                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                                        : 'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}
                                  >
                                    <option value="符合">✅ 符合</option>
                                    <option value="待補強">⚠️ 待補強</option>
                                    <option value="觀察中">🔍 觀察中</option>
                                  </select>
                                </td>
                                <td className="py-2 px-3 min-w-[220px]">
                                  <input
                                    type="text"
                                    value={row.note}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setEditableChecklistRows((prev) =>
                                        prev.map((r, i) => (i === idx ? { ...r, note: val } : r))
                                      );
                                    }}
                                    className="w-full px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===================== MODE 2: KNOWLEDGE BASE MANAGEMENT ===================== */}
      {hubMode === 'manage_kb' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Create / Edit / Multi-Format File Import */}
          <div className="lg:col-span-5 ir-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#0F766E]" />
                {editingDocId ? '編輯校務知識文件' : '新增或匯入校務知識文件'}
              </h3>
              {editingDocId && (
                <button
                  type="button"
                  onClick={resetKbForm}
                  className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  取消編輯
                </button>
              )}
            </div>

            {!canManageKnowledge ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
                <div className="font-extrabold">目前帳號為唯讀檢視權限（BI_READER）</div>
                <p>
                  您可自由瀏覽右側所有公開知識條目，並於「站內檢索 ＆ AI 整理工作台」進行全文檢索、AI 圖表與摘要生成；若需新增或維護知識庫文件，請洽系統總管理者開通權限。
                </p>
              </div>
            ) : (
              <form onSubmit={handleSaveKnowledgeDoc} className="space-y-3">
                {/* Multi-format File Import Box */}
                <label className="flex flex-col items-center justify-center p-3.5 border-2 border-dashed border-teal-300 rounded-xl bg-teal-50/40 hover:bg-teal-50 cursor-pointer transition-colors text-center">
                  <Upload className="w-5 h-5 text-[#0F766E] mb-1" />
                  <span className="text-xs font-extrabold text-teal-950">
                    一鍵從檔案匯入知識或結構化表格（支援 .md / .txt / .xlsx / .csv / .json）
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    自動處理 UTF-8／Big5 轉碼與 PDPA 個資遮蔽，匯入表格可直接用於 AI 繪圖
                  </span>
                  <input
                    type="file"
                    accept=".md,.txt,.csv,.tsv,.xlsx,.xls,.ods,.json"
                    onChange={handleFileImportForKnowledge}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">知識標題 *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="例如：114學年度第1學期校務研究委員會議決議摘要"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F766E]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">知識分類</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as KnowledgeCategory)}
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                    >
                      {KNOWLEDGE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">主責／發布單位</label>
                    <input
                      type="text"
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">關聯學年度（選填）</label>
                    <input
                      type="number"
                      min={100}
                      max={140}
                      value={formYear}
                      onChange={(e) => setFormYear(e.target.value)}
                      placeholder="如 114（留空為跨學年）"
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">RLS 可見範圍</label>
                    <select
                      value={userCollegeScope || formCollegeScope}
                      disabled={Boolean(userCollegeScope)}
                      onChange={(e) => setFormCollegeScope(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white disabled:bg-slate-100"
                    >
                      <option value="">全校授權人員可見</option>
                      <option value="科技創新學院">僅限 科技創新學院</option>
                      <option value="休閒創意學院">僅限 休閒創意學院</option>
                      <option value="人文管理學院">僅限 人文管理學院</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    檢索標籤 Tags（以逗號分隔）
                  </label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="例如：校務評鑑, 高教深耕, 留任輔導, SOP"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    知識內文（支援 Markdown 與條列格式）*
                  </label>
                  <textarea
                    required
                    rows={7}
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    placeholder="請輸入規章條文、會議決議、研究發現或 SOP 步驟（系統將自動掃描並遮蔽身分證／手機／信箱等個資）..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg leading-relaxed focus:outline-none focus:border-[#0F766E]"
                  />
                </div>

                {formStructuredRows && formStructuredRows.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900 flex items-center justify-between">
                    <span>📊 已附帶 {formStructuredRows.length} 列結構化數據（支援 AI 直接繪製圖表與表單）</span>
                    <button
                      type="button"
                      onClick={() => setFormStructuredRows(undefined)}
                      className="text-rose-600 font-bold hover:underline cursor-pointer"
                    >
                      移除附表
                    </button>
                  </div>
                )}

                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formPinned}
                    onChange={(e) => setFormPinned(e.target.checked)}
                    className="w-4 h-4 accent-[#0F766E]"
                  />
                  置頂顯示於站內檢索與知識庫首頁
                </label>

                {kbErr && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                    {kbErr}
                  </div>
                )}
                {kbMsg && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">
                    {kbMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingKb}
                  className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-extrabold cursor-pointer disabled:opacity-50"
                >
                  {savingKb ? '儲存與 PDPA 掃描中...' : editingDocId ? '儲存知識變更' : '儲存並發布至校務知識庫'}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Knowledge Repository Directory */}
          <div className="lg:col-span-7 ir-card p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#0F766E]" />
                已建檔校務知識資產清冊（{filteredKbDocs.length} 篇）
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={kbFilterCat}
                  onChange={(e) => setKbFilterCat(e.target.value)}
                  className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-semibold"
                >
                  <option value="ALL">全部分類</option>
                  {KNOWLEDGE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={kbSearch}
                  onChange={(e) => setKbSearch(e.target.value)}
                  placeholder="篩選知識標題或內文..."
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg w-44"
                />
              </div>
            </div>

            <div className="max-h-[620px] overflow-y-auto space-y-3 pr-1">
              {filteredKbDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {doc.pinned && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10.5px] font-extrabold">
                          <Pin className="w-3 h-3" /> 置頂
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10.5px] font-bold">
                        {doc.category}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10.5px] font-semibold">
                        {doc.unitName}
                      </span>
                      {doc.collegeScope && (
                        <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[10.5px] font-bold">
                          RLS：{doc.collegeScope}
                        </span>
                      )}
                      {doc.structuredRows && doc.structuredRows.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 text-[10.5px] font-bold">
                          含結構化表格 ({doc.structuredRows.length} 列)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setHubMode('search_ai');
                          setSelectedHitIds(new Set([`hit-kb-${doc.id}`]));
                          runAiSynthesis('summary', [`hit-kb-${doc.id}`]);
                        }}
                        className="text-[11px] font-bold text-[#0F766E] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" /> AI 整理
                      </button>
                      {canManageKnowledge && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleTogglePin(doc)}
                            className="text-[11px] font-semibold text-slate-500 hover:text-amber-700 cursor-pointer"
                          >
                            {doc.pinned ? '取消置頂' : '置頂'}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditDoc(doc)}
                            className="text-[11px] font-semibold text-slate-600 hover:text-[#0F766E] inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" /> 編輯
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(doc)}
                            className="text-[11px] font-semibold text-rose-600 hover:text-rose-800 inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> 刪除
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <h4 className="text-sm font-extrabold text-slate-900">{doc.title}</h4>
                  <p className="text-xs text-slate-600 whitespace-pre-line line-clamp-4 leading-relaxed">
                    {doc.content}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                    <div className="flex flex-wrap gap-1.5">
                      {doc.tags.map((t) => (
                        <span key={t} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          #{t}
                        </span>
                      ))}
                    </div>
                    <span>
                      建立：{doc.createdBy}｜更新：{doc.updatedAt.slice(0, 16)}
                    </span>
                  </div>
                </div>
              ))}
              {filteredKbDocs.length === 0 && (
                <div className="py-12 text-center text-xs text-slate-500">
                  目前沒有符合篩選條件的知識文件。
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
