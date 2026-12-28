import React, { useState } from 'react';
import { UserRole, SystemSettings } from '../types';
import { BarChart3, FileSpreadsheet, Menu, ShieldCheck, X } from 'lucide-react';
import { citizenMenu } from '../config/siteConfig';
import { clearAuthSession } from '../services/authService';

interface NavbarProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSubmitModal: () => void;
  onOpenExportModal: () => void;
  onOpenLoginModal: () => void;
  systemSettings: SystemSettings;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  setCurrentRole,
  activeTab,
  setActiveTab,
  onOpenSubmitModal,
  onOpenExportModal,
  onOpenLoginModal,
  systemSettings
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const links = citizenMenu(systemSettings.frontendSectionToggles);
  const canSubmit = systemSettings.frontendSectionToggles?.submit_idea ?? true;
  const isStaffLoggedIn = currentRole === 'admin' || currentRole === 'workspace' || currentRole === 'recruiter';

  // Determine portal target tab and label based on current role
  const getStaffPortalTab = (): string => {
    if (currentRole === 'admin') return 'admin';
    if (currentRole === 'workspace') return 'workspace';
    if (currentRole === 'recruiter') return 'recruitment';
    return 'admin';
  };

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40">
      
      {/* Top Banner / Staff Status Indicator (Only if logged in as staff) */}
      {isStaffLoggedIn && (
        <div className="bg-slate-900 text-slate-200 text-xs px-3.5 sm:px-6 py-2 sm:py-1.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span className="flex items-center gap-1.5 font-bold text-amber-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>関係者ログイン中:</span>
              <span className="uppercase text-white font-bold">
                {currentRole === 'admin' ? '行政・管理者 (Admin)' : currentRole === 'workspace' ? '推進メンバー (Member)' : '募集担当 (Recruiter)'}
              </span>
            </span>
            <span className="hidden xl:inline-block text-slate-600">|</span>
            <span className="hidden xl:inline-block text-slate-300 text-[11px]">
              分析・データ出力・管理機能が有効です
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap w-full sm:w-auto justify-start sm:justify-end">
            {/* Staff Portal Switch Buttons */}
            {currentRole === 'admin' && (
              <>
                <button
                  onClick={() => handleNavClick('admin')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    activeTab === 'admin' 
                      ? 'bg-amber-400 text-slate-950 shadow-xs ring-1 ring-white' 
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
                  }`}
                >
                  <span>👑 管理画面</span>
                </button>
                <button
                  onClick={() => handleNavClick('workspace')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    activeTab === 'workspace' 
                      ? 'bg-amber-400 text-slate-950 shadow-xs ring-1 ring-white' 
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
                  }`}
                >
                  <span>🤝 ワークスペース</span>
                </button>
                <button
                  onClick={() => handleNavClick('recruitment')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    activeTab === 'recruitment' 
                      ? 'bg-amber-400 text-slate-950 shadow-xs ring-1 ring-white' 
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
                  }`}
                >
                  <span>📢 募集投稿画面</span>
                </button>
              </>
            )}

            {currentRole === 'workspace' && (
              <>
                <button
                  onClick={() => handleNavClick('workspace')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    activeTab === 'workspace' 
                      ? 'bg-amber-400 text-slate-950 shadow-xs ring-1 ring-white' 
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
                  }`}
                >
                  <span>🤝 ワークスペース</span>
                </button>
                <button
                  onClick={() => handleNavClick('recruitment')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    activeTab === 'recruitment' 
                      ? 'bg-amber-400 text-slate-950 shadow-xs ring-1 ring-white' 
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
                  }`}
                >
                  <span>📢 募集投稿画面</span>
                </button>
              </>
            )}

            {currentRole === 'recruiter' && (
              <button
                onClick={() => handleNavClick('recruitment')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  activeTab === 'recruitment' 
                    ? 'bg-amber-400 text-slate-950 shadow-xs ring-1 ring-white' 
                    : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
                }`}
              >
                <span>📢 募集投稿画面</span>
              </button>
            )}

            {/* Quick staff shortcuts */}
            {(currentRole === 'admin' || currentRole === 'workspace') && (
              <>
                <button
                  onClick={() => handleNavClick('matrix')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    activeTab === 'matrix' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                  }`}
                >
                  <BarChart3 className="w-3 h-3" />
                  <span>２軸分析</span>
                </button>

                <button
                  onClick={onOpenExportModal}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800 text-emerald-300 hover:bg-slate-700 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-3 h-3" />
                  <span>A3出力</span>
                </button>
              </>
            )}

            <button
              onClick={() => {
                clearAuthSession();
                setCurrentRole('citizen');
                setActiveTab('home');
              }}
              className="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all cursor-pointer whitespace-nowrap"
              title="市民画面プレビューに切り替え（ログアウト）"
            >
              ログアウト
            </button>
          </div>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="ak ak-nav">
        <div className="ak-nav-in">
          <button type="button" className="ak-logo" onClick={() => handleNavClick('home')}>
            <img src="/logo_icon.png" alt="" />
            柳井まちなか共創プラットフォーム
          </button>

          <nav className="ak-nav-links" aria-label="メニュー">
            {links.map(l => (
              <button
                key={l.key}
                type="button"
                aria-current={activeTab === l.key ? 'page' : undefined}
                onClick={() => handleNavClick(l.key)}
              >
                {l.label}
              </button>
            ))}
            {isStaffLoggedIn && (
              <button type="button" id="nav-staff-portal-btn" onClick={() => handleNavClick(getStaffPortalTab())}>
                運営ポータル
              </button>
            )}
          </nav>

          {canSubmit && (
            <button type="button" id="navbar-submit-cta" className="ak-btn ak-nav-cta" onClick={onOpenSubmitModal}>
              意見を投稿
            </button>
          )}
          <button
            type="button"
            className="ak-menu-btn"
            aria-label={mobileMenuOpen ? 'メニューを閉じる' : 'メニューを開く'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="ak-drawer" aria-label="メニュー">
            {[{ key: 'home', label: 'トップ' }, ...links].map(l => (
              <button
                key={l.key}
                type="button"
                aria-current={activeTab === l.key ? 'page' : undefined}
                onClick={() => handleNavClick(l.key)}
              >
                {l.label}
              </button>
            ))}
            {isStaffLoggedIn ? (
              <button type="button" onClick={() => handleNavClick(getStaffPortalTab())}>運営ポータル</button>
            ) : (
              <button type="button" onClick={() => { setMobileMenuOpen(false); onOpenLoginModal(); }}>関係者ログイン</button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};
