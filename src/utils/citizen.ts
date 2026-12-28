import { IdeaSubmission, PocProject, RecruitmentPost, VisionOption } from '../types';
import type { ArtKind } from '../components/akari/artwork';

/** 市民向け画面で共通に使う、表示名・絞り込み・集計の関数 */

export const PUBLIC_STATUSES: IdeaSubmission['status'][] = ['approved', 'reflected'];

export const isPublic = (s: IdeaSubmission) => PUBLIC_STATUSES.includes(s.status);

// ---- 分類 -------------------------------------------------------------
export const CATEGORIES: Record<string, string> = {
  value_creation: '新しい価値の創造',
  improvement: '既存の課題解決',
  traffic_walk: '回遊性・アクセス向上',
  culture_event: '歴史・文化の活用',
  youth_student: '若者・学生の活躍'
};

/** 旧フォームや付箋取り込みで使われた分類を、公開画面の5分類にまとめる */
const CATEGORY_ALIASES: Record<string, string> = {
  downtown_buzz: 'value_creation',
  bustle_tourism: 'value_creation',
  living_community: 'value_creation',
  shirakabe_view: 'culture_event',
  bustle_landscape: 'culture_event',
  living_infrastructure: 'improvement',
  living_environment: 'improvement'
};

export const mainCategory = (category: string): string =>
  CATEGORIES[category] ? category : CATEGORY_ALIASES[category] || 'other';

export const categoryLabel = (category: string): string => CATEGORIES[mainCategory(category)] || 'その他';

const CATEGORY_ART: Record<string, ArtKind> = {
  value_creation: 'machiya',
  improvement: 'bus',
  traffic_walk: 'bus',
  culture_event: 'fish',
  youth_student: 'night'
};

export const categoryArt = (category: string): ArtKind => CATEGORY_ART[mainCategory(category)] || 'fish';

// ---- 年代 -------------------------------------------------------------
export const AGE_OPTIONS: Record<string, string> = {
  under_10s: '10代未満',
  '10s': '10代',
  '20s': '20代',
  '30s': '30代',
  '40s': '40代',
  '50s': '50代',
  '60s': '60代',
  '70s': '70代',
  '80s_plus': '80代以上'
};

const AGE_BUCKETS: [string, string[]][] = [
  ['10代以下', ['under_10s', '10s', 'teens']],
  ['20〜30代', ['20s', '30s', 'twenties_thirties']],
  ['40〜50代', ['40s', '50s', 'forties_fifties']],
  ['60代以上', ['60s', '70s', '80s_plus', 'sixties_plus']]
];

const ageBucket = (age: string) => AGE_BUCKETS.find(([, keys]) => keys.includes(age))?.[0];

export const ageLabel = (age: string): string => AGE_OPTIONS[age] || ageBucket(age) || '年代未回答';

export const RESIDENCY_OPTIONS: Record<string, string> = {
  yanai_student: '柳井高校・柳井学園に通学',
  commuter: '通勤者',
  downtown_resident: 'まちなか在住',
  suburban_resident: '市内郊外在住',
  tourist_fan: '観光客・関係人口・ファン'
};

// ---- 場所 -------------------------------------------------------------
export const AREAS: Record<string, { name: string; lat: number; lng: number }> = {
  shirakabe: { name: '白壁の町並み', lat: 33.9682, lng: 132.1078 },
  river: { name: '柳井川の水辺', lat: 33.9655, lng: 132.105 },
  shopping: { name: '駅前本通商店街', lat: 33.9638, lng: 132.1035 },
  station: { name: 'JR柳井駅前', lat: 33.9626, lng: 132.1025 },
  port: { name: '柳井港', lat: 33.9535, lng: 132.128 }
};

