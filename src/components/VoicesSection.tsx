import React, { useMemo, useState } from 'react';
import { IdeaSubmission } from '../types';
import { EditableTexts, SectionHeading } from './akari/SectionHeading';
import { Lantern } from './akari/artwork';
import { EmpathyCards } from './akari/EmpathyCards';
import { CATEGORIES, categoryLabel, mainCategory } from '../utils/citizen';

interface VoicesSectionProps extends EditableTexts {
  /** 公開中（承認済み・施策反映）の投稿 */
  submissions: IdeaSubmission[];
  /** この端末から投稿し、まだ運営の確認が済んでいないもの */
  myPending: IdeaSubmission[];
  litIds: string[];
  onToggleLight: (id: string) => void;
  onSelect: (submission: IdeaSubmission) => void;
  onShowAll: () => void;
  page?: boolean;
}

const HOME_LIMIT = 8;

export const VoicesSection: React.FC<VoicesSectionProps> = ({
  submissions,
  myPending,
  litIds,
  onToggleLight,
  onSelect,
  onShowAll,
  page,
  ...editable
}) => {
  const [category, setCategory] = useState('');

  const matched = useMemo(() => {
    const list = submissions.filter(s => !category || mainCategory(s.category) === category);
    return [...list].sort((a, b) => b.upvotes - a.upvotes);
  }, [submissions, category]);

  const pending = myPending.filter(s => !category || mainCategory(s.category) === category);
  const shown = page ? matched : matched.slice(0, HOME_LIMIT);
  const maxVotes = Math.max(1, ...submissions.map(s => s.upvotes));
  const filters = [
    ['', 'すべて'],
    ...Object.entries(CATEGORIES),
    ...(submissions.some(s => mainCategory(s.category) === 'other') ? [['other', 'その他']] : [])
  ];

  return (
    <section className="ak ak-night" id="voices">
      <div className="ak-w">
        <SectionHeading
          {...editable}
          page={page}
          title={(editable.texts.title || '').replace('{count}', String(submissions.length))}
        />
        <div className="ak-filter" role="group" aria-label="分類で絞り込む">
          {filters.map(([key, name]) => (
            <button key={key} type="button" aria-pressed={key === category} onClick={() => setCategory(key)}>
              {name}
            </button>
          ))}
        </div>

        <div className="ak-string">
          {pending.map(s => (
            <button
              key={s.id}
              type="button"
              className="ak-lan new"
              style={{ '--g': 0.1 } as React.CSSProperties}
              onClick={() => onSelect(s)}
            >
              <i />
              <Lantern />
              <b>{s.title}</b>
              <span>運営が確認中</span>
            </button>
          ))}
          {shown.map((s, n) => {
            const lit = litIds.includes(s.id);
            const glow = Math.min(1, 0.18 + (s.upvotes / maxVotes) * 0.65 + (lit ? 0.17 : 0));
            return (
              <button
                key={s.id}
                type="button"
                className="ak-lan"
                style={{ '--g': glow, animationDelay: `${-n * 0.9}s` } as React.CSSProperties}
                onClick={() => onSelect(s)}
              >
                <i />
                <Lantern />
                <b>{s.title}</b>
                <span>{s.upvotes}の共感{lit ? '・灯しました' : ''}</span>
              </button>
            );
          })}
        </div>
        {shown.length === 0 && pending.length === 0 && (
          <p>{category ? `「${categoryLabel(category)}」の声は、まだありません。` : 'まだ声が届いていません。最初のあかりを灯しませんか。'}</p>
        )}
        {!page && matched.length > HOME_LIMIT && (
          <p>
            <button type="button" className="ak-btn sub" onClick={onShowAll}>すべての声を見る（{submissions.length}件）</button>
          </p>
        )}

        {submissions.length > 0 && (
          <EmpathyCards submissions={submissions} litIds={litIds} onToggleLight={onToggleLight} />
        )}
      </div>
    </section>
  );
};
