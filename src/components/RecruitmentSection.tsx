import React, { useState } from 'react';
import { RecruitmentPost } from '../types';
import { Application } from '../services/gasService';
import { ApplicationForm } from './ApplicationForm';
import { AkariDialog } from './akari/AkariDialog';
import { EditableTexts, SectionHeading } from './akari/SectionHeading';
import { parseEventDate, recruitState } from '../utils/citizen';

interface RecruitmentSectionProps extends EditableTexts {
  posts: RecruitmentPost[];
  isRecruiter?: boolean;
  onOpenCreateModal?: () => void;
  /** 応募を保存できないあいだは渡さない */
  onApply?: (application: Application) => Promise<boolean>;
  page?: boolean;
}

const STATE_LABEL = { open: 'くわしく見る', full: '定員に達しました', ended: '受付を終了しました' };

export const RecruitmentSection: React.FC<RecruitmentSectionProps> = ({
  posts,
  isRecruiter,
  onOpenCreateModal,
  onApply,
  page,
  ...editable
}) => {
  const [selected, setSelected] = useState<RecruitmentPost | null>(null);
  const withState = posts.map(post => ({ post, state: recruitState(post), date: parseEventDate(post.date) }));
  const current = withState.filter(r => r.state !== 'ended');
  const past = withState.filter(r => r.state === 'ended');

  const renderRow = ({ post, state, date }: (typeof withState)[number]) => {
    const left = Math.max(0, post.capacity - post.currentApplicants);
    return (
      <div key={post.id} className={`ak-tk ${state === 'ended' ? 'past' : ''}`}>
        <time>{date ? `${date.month}/${date.day}` : '随時'}{date && <small>{date.last.getFullYear()}年</small>}</time>
        <div>{post.category}<strong>{post.title}</strong></div>
        <div>
          {state === 'ended' ? '終了した活動' : `あと${left}名`}
          {state !== 'ended' && (
            <span className="ak-bar"><i style={{ width: `${Math.min(100, (post.currentApplicants / post.capacity) * 100)}%` }} /></span>
          )}
        </div>
        <button type="button" className={`ak-btn ${state === 'open' ? '' : 'sub'}`} onClick={() => setSelected(post)}>
          {state === 'open' ? 'くわしく見る' : '内容を見る'}
        </button>
      </div>
    );
  };

  return (
    <section className="ak ak-join" id="recruitment">
      <div className="ak-w">
        <SectionHeading {...editable} page={page} />
        {page && isRecruiter && onOpenCreateModal && (
          <p style={{ marginBottom: 24 }}>
            <button type="button" className="ak-btn white" onClick={onOpenCreateModal}>募集を作成する</button>
          </p>
        )}
        {current.length > 0 ? current.map(renderRow) : (
          <p style={{ marginBottom: 32 }}>いま受付中の募集はありません。つぎの募集が決まりしだい、ここでお知らせします。</p>
        )}
        {past.length > 0 && (
          <>
            <h3 className="ak-h3" style={{ marginTop: 40 }}>これまでの活動</h3>
            {past.map(renderRow)}
          </>
        )}
      </div>

      {selected && (
        <AkariDialog title="募集の内容" onClose={() => setSelected(null)}>
          <span className="ak-tag">{selected.category}</span>
          <h3 className="ak-ttl">{selected.title}</h3>
          <p>{selected.description}</p>
          <dl className="ak-meta">
            <dt>日時</dt><dd>{selected.date}</dd>
            <dt>場所</dt><dd>{selected.location}</dd>
            <dt>対象</dt><dd>{selected.targetAudience}</dd>
            <dt>定員</dt><dd>{selected.capacity}名</dd>
            <dt>主催</dt><dd>{selected.organizer}</dd>
          </dl>
          {onApply && recruitState(selected) === 'open' ? (
            <>
              <h4 className="ak-h4">応募する</h4>
              <ApplicationForm key={selected.id} postId={selected.id} postTitle={selected.title} onApply={onApply} />
            </>
          ) : (
            <p className="ak-notice">
              {recruitState(selected) === 'open'
                ? 'このサイトからの応募受付は準備中です。参加を希望される方は、主催者へ直接お問い合わせください。'
                : STATE_LABEL[recruitState(selected)]}
            </p>
          )}
        </AkariDialog>
      )}
    </section>
  );
};
