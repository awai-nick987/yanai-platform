import React from 'react';
import { IdeaSubmission } from '../types';
import { ageLabel, categoryLabel, isPublic } from '../utils/citizen';
import { AkariDialog } from './akari/AkariDialog';

interface IdeaDetailModalProps {
  submission: IdeaSubmission;
  isLit: boolean;
  onToggleLight: (id: string) => void;
  onClose: () => void;
}

export const IdeaDetailModal: React.FC<IdeaDetailModalProps> = ({ submission, isLit, onToggleLight, onClose }) => (
  <AkariDialog title={submission.locationName || 'まちなか'} onClose={onClose}>
    <span className="ak-tag">{categoryLabel(submission.category)}</span>
    <h3 className="ak-ttl">{submission.title}</h3>
    <p style={{ whiteSpace: 'pre-line' }}>{submission.description}</p>
    <p className="ak-note">
      {submission.authorName}
      {submission.organization ? `（${submission.organization}）` : ''}・{ageLabel(submission.ageGroup)}・{submission.createdAt}
    </p>
    {isPublic(submission) ? (
      <div className="ak-row">
        <button type="button" className="ak-btn" aria-pressed={isLit} onClick={() => onToggleLight(submission.id)}>
          {isLit ? '灯しました' : 'あかりを灯す'}　{submission.upvotes}
        </button>
        {submission.status === 'reflected' && <span>計画に反映済み</span>}
      </div>
    ) : (
      <p className="ak-notice"><b>運営が確認しています。</b>承認されると全員に公開されます。</p>
    )}
    {submission.committeeComments && (
      <>
        <h4 className="ak-h4">策定委員会からの返事</h4>
        <p>{submission.committeeComments}</p>
      </>
    )}
  </AkariDialog>
);
