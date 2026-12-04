import { get } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { buildUnifiedCorpus, synthesizeSearchHitsWithAi } from '@/lib/knowledgeEngine';
import { appendAuditLogToStore, resolveUserPermissions, saveStore } from '@/lib/store';

export async function POST(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const hitIds: string[] = Array.isArray(body.hitIds)
      ? body.hitIds.map((id: unknown) => String(id)).slice(0, 60)
      : [];
    const queryContext = String(body.queryContext || '').slice(0, 160);
    const customPrompt = String(body.customPrompt || '').slice(0, 300);
    const previewUserId = body.previewUserId ? String(body.previewUserId) : null;

    if (hitIds.length === 0) {
      return NextResponse.json({ error: '請至少勾選 1 筆檢索資料再執行 AI 智慧整理' }, { status: 400 });
    }

    const store = ctx.store;
    const previewTarget =
      previewUserId && ctx.permissions.canManageUsersAndSecurity
        ? store.users.find((u) => u.id === previewUserId && u.id !== 'usr-admin-01') || null
        : null;

    const effectiveCollegeScope = previewTarget ? previewTarget.collegeScope : ctx.collegeScope;
    const effectivePermissions = previewTarget
      ? resolveUserPermissions(previewTarget)
      : ctx.permissions;

    // Rebuild authorized corpus server-side to guarantee zero RLS/RBAC bypass
    const corpus = buildUnifiedCorpus({
      store,
      effectiveCollegeScope,
      canViewEarlyWarningList: effectivePermissions.canViewEarlyWarningList,
    });

    const idSet = new Set(hitIds);
    const selectedHits = corpus.filter((h) => idSet.has(h.id));

    if (selectedHits.length === 0) {
      return NextResponse.json(
        { error: '所選檢索項目不存在或超出目前帳號之 RLS 授權範圍' },
        { status: 404 }
      );
    }

    // Hydrate full de-identified rows (up to 200 rows per dataset) from Private Vercel Blob if dataset hits are selected
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      for (const hit of selectedHits) {
        if (hit.sourceKind === 'INGESTED_DATASET' && hit.datasetId) {
          const ds = store.ingestedDatasets.find((d) => d.id === hit.datasetId);
          if (ds?.blobPartitionPath) {
            try {
              const blobRes = await get(ds.blobPartitionPath, {
                access: 'private',
                useCache: false,
              });
              if (blobRes && blobRes.statusCode === 200 && blobRes.stream) {
                const rawJson = await new Response(blobRes.stream).text();
                const fullRows = JSON.parse(rawJson) as Record<string, string | number>[];
                if (Array.isArray(fullRows) && fullRows.length > 0) {
                  const scopedRows = effectiveCollegeScope
                    ? fullRows.filter((r) => {
                        const col = String(r['學院'] ?? r['院別'] ?? '');
                        return !col || col === effectiveCollegeScope;
                      })
                    : fullRows;
                  hit.structuredRows = scopedRows.slice(0, 200);
                }
              }
            } catch {
              // Fall back gracefully to hit.structuredRows (previewRows)
            }
          }
        }
      }
    }

    const synthesis = synthesizeSearchHitsWithAi({
      hits: selectedHits,
      queryContext,
      customPrompt,
    });

    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'KNOWLEDGE_AI_SYNTHESIZE',
      target: synthesis.summary.headline,
      severity: 'INFO',
      details: `針對站內檢索勾選之 ${selectedHits.length} 筆資料啟動 AI 整理（產出摘要、${synthesis.chartData.recommendedChartType} 圖表與三式表單；RLS：${
        effectiveCollegeScope || '全校'
      }）`,
    });
    await saveStore(store);

    return NextResponse.json({ synthesis });
  } catch {
    return NextResponse.json({ error: 'AI 整理檢索資料時發生錯誤，請稍後再試' }, { status: 500 });
  }
}
