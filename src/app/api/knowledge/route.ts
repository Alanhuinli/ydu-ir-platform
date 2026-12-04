import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { sanitizeKnowledgeText } from '@/lib/knowledgeEngine';
import { sanitizeDatasetWithPDPA } from '@/lib/security';
import {
  appendAndSaveAuditLog,
  appendAuditLogToStore,
  saveStore,
} from '@/lib/store';
import { KnowledgeCategory, KnowledgeDocument } from '@/lib/types';

const VALID_CATEGORIES: KnowledgeCategory[] = [
  '校務規章與辦法',
  '校務評鑑與高教深耕',
  '會議紀錄與決議',
  'IR 專題研究與摘要',
  'SOP 作業與表單規範',
  'ESG 永續與 USR',
  '其他校務知識',
];

function canManageKnowledge(perms: {
  canIngestData: boolean;
  canRunAiDeepAnalysis: boolean;
  canManageUsersAndSecurity: boolean;
}): boolean {
  return perms.canIngestData || perms.canRunAiDeepAnalysis || perms.canManageUsersAndSecurity;
}

export async function GET(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const previewUserId = searchParams.get('previewUserId');
  const previewTarget =
    previewUserId && ctx.permissions.canManageUsersAndSecurity
      ? ctx.store.users.find((u) => u.id === previewUserId && u.id !== 'usr-admin-01') || null
      : null;

  const effectiveCollegeScope = previewTarget ? previewTarget.collegeScope : ctx.collegeScope;
  const docs = (ctx.store.knowledgeDocs || []).filter(
    (d) => !effectiveCollegeScope || !d.collegeScope || d.collegeScope === effectiveCollegeScope
  );

  return NextResponse.json({ knowledgeDocs: docs });
}