// ---- 募集 -------------------------------------------------------------
/** 「2026年9月26日(土)〜27日(日)」「2026-08-31」などの表記から開催日を読む */
export const parseEventDate = (text: string): { month: number; day: number; last: Date } | null => {
  const m = text.match(/(\d{4})\s*[年\-/.]\s*(\d{1,2})\s*[月\-/.]\s*(\d{1,2})/);
  if (!m) return null;
  const [year, month, day] = m.slice(1).map(Number);
  const rest = text.slice((m.index || 0) + m[0].length);
  const end = rest.match(/[〜～~]\s*(?:(\d{4})年)?\s*(?:(\d{1,2})月)?\s*(\d{1,2})日/);
  const last = end
    ? new Date(Number(end[1] || year), Number(end[2] || month) - 1, Number(end[3]), 23, 59, 59)
    : new Date(year, month - 1, day, 23, 59, 59);
  return { month, day, last };
};

export type RecruitState = 'open' | 'full' | 'ended';

export const recruitState = (post: RecruitmentPost, now = new Date()): RecruitState => {
  const date = parseEventDate(post.date);
  if (post.status === 'closed' || (date && date.last < now)) return 'ended';
  return post.currentApplicants >= post.capacity ? 'full' : 'open';
};

// ---- プロジェクト・ビジョン -------------------------------------------
export const PROJECT_STATUS: Record<PocProject['status'], string> = {
  planning: '実施準備',
  recruiting: '参加者募集中',
  in_progress: '進行中',
  analyzing: '効果を検証中',
  completed: '完了'
};

export const projectArt = (p: PocProject): ArtKind =>
  /交通|移動|モビリティ|回遊/.test(p.category) ? 'bus'
    : /空き家|子育て|コミュニティ|町屋/.test(p.category) ? 'machiya'
    : /夜|ナイト|景観/.test(p.category) ? 'night'
    : 'fish';

const VISION_ART: ArtKind[] = ['night', 'bus', 'fish', 'machiya'];
export const visionArt = (index: number): ArtKind => VISION_ART[index % VISION_ART.length];

/** 「前置き「名称」」の形の題名を、名称と前置きに分ける */
export const visionName = (v: VisionOption): { name: string; intro: string } => {
  const m = v.title.match(/^(.*?)「(.+)」$/);
  return m ? { name: m[2], intro: v.subtitle || m[1] } : { name: v.title, intro: v.subtitle };
};

// ---- 集計（公開中の投稿だけを渡す） -------------------------------------
export const countBy = <T,>(items: T[], key: (item: T) => string | undefined): Record<string, number> =>
  items.reduce<Record<string, number>>((acc, item) => {
    const k = key(item);
    if (k) acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

export const ageCounts = (list: IdeaSubmission[]): [string, number][] => {
  const counts = countBy(list, s => ageBucket(s.ageGroup) || '未回答');
  const labels = AGE_BUCKETS.map(([label]) => label);
  if (counts['未回答']) labels.push('未回答');
  return labels.map(label => [label, counts[label] || 0]);
};

export const categoryCounts = (list: IdeaSubmission[]): [string, number][] =>
  Object.entries(countBy(list, s => categoryLabel(s.category))).sort((a, b) => b[1] - a[1]);

const WORDS = [
  '白壁', '金魚ちょうちん', '高校生', '駅前', '柳井川', '柳井港', '商店街', '古民家', '空き家', '町屋',
  'カフェ', 'マルシェ', 'ライトアップ', 'ベンチ', '日陰', '子ども', '子育て', '遊び場', '高齢者', 'バス',
  '自転車', '駐車場', '歩道', 'バリアフリー', '観光客', '甘露醤油', 'イベント', '自習', '公園', '水辺', '景観', 'トイレ'
];

/** その言葉を含む投稿の件数を数える（1件の中で何度出てきても1と数える） */
export const wordCounts = (list: IdeaSubmission[], limit = 12): [string, number][] => {
  const texts = list.map(s => `${s.title} ${s.description} ${(s.tags || []).join(' ')}`);
  return WORDS.map((w): [string, number] => [w, texts.filter(t => t.includes(w)).length])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
};
