import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { buildUnifiedCorpus, searchUnifiedCorpus } from '@/lib/knowledgeEngine';
import { resolveUserPermissions } from '@/lib/store';
import { SearchSourceKind } from '@/lib/types';

export async function GET(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '未登入或連線逾時，請重新登入' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = String(searchParams.get('q') || '').slice(0, 200);
  const sourceParam = String(searchParams.get('source') || 'ALL');
  const yearParam = String(searchParams.get('year') || 'ALL');
  const unitParam = String(searchParams.get('unit') || 'ALL');
  const tagParam = String(searchParams.get('tag') || '');
  const previewUserId = searchParams.get('previewUserId');

  const previewTarget =
    previewUserId && ctx.permissions.canManageUsersAndSecurity
      ? ctx.store.users.find((u) => u.id === previewUserId && u.id !== 'usr-admin-01') || null
      : null;

  const effectiveCollegeScope = previewTarget ? previewTarget.collegeScope : ctx.collegeScope;
  const effectivePermissions = previewTarget
    ? resolveUserPermissions(previewTarget)
    : ctx.permissions;

  const validSources: (SearchSourceKind | 'ALL')[] = [
    'ALL',
    'KNOWLEDGE_DOC',
    'INGESTED_DATASET',
    'DEPT_METRIC',
    'RETENTION_ORIGIN_WARNING',
    'MOE_BLUEPRINT',
  ];
  const sourceFilter: SearchSourceKind | 'ALL' = validSources.includes(
    sourceParam as SearchSourceKind | 'ALL'
  )
    ? (sourceParam as SearchSourceKind | 'ALL')
    : 'ALL';

  const yearFilter: number | 'ALL' =
    yearParam !== 'ALL' && Number.isFinite(Number(yearParam)) ? Number(yearParam) : 'ALL';

  const corpus = buildUnifiedCorpus({
    store: ctx.store,
    effectiveCollegeScope,
    canViewEarlyWarningList: effectivePermissions.canViewEarlyWarningList,
  });

  const result = searchUnifiedCorpus({
    corpus,
    query: q,
    sourceFilter,
    yearFilter,
    unitFilter: unitParam,
    tagFilter: tagParam,
  });

  return NextResponse.json({
    query: q,
    rlsScope: effectiveCollegeScope || '全校（三大學院・11 大處室）',
    ...result,
  });
}
