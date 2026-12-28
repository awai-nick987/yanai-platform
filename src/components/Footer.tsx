import React from 'react';
import { UserRole } from '../types';

interface FooterProps {
  onOpenLoginModal: () => void;
  currentRole: UserRole;
  links: { key: string; label: string }[];
  setActiveTab: (tab: string) => void;
  /** 下部メニューが重なる画面では、その分の余白を取る */
  hasBottomNav: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLoginModal, currentRole, links, setActiveTab, hasBottomNav }) => (
  <footer className={`ak ak-foot ${hasBottomNav ? 'with-bottom' : ''}`}>
    <div className="ak-w">
      <nav aria-label="フッターのメニュー">
        {links.map(l => (
          <button key={l.key} type="button" onClick={() => setActiveTab(l.key)}>{l.label}</button>
        ))}
      </nav>
      <div>
        <strong>柳井市まちなか共創プラットフォーム</strong>
        <p>運営：柳井市役所 地域づくり推進課・都市計画課・商工観光課</p>
        <p>トップの映像はイメージです。お預かりした投稿は、運営が確認したあとに公開します。</p>
        <p>© 2026 Yanai City Machinaka Co-Creation Platform.</p>
      </div>
      {currentRole === 'citizen' && (
        <button type="button" id="footer-login-btn" className="ak-btn sub" onClick={onOpenLoginModal}>関係者ログイン</button>
      )}
    </div>
  </footer>
);
