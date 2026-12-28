import React from 'react';
import { IdeaSubmission } from '../types';
import { AkariDialog } from './akari/AkariDialog';
import { IdeaForm, PinnedLocation } from './IdeaForm';

interface IdeaSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitIdea: (newIdea: Partial<IdeaSubmission>) => Promise<boolean>;
  pin?: PinnedLocation | null;
}

export const IdeaSubmissionModal: React.FC<IdeaSubmissionModalProps> = ({ isOpen, onClose, onSubmitIdea, pin }) => {
  if (!isOpen) return null;
  return (
    <AkariDialog title="アイデアを投稿" onClose={onClose}>
      <IdeaForm pin={pin} onSubmitIdea={onSubmitIdea} onDone={onClose} />
    </AkariDialog>
  );
};
