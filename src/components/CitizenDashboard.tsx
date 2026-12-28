import React, { useMemo } from 'react';
import { IdeaSubmission } from '../types';
import { EditableTexts, SectionHeading } from './akari/SectionHeading';
import { Kpi } from './akari/Kpi';
import { ageCounts, categoryCounts, wordCounts } from '../utils/citizen';

interface CitizenDashboardProps extends EditableTexts {
  /** 公開中（承認済み・施策反映）の投稿 */
  submissions: IdeaSubmission[];
  onSelect: (submission: IdeaSubmission) => void;
  page?: boolean;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({ submissions, onSelect, page, ...editable }) => {
  const stats = useMemo(() => {
    const words = wordCounts(submissions);
    return {
      ages: ageCounts(submissions),
      categories: categoryCounts(submissions),
      words,
      maxWord: words[0]?.[1] || 1,
      empathy: submissions.reduce((sum, s) => sum + s.upvotes, 0),
      reflected: submissions.filter(s => s.status === 'reflected').length,
      top: [...submissions].sort((a, b) => b.upvotes - a.upvotes).slice(0, 10)
    };
  }, [submissions]);

  const total = submissions.length;
  const share = (n: number) => (total ? (n / total) * 100 : 0);
  const longest = Math.max(1, ...stats.ages.map(([, n]) => n));

  return (
    <section className="ak" id="citizen-dashboard">
      <div className="ak-w">
        <SectionHeading {...editable} page={page} />
        <dl className="ak-nums">
          <div><dt>公開中の声</dt><dd>{total.toLocaleString()}件</dd></div>
          <div><dt>集まった共感</dt><dd>{stats.empathy.toLocaleString()}</dd></div>
          <div><dt>計画に反映</dt><dd>{stats.reflected.toLocaleString()}件</dd></div>
        </dl>
        <div className="ak-dg">
          <div>
            <h3 className="ak-h3">だれの声が多い？</h3>
            {stats.ages.map(([label, n]) => (
              <Kpi key={label} label={label} value={`${n}件・${Math.round(share(n))}%`} percent={(n / longest) * 100} thick />
            ))}
          </div>
          <div>
            <h3 className="ak-h3">よく出てくる言葉</h3>
            <ul className="ak-words">
              {stats.words.map(([word, n], i) => (
                <li key={word} style={{ fontSize: 18 + (n / stats.maxWord) * 26, color: i === 0 ? 'var(--ak-main)' : undefined }}>
                  {word}<small>{n}件</small>
                </li>
              ))}
            </ul>
          </div>
          {page && (
            <>
              <div>
                <h3 className="ak-h3">どんな提案が多い？</h3>
                {stats.categories.map(([label, n]) => (
                  <Kpi key={label} label={label} value={`${n}件・${Math.round(share(n))}%`} percent={share(n)} thick />
                ))}
              </div>
              <div className="ak-list">
                <h3 className="ak-h3">共感を集めている声</h3>
                {stats.top.map(s => (
                  <button key={s.id} type="button" onClick={() => onSelect(s)}>
                    <span>{s.title}</span>
                    <b>{s.upvotes}</b>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
