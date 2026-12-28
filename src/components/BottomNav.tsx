import React from 'react';
import { SystemSettings } from '../types';

type FrontendSectionToggles = SystemSettings['frontendSectionToggles'];

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSubmitModal: () => void;
  toggles: FrontendSectionToggles;
}

/** スマホの下部に固定するメニュー（820px以下で表示） */
export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, onOpenSubmitModal, toggles }) => {
  const link = (tab: keyof FrontendSectionToggles, label: string) =>
    (toggles[tab] ?? true) && (
      <button type="button" aria-current={activeTab === tab ? 'page' : undefined} onClick={() => setActiveTab(tab)}>
        {label}
      </button>
    );
  return (
    <nav className="ak ak-bottom" aria-label="下のメニュー">
      {link('voices', '声')}
      {link('projects', '活動')}
      {(toggles.submit_idea ?? true) && <button type="button" className="ak-btn" onClick={onOpenSubmitModal}>投稿</button>}
      {link('vision', '投票')}
      {link('recruitment', '参加')}
    </nav>
  );
};
