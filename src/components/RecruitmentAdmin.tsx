import React, { useState } from 'react';
import { RecruitmentPost } from '../types';
import { NewRecruitment } from '../services/gasService';
import { recruitState } from '../utils/citizen';
import { PlusCircle, UserCheck } from 'lucide-react';

interface RecruitmentAdminProps {
  posts: RecruitmentPost[];
  /** 保存できたら true を返す。募集を保存できないあいだは渡さない */
  onCreatePost?: (post: NewRecruitment) => Promise<boolean>;
}

const CATEGORIES = ['実証実験サポーター', '高校生探究プロジェクト', 'ワークショップ', 'ボランティア', '古民家DIY'];
const STATE_LABEL = { open: '受付中', full: '定員に達しました', ended: '受付終了' };
const FIELD = 'w-full px-3.5 py-2.5 bg-white rounded-xl border border-slate-300 text-base sm:text-sm text-slate-800';
const LABEL = 'block text-sm font-bold text-slate-900 mb-1';

const emptyForm = () => ({
  id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: '', category: CATEGORIES[0], description: '', day: '', time: '',
  location: '', targetAudience: '', capacity: 10, organizer: ''
});

/** 「2027-01-16」を「2027年1月16日(土)」にする */
const dayLabel = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return `${y}年${m}月${d}日(${'日月火水木金土'[new Date(y, m - 1, d).getDay()]})`;
};

export const RecruitmentAdmin: React.FC<RecruitmentAdminProps> = ({ posts, onCreatePost }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [state, setState] = useState<'input' | 'sending' | 'failed' | 'done'>('input');

  const field = (key: Exclude<keyof typeof form, 'id'>) => ({
    id: `rec-${String(key)}`,
    className: FIELD,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [key]: e.target.value }))
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreatePost) return;
    setState('sending');
    const { day, time, ...rest } = form;
    const ok = await onCreatePost({
      ...rest,
      capacity: Number(form.capacity),
      date: `${dayLabel(day)} ${time}`.trim()
    });
    setState(ok ? 'done' : 'failed');
    if (ok) {
      setForm(emptyForm());
      setIsFormOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-900 text-xs font-bold mb-2 border border-amber-200">
            <UserCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>要員募集 運用担当ポータル</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            募集投稿・応募者管理
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            実証実験やワークショップの募集案件を作成・公開・進捗管理します。
          </p>
        </div>

        <button
          onClick={() => { setIsFormOpen(!isFormOpen); setState('input'); }}
          disabled={!onCreatePost}
          className="px-4 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isFormOpen ? 'フォームを閉じる' : '新規募集案件を作成'}</span>
        </button>
      </div>

      {!onCreatePost && (
        <p className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
          スプレッドシートにつながっていないため、募集を作成できません。Apps Script の更新が済むと使えるようになります。
        </p>
      )}
      {state === 'done' && (
        <p role="status" className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-900">
          <strong>募集を保存しました。まだ公開されていません。</strong><br />
          スプレッドシートの「募集」シートで、「状態」を「公開」に変えると、サイトに表示されます。
        </p>
      )}

      {/* Create Form */}
      {isFormOpen && onCreatePost && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-lg font-bold text-slate-900">新規募集案件の作成</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL} htmlFor="rec-title">募集タイトル *</label>
              <input type="text" required maxLength={120} placeholder="例: 白壁ライトアップ 実験ボランティア募集" {...field('title')} />
            </div>
            <div>
              <label className={LABEL} htmlFor="rec-category">募集区分</label>
              <select {...field('category')}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="rec-day">開催日 *（この日を過ぎると受付を終了します）</label>
              <input type="date" required {...field('day')} />
            </div>
            <div>
              <label className={LABEL} htmlFor="rec-time">時間</label>
              <input type="text" maxLength={30} placeholder="例: 13:30〜16:00" {...field('time')} />
            </div>
            <div>
              <label className={LABEL} htmlFor="rec-location">場所 *</label>
              <input type="text" required maxLength={120} placeholder="例: やない西蔵" {...field('location')} />
            </div>
            <div>
              <label className={LABEL} htmlFor="rec-capacity">定員（名）*</label>
              <input type="number" required min={1} max={1000} {...field('capacity')} />
            </div>
            <div>
              <label className={LABEL} htmlFor="rec-targetAudience">対象 *</label>
              <input type="text" required maxLength={120} placeholder="例: 高校生以上の方" {...field('targetAudience')} />
            </div>
            <div>
              <label className={LABEL} htmlFor="rec-organizer">主催 *</label>
              <input type="text" required maxLength={120} {...field('organizer')} />
            </div>
          </div>
          <div>
            <label className={LABEL} htmlFor="rec-description">募集内容 *</label>
            <textarea rows={4} required maxLength={1000} placeholder="活動内容、当日の持ち物、集合場所など" {...field('description')} />
          </div>
          {state === 'failed' && (
            <p role="alert" className="text-sm font-bold text-red-700">
              保存できませんでした。通信を確認して、もう一度お試しください。入力した内容は残っています。
            </p>
          )}
          <button
            type="submit"
            disabled={state === 'sending'}
            className="px-6 py-3 rounded-xl font-bold text-sm bg-slate-900 hover:bg-slate-800 text-white cursor-pointer disabled:opacity-50"
          >
            {state === 'sending' ? '保存しています…' : '募集を保存する'}
          </button>
        </form>
      )}

      {/* Posts List matching screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map(post => (
          <div key={post.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${recruitState(post) === 'open' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                {STATE_LABEL[recruitState(post)]}
              </span>
              <span className="text-xs text-slate-400">応募: {post.currentApplicants} / {post.capacity} 名</span>
            </div>

            <h3 className="text-base font-bold text-slate-900">{post.title}</h3>
            <p className="text-xs text-slate-600">{post.description}</p>

            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100 flex items-center justify-between">
              <span>{post.date}</span>
              <span className="text-blue-600 font-semibold">{post.location}</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
