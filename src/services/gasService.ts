/* =========================================================================
 * 柳井市まちなか共創プラットフォーム
 * GAS (Google Apps Script) 独立運用データ連携クライアント
 * ========================================================================= */
import { IdeaSubmission, RecruitmentPost } from '../types';

// Vercel / Netlify の環境変数（VITE_GAS_API_URL）または直接URLを指定
const GAS_API_ENDPOINT = ((import.meta as any).env?.VITE_GAS_API_URL as string) || '';

export interface GasApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  ideas?: IdeaSubmission[];
  lastNightlyBatch?: string;
}

/**
 * Googleスプレッドシート（GAS）から最新の公開アイデア一覧を取得
 */
export async function fetchIdeasFromGas(): Promise<IdeaSubmission[] | null> {
  if (!GAS_API_ENDPOINT) {
    console.info('[GAS Service] VITE_GAS_API_URL が設定されていないため、ローカル/キャッシュデータを使用します。');
    return null;
  }

  try {
    const res = await fetch(`${GAS_API_ENDPOINT}?action=get_all_data`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const json: GasApiResponse<IdeaSubmission[]> = await res.json();
    if (json.status === 'success' && json.ideas) {
      return json.ideas;
    }
    return null;
  } catch (err) {
    console.warn('[GAS Service] スプレッドシートからの取得に失敗しました。ローカルデータにフォールバックします:', err);
    return null;
  }
}

/**
 * 新しいアイデアをGoogleスプレッドシート（GAS）に投稿
 */
export async function submitIdeaToGas(idea: Partial<IdeaSubmission>): Promise<{ success: boolean; id?: string }> {
  if (!GAS_API_ENDPOINT) {
    return { success: true, id: `local-${Date.now()}` };
  }

  try {
    const res = await fetch(GAS_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // GAS CORS対策
      body: JSON.stringify({
        action: 'submit_idea',
        ...idea
      })
    });
    const json = await res.json();
    return { success: json.status === 'success', id: json.id };
  } catch (err) {
    console.error('[GAS Service] 投稿送信エラー:', err);
    return { success: false };
  }
}

/**
 * アイデアへの共感（いいね）をGoogleスプレッドシートに送信
 */
export async function upvoteIdeaToGas(id: string): Promise<boolean> {
  if (!GAS_API_ENDPOINT) return true;

  try {
    await fetch(GAS_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'upvote',
        id: id
      })
    });
    return true;
  } catch (err) {
    console.error('[GAS Service] 投票送信エラー:', err);
    return false;
  }
}

// ---- ビジョン投票とサポーター応募 -------------------------------------
/** スプレッドシートにある件数と公開中の募集。応募者の氏名や連絡先は含まない */
export interface SheetCounts {
  visionVotes: Record<string, number>;
  applications: Record<string, number>;
  /** 募集に対応していない版の Code.gs につながっているときは null */
  recruitments: RecruitmentPost[] | null;
}

export type NewRecruitment = Pick<RecruitmentPost,
  'id' | 'title' | 'category' | 'description' | 'date' | 'location' | 'targetAudience' | 'capacity' | 'organizer'>;

export interface Application {
  /** 送り直しても1件として扱うための番号 */
  requestId: string;
  postId: string;
  postTitle: string;
  name: string;
  contact: string;
  role: string;
  memo: string;
}

/** 接続先が未設定、または投票と応募に対応していない古い版のときは null */
export async function fetchSheetCounts(): Promise<SheetCounts | null> {
  if (!GAS_API_ENDPOINT) return null;
  try {
    const res = await fetch(`${GAS_API_ENDPOINT}?action=get_counts`);
    const json = await res.json();
    if (json.status !== 'success' || !json.visionVotes || !json.applications) return null;
    const recruitments = Array.isArray(json.recruitments)
      ? json.recruitments.map((r: NewRecruitment & Pick<RecruitmentPost, 'status'>) => ({ ...r, currentApplicants: 0, tags: [] }))
      : null;
    return { visionVotes: json.visionVotes, applications: json.applications, recruitments };
  } catch (err) {
    console.warn('[GAS Service] 投票数と応募数を取得できませんでした:', err);
    return null;
  }
}

async function postToSheet(body: Record<string, unknown>): Promise<boolean> {
  if (!GAS_API_ENDPOINT) return false;
  try {
    const res = await fetch(GAS_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // GAS CORS対策
      body: JSON.stringify(body)
    });
    return (await res.json()).status === 'success';
  } catch (err) {
    console.error('[GAS Service] 保存できませんでした:', err);
    return false;
  }
}

export const saveVisionVote = (visionId: string, visionTitle: string, voterId: string) =>
  postToSheet({ action: 'vote_vision', visionId, visionTitle, voterId });

export const saveApplication = (application: Application) =>
  postToSheet({ action: 'apply', ...application });

export const saveRecruitment = (recruitment: NewRecruitment) =>
  postToSheet({ action: 'create_recruitment', ...recruitment });
