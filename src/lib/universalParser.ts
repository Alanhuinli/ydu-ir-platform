import * as XLSX from 'xlsx';
import { DatasetCategory } from './types';

export interface ParsedSheetData {
  sheetName: string;
  headers: string[];
  rows: Record<string, string | number>[];
  detectedFormat: string;
  encodingNote?: string;
}

export interface SchemaFieldDef {
  canonical: string;
  label: string;
  required?: boolean;
  aliases: RegExp[];
}

export const CANONICAL_SCHEMAS: Record<
  Exclude<DatasetCategory, '其他校務資料集'>,
  SchemaFieldDef[]
> = {
  各系所校務核心統計: [
    { canonical: '學院', label: '所屬學院', aliases: [/學院|院別|college/i] },
    { canonical: '系所', label: '系所名稱', required: true, aliases: [/系所|學系|系科|科系|組別|department|dept/i] },
    { canonical: '在學人數', label: '在學人數', required: true, aliases: [/在學|學生總數|學生人數|總人數|人數合計|enrolled/i] },
    { canonical: '境外生', label: '境外學位生', aliases: [/境外|外籍|新南向|僑生|陸生|international/i] },
    { canonical: '新生註冊率', label: '新生註冊率(%)', aliases: [/註冊率|新生註冊|registration/i] },
    { canonical: '就學穩定率', label: '就學穩定率(%)', aliases: [/穩定率|留任率|就學穩定|stability/i] },
    { canonical: '休學人數', label: '休學人數', aliases: [/休學人數|休學小計|休學/i] },
    { canonical: '退學人數', label: '退學人數', aliases: [/退學人數|退學小計|退學/i] },
    { canonical: '休退學率', label: '休退學率(%)', aliases: [/休退學率|休退率|dropout.?rate/i] },
    { canonical: '證照取得率', label: '證照取得率(%)', aliases: [/證照|考照|license/i] },
    { canonical: '實習留任率', label: '實習留任率(%)', aliases: [/實習|internship/i] },
    { canonical: '就業升學率', label: '就業升學率(%)', aliases: [/就業|升學|流向|employment/i] },
    { canonical: '生師比', label: '生師比', aliases: [/生師比|師生比|ratio/i] },
    { canonical: '滿意度', label: '滿意度(1-5)', aliases: [/滿意度|滿意|satisfaction/i] },
  ],
  休退學原因結構: [
    { canonical: '休退學原因', label: '休退學原因', required: true, aliases: [/原因|類別|事由|reason/i] },
    { canonical: '休學人數', label: '休學人數', required: true, aliases: [/休學/i] },
    { canonical: '退學人數', label: '退學人數', required: true, aliases: [/退學/i] },
  ],
  境內外生源分布: [
    { canonical: '生源地區', label: '生源地區／國別', required: true, aliases: [/地區|縣市|國別|國家|來源|region/i] },
    { canonical: '人數', label: '學生人數', required: true, aliases: [/人數|學生數|總數|count/i] },
    { canonical: '類別', label: '本國／境外類別', aliases: [/類別|身分|本國|境外|type/i] },
  ],
  學生早期預警明細: [
    { canonical: '學號', label: '學號(自動雜湊)', aliases: [/學號|student.?id|sid/i] },
    { canonical: '學生姓名', label: '姓名(自動遮罩)', aliases: [/姓名|學生名|name/i] },
    { canonical: '身分證字號', label: '身分證(自動剝離)', aliases: [/身分證|身份證|national.?id|twid/i] },
    { canonical: '聯絡手機', label: '手機(自動遮蔽)', aliases: [/手機|電話|聯絡|phone|mobile/i] },
    { canonical: '學院', label: '學院', aliases: [/學院|college/i] },
    { canonical: '系所', label: '系所', required: true, aliases: [/系所|學系|系科|department/i] },
    { canonical: '年級', label: '年級', aliases: [/年級|學制|grade/i] },
    { canonical: '缺曠率', label: '缺曠率(%)', aliases: [/缺曠|缺課|曠課|absence/i] },
    { canonical: '期中預警科數', label: '期中預警科數', aliases: [/預警科|不及格|預警數|midterm/i] },
    { canonical: '主要風險因子', label: '主要風險因子', aliases: [/風險因子|預警原因|狀態|原因|factor/i] },
    { canonical: '建議輔導作為', label: '建議輔導作為', aliases: [/建議|輔導|措施|action/i] },
  ],
};

function normalizeFullWidth(s: string): string {
  return s.replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0)).trim();
}

/**
 * Splits a single CSV line properly handling quoted values with embedded commas.
 */