export async function POST(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  }
  if (!canManageKnowledge(ctx.permissions)) {
    await appendAndSaveAuditLog(
      {
        actorUsername: ctx.session.username,
        actorRole: ctx.session.role,
        action: 'ACCESS_DENIED',
        target: '/api/knowledge',
        severity: 'WARNING',
        details: `帳號 ${ctx.session.username} 為唯讀權限，嘗試新增知識庫文件遭 RBAC 攔截`,
      },
      ctx.store
    );
    return NextResponse.json(
      { error: '權限不足：唯讀帳號僅可檢索與瀏覽知識庫，新增／匯入知識需具備資料治理或 AI 分析權限' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const rawTitle = String(body.title || '').trim().slice(0, 160);
    const rawContent = String(body.content || '').trim().slice(0, 30000);
    if (!rawTitle || !rawContent) {
      return NextResponse.json({ error: '請填寫知識文件標題與內容' }, { status: 400 });
    }

    const category: KnowledgeCategory = VALID_CATEGORIES.includes(body.category)
      ? body.category
      : '其他校務知識';
    const unitName = String(body.unitName || ctx.session.title || '校務研究暨永續發展處').slice(0, 60);

    // Enforce College RLS: if user is scoped to a college, force document collegeScope to their college
    const requestedScope = body.collegeScope ? String(body.collegeScope).trim() : null;
    const collegeScope = ctx.collegeScope ? ctx.collegeScope : requestedScope || null;

    const academicYear =
      body.academicYear !== null && body.academicYear !== '' && Number.isFinite(Number(body.academicYear))
        ? Math.max(100, Math.min(140, Math.round(Number(body.academicYear))))
        : null;

    const rawTags: string[] = Array.isArray(body.tags)
      ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 12)
      : String(body.tags || '')
          .split(/[,，、\s#]+/)
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 12);

    const store = ctx.store;
    const titleSanitized = sanitizeKnowledgeText(rawTitle, store.pdpaPolicy);
    const contentSanitized = sanitizeKnowledgeText(rawContent, store.pdpaPolicy);
    let totalMasked = titleSanitized.piiMaskedCount + contentSanitized.piiMaskedCount;

    // Prevent duplicate knowledge document creation
    const normTitle = titleSanitized.cleanText.trim().toLowerCase();
    const normContent = contentSanitized.cleanText.trim();
    const duplicateDoc = (store.knowledgeDocs || []).find(
      (d) =>
        (d.collegeScope || null) === (collegeScope || null) &&
        ((d.title.trim().toLowerCase() === normTitle && d.academicYear === academicYear) ||
          d.content.trim() === normContent)
    );
    if (duplicateDoc) {
      return NextResponse.json(
        {
          error: `已攔截重複建檔：知識庫內已存在相同標題或內容的文件「${duplicateDoc.title}」，不會重複載入。`,
        },
        { status: 409 }
      );
    }

    let structuredRows: Record<string, string | number>[] | undefined;
    if (Array.isArray(body.structuredRows) && body.structuredRows.length > 0) {
      const sanitizedTable = sanitizeDatasetWithPDPA(body.structuredRows.slice(0, 500), store.pdpaPolicy);
      structuredRows = sanitizedTable.sanitizedRows;
      totalMasked += sanitizedTable.piiValuesMasked;
    }

    const sourceType: KnowledgeDocument['sourceType'] =
      body.sourceType === 'FILE_IMPORT' || body.sourceType === 'AI_SYNTHESIS'
        ? body.sourceType
        : 'MANUAL';

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const doc: KnowledgeDocument = {
      id: `kb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: titleSanitized.cleanText,
      category,
      unitName,
      collegeScope,
      academicYear,
      tags: rawTags,
      content: contentSanitized.cleanText,
      structuredRows,
      sourceType,
      pinned: Boolean(body.pinned),
      piiMaskedCount: totalMasked,
      createdBy: ctx.session.displayName,
      createdAt: now,
      updatedAt: now,
    };

    if (!Array.isArray(store.knowledgeDocs)) {
      store.knowledgeDocs = [];
    }
    store.knowledgeDocs.unshift(doc);

    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'KNOWLEDGE_CREATED',
      target: doc.title,
      severity: totalMasked > 0 ? 'WARNING' : 'INFO',
      details: `新增校務知識文件（分類：${doc.category}｜來源：${doc.sourceType}｜範圍：${
        doc.collegeScope || '全校'
      }｜PDPA自動遮蔽：${totalMasked} 處）`,
    });

    await saveStore(store);

    const scopedDocs = store.knowledgeDocs.filter(
      (d) => !ctx.collegeScope || !d.collegeScope || d.collegeScope === ctx.collegeScope
    );
    return NextResponse.json({ doc, knowledgeDocs: scopedDocs });
  } catch {
    return NextResponse.json({ error: '儲存知識文件失敗，請檢查欄位內容' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  if (!canManageKnowledge(ctx.permissions)) {
    return NextResponse.json({ error: '權限不足：無法修改知識庫文件' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || '');
    const store = ctx.store;
    const idx = (store.knowledgeDocs || []).findIndex((d) => d.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: '找不到指定知識文件' }, { status: 404 });
    }

    const existing = store.knowledgeDocs[idx];
    if (ctx.collegeScope && existing.collegeScope !== ctx.collegeScope) {
      return NextResponse.json({ error: '院級 RLS 限制：僅可編輯所屬學院之知識文件' }, { status: 403 });
    }

    const nextTitle =
      body.title !== undefined
        ? sanitizeKnowledgeText(String(body.title).slice(0, 160), store.pdpaPolicy).cleanText
        : existing.title;
    const contentCheck =
      body.content !== undefined
        ? sanitizeKnowledgeText(String(body.content).slice(0, 30000), store.pdpaPolicy)
        : { cleanText: existing.content, piiMaskedCount: existing.piiMaskedCount };

    const nextCategory: KnowledgeCategory =
      body.category && VALID_CATEGORIES.includes(body.category) ? body.category : existing.category;

    const nextTags =
      body.tags !== undefined
        ? Array.isArray(body.tags)
          ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 12)
          : String(body.tags)
              .split(/[,，、\s#]+/)
              .map((t) => t.trim())
              .filter(Boolean)
              .slice(0, 12)
        : existing.tags;

    const updated: KnowledgeDocument = {
      ...existing,
      title: nextTitle || existing.title,
      category: nextCategory,
      unitName: body.unitName !== undefined ? String(body.unitName).slice(0, 60) : existing.unitName,
      collegeScope: ctx.collegeScope
        ? ctx.collegeScope
        : body.collegeScope !== undefined
        ? body.collegeScope || null
        : existing.collegeScope,
      academicYear:
        body.academicYear !== undefined
          ? body.academicYear === null || body.academicYear === ''
            ? null
            : Number(body.academicYear)
          : existing.academicYear,
      tags: nextTags,
      content: contentCheck.cleanText || existing.content,
      pinned: body.pinned !== undefined ? Boolean(body.pinned) : existing.pinned,
      piiMaskedCount: existing.piiMaskedCount + contentCheck.piiMaskedCount,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };

    store.knowledgeDocs[idx] = updated;
    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'KNOWLEDGE_UPDATED',
      target: updated.title,
      severity: 'INFO',
      details: `更新校務知識文件（置頂=${updated.pinned}｜分類=${updated.category}）`,
    });
    await saveStore(store);

    const scopedDocs = store.knowledgeDocs.filter(
      (d) => !ctx.collegeScope || !d.collegeScope || d.collegeScope === ctx.collegeScope
    );
    return NextResponse.json({ doc: updated, knowledgeDocs: scopedDocs });
  } catch {
    return NextResponse.json({ error: '更新知識文件失敗' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  if (!canManageKnowledge(ctx.permissions)) {
    return NextResponse.json({ error: '權限不足：無法刪除知識庫文件' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: '缺少知識文件 ID' }, { status: 400 });

  const store = ctx.store;
  const idx = (store.knowledgeDocs || []).findIndex((d) => d.id === id);
  if (idx === -1) return NextResponse.json({ error: '找不到指定知識文件' }, { status: 404 });

  const target = store.knowledgeDocs[idx];
  if (ctx.collegeScope && target.collegeScope !== ctx.collegeScope) {
    return NextResponse.json({ error: '院級 RLS 限制：無法刪除非所屬學院之知識文件' }, { status: 403 });
  }

  store.knowledgeDocs.splice(idx, 1);
  appendAuditLogToStore(store, {
    actorUsername: ctx.session.username,
    actorRole: ctx.session.role,
    action: 'KNOWLEDGE_DELETED',
    target: target.title,
    severity: 'WARNING',
    details: `已從校務知識庫刪除文件「${target.title}」`,
  });
  await saveStore(store);

  const scopedDocs = store.knowledgeDocs.filter(
    (d) => !ctx.collegeScope || !d.collegeScope || d.collegeScope === ctx.collegeScope
  );
  return NextResponse.json({ knowledgeDocs: scopedDocs });
}