function splitDelimitedLine(line: string, delimiter: string): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((v) => normalizeFullWidth(v.replace(/^"|"$/g, '')));
  }
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(normalizeFullWidth(cur));
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(normalizeFullWidth(cur));
  return result;
}

/**
 * Finds the true header row inside messy 2D arrays (e.g., MOE Excel files with 1-2 title banner rows).
 */
function matrixToSheetData(
  matrix: unknown[][],
  sheetName: string,
  detectedFormat: string,
  encodingNote?: string
): ParsedSheetData {
  const nonEmptyRows = matrix
    .map((r) => r.map((cell) => normalizeFullWidth(String(cell ?? ''))))
    .filter((r) => r.some((cell) => cell !== ''));

  if (nonEmptyRows.length === 0) {
    return { sheetName, headers: [], rows: [], detectedFormat, encodingNote };
  }

  // Pick the first row with >= 2 populated cells as header (skips single-cell MOE report titles)
  let headerIdx = 0;
  for (let i = 0; i < Math.min(6, nonEmptyRows.length); i++) {
    const populated = nonEmptyRows[i].filter(Boolean).length;
    if (populated >= 2) {
      headerIdx = i;
      break;
    }
  }

  const rawHeaders = nonEmptyRows[headerIdx];
  const headers = rawHeaders.map((h, idx) => h || `欄位_${idx + 1}`);
  const rows: Record<string, string | number>[] = [];

  for (let r = headerIdx + 1; r < nonEmptyRows.length; r++) {
    const line = nonEmptyRows[r];
    if (line.filter(Boolean).length === 0) continue;
    // Skip total/footer summary lines like "總計" / "合計" so department sums aren't double-counted
    const firstCell = line[0] || '';
    if (/^(總計|合計|小計|全校合計|total)$/i.test(firstCell)) continue;
    const obj: Record<string, string | number> = {};
    headers.forEach((h, i) => {
      obj[h] = line[i] ?? '';
    });
    rows.push(obj);
  }

  return { sheetName, headers, rows, detectedFormat, encodingNote };
}

/**
 * Parses pasted text in JSON, Markdown table, Excel/Word TSV, or CSV format.
 */
export function parsePastedTableText(rawText: string): ParsedSheetData {
  const text = rawText.replace(/^\uFEFF/, '').trim();
  if (!text) {
    return { sheetName: '貼上資料', headers: [], rows: [], detectedFormat: '空白' };
  }

  // 1. JSON array or { data/rows/records: [...] }
  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.data)
        ? parsed.data
        : Array.isArray(parsed?.rows)
        ? parsed.rows
        : Array.isArray(parsed?.records)
        ? parsed.records
        : null;
      if (arr && arr.length > 0 && typeof arr[0] === 'object') {
        const headerSet = new Set<string>();
        arr.forEach((item: Record<string, unknown>) =>
          Object.keys(item || {}).forEach((k) => headerSet.add(k))
        );
        const headers = Array.from(headerSet);
        const rows = arr.map((item: Record<string, unknown>) => {
          const obj: Record<string, string | number> = {};
          headers.forEach((h) => {
            const v = item?.[h];
            obj[h] = typeof v === 'number' ? v : normalizeFullWidth(String(v ?? ''));
          });
          return obj;
        });
        return { sheetName: 'JSON 資料', headers, rows, detectedFormat: 'JSON 結構化資料' };
      }
    } catch {
      // fall through to tabular parser
    }
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 2. Markdown pipe table (| col1 | col2 |)
  if (lines.length >= 2 && lines[0].includes('|') && /^\|?[\s:-]+\|/.test(lines[1])) {
    const cleanPipeRow = (l: string) =>
      l
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => normalizeFullWidth(c));
    const matrix = [cleanPipeRow(lines[0]), ...lines.slice(2).map(cleanPipeRow)];
    return matrixToSheetData(matrix, 'Markdown 表格', 'Markdown / 文件表格');
  }

  // 3. Tab-delimited (Excel / Word / Google Sheets copy-paste) vs CSV
  const firstLine = lines[0];
  const isTab = firstLine.includes('\t');
  const delimiter = isTab ? '\t' : ',';
  const matrix = lines.map((l) => splitDelimitedLine(l, delimiter));
  return matrixToSheetData(
    matrix,
    isTab ? 'Excel/TSV 貼上' : 'CSV 資料',
    isTab ? 'Excel / TSV 表格（Tab 分隔）' : 'CSV 逗號分隔檔'
  );
}

/**
 * Parses uploaded files of multiple formats: Excel (.xlsx/.xls/.ods), JSON (.json), TSV (.tsv), CSV (.csv/.txt)
 * including automatic Big5 fallback for legacy Taiwanese school system exports!
 */
export async function parseUniversalFile(file: File): Promise<ParsedSheetData[]> {
  const lower = file.name.toLowerCase();
  const buffer = await file.arrayBuffer();

  // Excel / OpenDocument workbooks (.xlsx, .xls, .ods)
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls') || lower.endsWith('.ods')) {
    const wb = XLSX.read(buffer, { type: 'array' });
    const results: ParsedSheetData[] = [];
    for (const sheetName of wb.SheetNames) {
      const ws = wb.Sheets[sheetName];
      const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }) as unknown[][];
      const parsed = matrixToSheetData(matrix, sheetName, `Microsoft Excel (${lower.split('.').pop()?.toUpperCase()})`);
      if (parsed.headers.length > 0 && parsed.rows.length > 0) {
        results.push(parsed);
      }
    }
    return results.length > 0
      ? results
      : [{ sheetName: wb.SheetNames[0] || 'Sheet1', headers: [], rows: [], detectedFormat: 'Excel' }];
  }

  // Text-based formats (.json, .csv, .tsv, .txt, .md) with UTF-8 -> Big5 auto-detection
  let decoded = new TextDecoder('utf-8', { fatal: false }).decode(buffer);
  let encodingNote = 'UTF-8';
  if (decoded.includes('\uFFFD')) {
    try {
      decoded = new TextDecoder('big5').decode(buffer);
      encodingNote = 'Big5（台灣舊版校務系統自動轉碼）';
    } catch {
      // keep utf-8 if big5 decoder unavailable
    }
  }

  const parsed = parsePastedTableText(decoded);
  return [{ ...parsed, sheetName: file.name, encodingNote }];
}

export interface AiSchemaAnalysis {
  suggestedCategory: DatasetCategory;
  matchScore: number;
  columnMap: Record<string, string>; // sourceHeader -> canonicalField (or '' for keep as extra column)
  matchedSummary: { sourceHeader: string; canonicalField: string }[];
}

/**
 * AI Semantic Schema Mapper: automatically identifies the dataset category and maps
 * heterogeneous office column names onto canonical Power BI Star-Schema fields.
 */
export function aiAnalyzeHeaders(
  headers: string[],
  forcedCategory?: DatasetCategory
): AiSchemaAnalysis {
  const categories = Object.keys(CANONICAL_SCHEMAS) as Exclude<DatasetCategory, '其他校務資料集'>[];

  const scoreForCategory = (cat: Exclude<DatasetCategory, '其他校務資料集'>) => {
    const defs = CANONICAL_SCHEMAS[cat];
    const map: Record<string, string> = {};
    const usedCanonical = new Set<string>();
    let score = 0;

    for (const h of headers) {
      let matched = '';
      for (const def of defs) {
        if (usedCanonical.has(def.canonical)) continue;
        if (def.canonical === h || def.aliases.some((re) => re.test(h))) {
          matched = def.canonical;
          usedCanonical.add(def.canonical);
          score += def.required ? 25 : 10;
          break;
        }
      }
      map[h] = matched;
    }
    return { cat, score, map };
  };

  let best: { cat: DatasetCategory; score: number; map: Record<string, string> } = {
    cat: '其他校務資料集',
    score: 0,
    map: Object.fromEntries(headers.map((h) => [h, ''])),
  };

  if (forcedCategory && forcedCategory !== '其他校務資料集') {
    const r = scoreForCategory(forcedCategory);
    best = { cat: r.cat, score: r.score, map: r.map };
  } else {
    for (const cat of categories) {
      const r = scoreForCategory(cat);
      if (r.score > best.score) {
        best = { cat: r.cat, score: r.score, map: r.map };
      }
    }
  }

  const matchedSummary = Object.entries(best.map)
    .filter(([, target]) => Boolean(target))
    .map(([sourceHeader, canonicalField]) => ({ sourceHeader, canonicalField }));

  return {
    suggestedCategory: best.score >= 25 ? best.cat : forcedCategory || '其他校務資料集',
    matchScore: Math.min(100, best.score),
    columnMap: best.map,
    matchedSummary,
  };
}

/**
 * Applies the confirmed AI column mapping to raw rows without dropping any unmapped extra fields.
 */
export function applyColumnMappingToRows(
  rows: Record<string, string | number>[],
  columnMap: Record<string, string>
): Record<string, string | number>[] {
  return rows.map((row) => {
    const out: Record<string, string | number> = {};
    for (const [srcKey, val] of Object.entries(row)) {
      const mappedKey = columnMap[srcKey]?.trim();
      out[mappedKey || srcKey] = val;
    }
    return out;
  });
}
