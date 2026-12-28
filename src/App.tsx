import React, { useState, useEffect, useMemo } from 'react';
import { 
  UserRole, 
  IdeaSubmission, 
  VisionOption, 
  RecruitmentPost, 
  WorkspaceTask, 
  CMSArticle, 
  SystemSettings, 
  PocProject, 
  TeamMember
} from './types';
import { 
  INITIAL_SUBMISSIONS, 
  INITIAL_VISION_OPTIONS, 
  INITIAL_RECRUITMENT_POSTS, 
  INITIAL_WORKSPACE_TASKS, 
  INITIAL_CMS_ARTICLES, 
  INITIAL_SYSTEM_SETTINGS,
  INITIAL_POC_PROJECTS,
  INITIAL_TEAM_MEMBERS
} from './data/mockData';

import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { VoicesSection } from './components/VoicesSection';
import { SubmitFlowSection } from './components/SubmitFlowSection';
import { BottomNav } from './components/BottomNav';
import { AboutSection } from './components/AboutSection';
import { CitizenDashboard } from './components/CitizenDashboard';
import { IdeaSubmissionSection } from './components/IdeaSubmissionSection';
import { PocProjectSection } from './components/PocProjectSection';
import { VisionVoteSection } from './components/VisionVoteSection';
import { RecruitmentSection } from './components/RecruitmentSection';
import { RecruitmentAdmin } from './components/RecruitmentAdmin';
import { InteractiveTownMap } from './components/InteractiveTownMap';
import { IdobataArchiveSection } from './components/IdobataArchiveSection';
import { TwoAxisMatrixDashboard } from './components/TwoAxisMatrixDashboard';
import { WorkspaceKanban } from './components/WorkspaceKanban';
import { AdminModeration } from './components/AdminModeration';
import { LoginModal } from './components/LoginModal';
import { Footer } from './components/Footer';
import { AccessDeniedView } from './components/AccessDeniedView';
import { 
  getStoredAuthSession, 
  clearAuthSession, 
  saveAuthSession,
  verifyEmailToken,
  verifyInvitationToken,
  AuthSession 
} from './services/authService';

import { 
  subscribeToSubmissions, 
  subscribeToVisionOptions,
  saveSubmission,
  updateSubmissionInDb,
  addSubmissionVote,
  deleteSubmissionFromDb,
  initializeDefaultData 
} from './services/firebaseService';


import { IdeaSubmissionModal } from './components/IdeaSubmissionModal';
import { IdeaDetailModal } from './components/IdeaDetailModal';
import { ExportModal } from './components/ExportModal';
import { PocProjectDetailModal } from './components/PocProjectDetailModal';
import { PocProjectEditorModal } from './components/PocProjectEditorModal';
import { PocReportWizardModal } from './components/PocReportWizardModal';
import { WorkshopPopupModal } from './components/WorkshopPopupModal';
import { AdminFrontendToolbar } from './components/admin/AdminFrontendToolbar';
import { SectionTextEditorModal } from './components/admin/SectionTextEditorModal';

import { Building2, Eye, EyeOff, Edit3, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  BarChart3, 
  Vote, 
  Users, 
  FolderKanban,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Info,
  Calendar,
  ArrowRight,
  Layout,
  Save,
  RotateCcw
} from 'lucide-react';
import { SITE_CONFIG, CITIZEN_PAGES, citizenMenu } from './config/siteConfig';
import { migrateSectionTexts } from './data/legacySectionTexts';
import { useTabRoute } from './hooks/useTabRoute';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useSheetRecords } from './hooks/useSheetRecords';
import { isPublic } from './utils/citizen';
import './components/akari/akari.css';

const STATUS_LABEL: Record<IdeaSubmission['status'], string> = {
  pending: '確認待ち',
  in_review: '部会で検討中',
  approved: '承認済み（公開）',
  reflected: '施策反映（公開）',
  rejected: '却下（非公開）'
};

/** 送信がこの時間内に終わらなければ、通信できていないとみなす */
const SEND_TIMEOUT_MS = 12000;

export default function App() {
  // Main Data States with localStorage fallback
  const [submissions, setSubmissions] = useState<IdeaSubmission[]>(() => {
    const saved = localStorage.getItem('yanai_submissions');
    let parsed = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    return parsed || INITIAL_SUBMISSIONS;
  });

  const [visionOptions, setVisionOptions] = useState<VisionOption[]>(() => {
    const saved = localStorage.getItem('yanai_vision_options');
    let parsed = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    return parsed || INITIAL_VISION_OPTIONS;
  });

  const [recruitmentPosts, setRecruitmentPosts] = useState<RecruitmentPost[]>(() => {
    const saved = localStorage.getItem('yanai_recruitment_posts');
    let parsed = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    return parsed || INITIAL_RECRUITMENT_POSTS;
  });

  const [workspaceTasks, setWorkspaceTasks] = useState<WorkspaceTask[]>(() => {
    const saved = localStorage.getItem('yanai_workspace_tasks');
    let parsed = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    return parsed || INITIAL_WORKSPACE_TASKS;
  });

  const [cmsArticles, setCmsArticles] = useState<CMSArticle[]>(() => {
    const saved = localStorage.getItem('yanai_cms_articles');
    let parsed = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    return parsed || INITIAL_CMS_ARTICLES;
  });

  const [members, setMembers] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem('yanai_team_members');
    let parsed = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    return parsed || INITIAL_TEAM_MEMBERS;
  });

  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('yanai_system_settings');
    let parsed: SystemSettings | null = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    if (!parsed) return INITIAL_SYSTEM_SETTINGS;
    return {
      ...parsed,
      customSectionTexts: migrateSectionTexts(parsed.customSectionTexts, INITIAL_SYSTEM_SETTINGS.customSectionTexts || {})
    };
  });

  useEffect(() => {
    localStorage.setItem('yanai_system_settings', JSON.stringify(systemSettings));
  }, [systemSettings]);


  const [pocProjects, setPocProjects] = useState<PocProject[]>(() => {
    const saved = localStorage.getItem('yanai_poc_projects');
    let parsed = null; try { parsed = saved ? JSON.parse(saved) : null; } catch(e) { parsed = null; }
    return parsed || INITIAL_POC_PROJECTS;
  });

  // UI Navigation, Role & Modal States
  const [currentRole, setCurrentRole] = useState<UserRole>('citizen');
  const [activeTab, setActiveTab] = useTabRoute();

  // この端末だけに残す記録
  const [myPosts, setMyPosts] = useLocalStorage<IdeaSubmission[]>('yanai_my_posts', []);
  const [litIds, setLitIds] = useLocalStorage<string[]>('yanai_lit_ids', []);
  const [votedVisionId, setVotedVisionId] = useLocalStorage<string | null>('yanai_voted_vision', null);

  // スプレッドシートに保存する投票と応募。応募数は募集の定員表示にも使う
  const sheet = useSheetRecords();
  const applicantsOf = (id: string) => sheet.counts?.applications[id] || 0;
  const postsWithApplicants = recruitmentPosts.map(p => ({ ...p, currentApplicants: p.currentApplicants + applicantsOf(p.id) }));

  // 市民向けの画面には、運営が承認した投稿だけを渡す
  const publicSubmissions = useMemo(() => submissions.filter(isPublic), [submissions]);
  const myPending = useMemo(
    () => myPosts.filter(p => !submissions.some(s => s.id === p.id && s.status !== 'pending')),
    [myPosts, submissions]
  );
  const seesAllSubmissions = currentRole === 'admin' || currentRole === 'workspace';
  
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [submitCoords, setSubmitCoords] = useState<{lat: number, lng: number, locationName: string} | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isWorkshopPopupOpen, setIsWorkshopPopupOpen] = useState(false);

  const [selectedDetailSubmission, setSelectedDetailSubmission] = useState<IdeaSubmission | null>(null);
  const [selectedDetailPocProject, setSelectedDetailPocProject] = useState<PocProject | null>(null);
  const [isPocEditorOpen, setIsPocEditorOpen] = useState(false);
  const [editingPocProject, setEditingPocProject] = useState<PocProject | null>(null);
  const [reportingPocProject, setReportingPocProject] = useState<PocProject | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Admin Frontend Inline & Section Text Editing States
  const [isInlineEditMode, setIsInlineEditMode] = useState(false);
  const [editingSectionModal, setEditingSectionModal] = useState<{ key: string; title: string } | null>(null);
  const [pendingCustomTexts, setPendingCustomTexts] = useState<Record<string, any>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  
  // Restore Auth Session & Handle URL Tokens on Mount
  useEffect(() => {
    // 1. 保存されたセッションの復元
    const session = getStoredAuthSession();
    if (session && session.role) {
      setCurrentRole(session.role);
    }

    // 2. URLクエリパラメータの解析（ディファクトスタンダードなメール認証フロー）
    const searchParams = new URLSearchParams(window.location.search);
    const verifyToken = searchParams.get('verify_token');
    const appId = searchParams.get('app_id');
    const inviteToken = searchParams.get('token');

    // パターンA: 権限申請のメール本人確認リンクをクリックした場合
    if (verifyToken && appId) {
      verifyEmailToken(verifyToken, appId).then((res) => {
        if (res.success) {
          showToast(`✅ ${res.application?.email} の本人確認が完了しました！管理者の承認をお待ちください。`);
        } else {
          showToast(`メール確認エラー: ${res.error || '無効なリンクです'}`);
        }
        // URLパラメータをクリア（見た目をスッキリ）
        window.history.replaceState({}, document.title, window.location.pathname);
      });
    }

    // パターンB: 管理者からの招待メールリンク（?token=YNA-xxxx）をクリックした場合
    if (inviteToken) {
      const res = verifyInvitationToken(inviteToken);
      if (res.success && res.session) {
        saveAuthSession(res.session);
        setCurrentRole(res.session.role);
        showToast(`✅ 招待認証に成功しました！「${res.session.name}」としてログインしました。`);
        if (res.session.role === 'admin') setActiveTab('admin');
        else if (res.session.role === 'workspace') setActiveTab('workspace');
        else if (res.session.role === 'recruiter') setActiveTab('recruiter_admin');

        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        showToast(`招待リンクエラー: ${res.error || '招待コードが無効または期限切れです'}`);
      }
    }
  }, []);

  // Firebase Data Subscription
  useEffect(() => {
    initializeDefaultData(INITIAL_SUBMISSIONS, INITIAL_VISION_OPTIONS).catch(err => {
      console.warn('Firestore initial data check failed:', err);
    });

    return subscribeToVisionOptions((data) => {
      if (data.length > 0) setVisionOptions(data);
    });
  }, []);

  // 承認前の投稿は、管理者と推進メンバーの画面にだけ読み込む
  useEffect(() => {
    return subscribeToSubmissions((data) => {
      if (data.length > 0) setSubmissions(data);
    }, { publicOnly: !seesAllSubmissions });
  }, [seesAllSubmissions]);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('yanai_submissions', JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem('yanai_vision_options', JSON.stringify(visionOptions));
  }, [visionOptions]);

  useEffect(() => {
    localStorage.setItem('yanai_workspace_tasks', JSON.stringify(workspaceTasks));
  }, [workspaceTasks]);

  useEffect(() => {
    localStorage.setItem('yanai_poc_projects', JSON.stringify(pocProjects));
  }, [pocProjects]);

  useEffect(() => {
    localStorage.setItem('yanai_system_settings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  useEffect(() => {
    localStorage.setItem('yanai_team_members', JSON.stringify(members));
  }, [members]);

  // 既存のモーダルを開いているあいだは、背面のスクロールを止め、Escで閉じる
  const isLegacyModalOpen = Boolean(selectedDetailPocProject) || isLoginModalOpen;
  useEffect(() => {
    if (!isLegacyModalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setSelectedDetailPocProject(null);
      setIsLoginModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isLegacyModalOpen]);

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdateMemberRole = (memberId: string, newRole: UserRole) => {
    setMembers(members.map(m => m.id === memberId ? { ...m, userRole: newRole } : m));
    showToast(`メンバー権限を「${newRole.toUpperCase()}」に変更しました`);
  };

  const handleUpdateMember = (updatedMember: TeamMember) => {
    setMembers(members.map(m => m.id === updatedMember.id ? updatedMember : m));
    showToast(`メンバー「${updatedMember.name}」の情報を更新しました`);
  };

  const handleAddMember = (newMem: Partial<TeamMember>) => {
    const member: TeamMember = {
      id: `mem-${Date.now()}`,
      name: newMem.name || '新規メンバー',
      role: newMem.role || 'ワーキンググループ担当',
      userRole: newMem.userRole || 'workspace',
      organization: newMem.organization || '柳井市役所 / 民間有志',
      departmentCategory: newMem.departmentCategory || 'city_gov',
      email: newMem.email || 'user@example.com',
      assignedWgs: newMem.assignedWgs || ['まちなか活性化WG'],
      status: 'online'
    };
    setMembers([...members, member]);
    showToast(`新メンバー「${member.name}」を追加しました`);
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers(members.filter(m => m.id !== memberId));
    showToast('メンバーを削除しました');
  };

  // Actions
  const handleOpenSubmitWithCoords = (lat: number, lng: number, locationName: string) => {
    setSubmitCoords({ lat, lng, locationName });
    setIsSubmitModalOpen(true);
  };
  /** 投稿を「確認待ち」で保存する。公開されるのは運営が承認したあと。 */
  const handleAddNewIdea = async (newIdea: Partial<IdeaSubmission>): Promise<boolean> => {
    const created: IdeaSubmission = {
      id: newIdea.id || `sub-${Date.now()}`,
      title: newIdea.title || '無題の市民提案',
      category: newIdea.category || 'value_creation',
      description: newIdea.description || '',
      authorName: newIdea.authorName || '市民有志',
      ageGroup: newIdea.ageGroup || '',
      residency: newIdea.residency || '',
      locationName: newIdea.locationName || '柳井市中心市街地',
      lat: newIdea.lat || 33.9678,
      lng: newIdea.lng || 132.1075,
      upvotes: 0,
      downvotes: 0,
      createdAt: new Date().toLocaleString('sv-SE').slice(0, 16),
      expectationScore: newIdea.expectationScore || 85,
      feasibilityScore: newIdea.feasibilityScore || 80,
      tags: newIdea.tags || ['市民投稿'],
      status: 'pending'
    };

    try {
      await Promise.race([
        saveSubmission(created),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), SEND_TIMEOUT_MS))
      ]);
    } catch (err) {
      console.error(err);
      return false;
    }
    setMyPosts(prev => [created, ...prev.filter(p => p.id !== created.id)]);
    showToast('届きました。運営の確認後に公開されます。');
    return true;
  };

  const handleUpdateSubmissionStatus = async (id: string, newStatus: IdeaSubmission['status']) => {
    const previous = submissions.find(s => s.id === id)?.status;
    const apply = (status: IdeaSubmission['status']) =>
      setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status } : s));
    apply(newStatus);
    try {
      await updateSubmissionInDb(id, { status: newStatus });
      showToast(`投稿を「${STATUS_LABEL[newStatus]}」に変更しました`);
    } catch (err) {
      console.error(err);
      if (previous) apply(previous);
      showToast('変更を保存できませんでした。通信を確認して、もう一度お試しください。');
    }
  };

  const addVote = (id: string, field: 'upvotes' | 'downvotes', amount: 1 | -1) => {
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, [field]: Math.max(0, (s[field] || 0) + amount) } : s));
    addSubmissionVote(id, field, amount).catch(err => console.warn('Firestore vote failed:', err));
  };

  /** 共感は1つの声に1人1回。もう一度押すと取り消す */
  const handleToggleLight = (id: string) => {
    const lit = litIds.includes(id);
    setLitIds(prev => lit ? prev.filter(x => x !== id) : [...prev, id]);
    addVote(id, 'upvotes', lit ? -1 : 1);
    showToast(lit ? 'あかりを消しました' : 'あかりを灯しました');
  };

  const handleMapVote = (id: string, type: 'up' | 'down') => {
    if (type === 'up') return handleToggleLight(id);
    addVote(id, 'downvotes', 1);
    showToast('ご意見を記録しました');
  };

  const handleVoteVision = async (vision: VisionOption): Promise<boolean> => {
    if (!sheet.counts) {
      setVotedVisionId(vision.id);
      showToast('この端末に投票を記録しました');
      return true;
    }
    const ok = await sheet.voteVision(vision);
    if (ok) showToast('投票を受け付けました');
    return ok;
  };

  const handleImportSubmissions = (newSubs: IdeaSubmission[]) => {
    setSubmissions(prev => [...newSubs, ...prev]);
    showToast(`ワークショップ付箋・資料から ${newSubs.length} 件のアイデアを取り込みました！`);
  };

  const handleImportTasks = (newTasks: WorkspaceTask[]) => {
    setWorkspaceTasks(prev => [...newTasks, ...prev]);
    showToast(`ワークショップから ${newTasks.length} 件のタスクをプロジェクトプールに追加しました！`);
  };

  const handleCreateRecruitmentPost = (newPost: Partial<RecruitmentPost>) => {
    const post: RecruitmentPost = {
      id: `rec-${Date.now()}`,
      title: newPost.title || '新規プロジェクト要員募集',
      category: newPost.category || 'support_crew',
      description: newPost.description || '',
      capacity: newPost.capacity || 10,
      currentApplicants: 0,
      status: 'recruiting',
      organizer: newPost.organizer || '柳井市まちなか共創ワーキンググループ',
      targetAudience: typeof newPost.targetAudience === 'string' ? newPost.targetAudience : '高校生・市民ボランティア',
      date: newPost.date || '2026-08-31',
      location: newPost.location || '柳井市白壁の町並み',
      tags: newPost.tags || ['サポーター募集']
    };
    setRecruitmentPosts([post, ...recruitmentPosts]);
    showToast('新規募集案件を公開しました');
  };

  const handleSavePocProject = (projectData: Partial<PocProject>) => {
    if (editingPocProject) {
      setPocProjects(pocProjects.map(p => p.id === editingPocProject.id ? { ...p, ...projectData, updatedAt: new Date().toISOString().split('T')[0] } as PocProject : p));
      showToast('実証プロジェクトを更新しました');
    } else {
      const newProj: PocProject = {
        id: `poc-${Date.now()}`,
        title: projectData.title || '新規実証プロジェクト',
        subtitle: projectData.subtitle || '柳井の未来をひらく実証実験',
        status: projectData.status || 'in_progress',
        category: projectData.category || 'まちなか回遊',
        workingGroupName: projectData.workingGroupName || '柳井市まちなか共創ワーキンググループ',
        eyecatchImage: projectData.eyecatchImage || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
        why: projectData.why || { vision: '白壁の町並みと駅前をつなぐ賑わい創出', backgroundChallenges: '回遊性の不足' },
        what: projectData.what || { planDescription: '実証実験の実施とデータ計測', period: '2026年9月〜10月', location: '柳井駅前・白壁エリア' },
        how: projectData.how || { hypothesis: '滞在スポットの設置により滞留時間が向上する', testMethods: ['人流センサー計測', 'アンケート調査'] },
        kpi: projectData.kpi || { quantitative: ['参加者数 100名以上'], qualitative: ['満足度80%以上'] },
        who: projectData.who || { leader: { name: 'プロジェクトリーダー', title: 'WG代表', organization: '市民有志', avatarUrl: '', comment: '' }, stakeholders: [], partnerOrganizations: [] },
        nextStep: projectData.nextStep || { nextPhase: '本計画への正式反映', roadmap: ['令和8年秋: 効果測定', '令和8年冬: 計画反映'] },
        recruitment: projectData.recruitment || { isRecruiting: true, targetRoles: ['サポーター'], capacity: 10, currentApplicants: 0 },
        likesCount: 1,
        updatedAt: new Date().toISOString().split('T')[0],
        tags: projectData.tags || ['実証実験']
      };
      setPocProjects([newProj, ...pocProjects]);
      showToast('新規実証プロジェクトを作成・公開しました');
    }
    setIsPocEditorOpen(false);
    setEditingPocProject(null);
  };

  const handleLikePocProject = (id: string) => {
    setPocProjects(pocProjects.map(p => p.id === id ? { ...p, likesCount: p.likesCount + 1 } : p));
    showToast('プロジェクトに応援の「いいね」を送りました！');
  };

  const handleCreateArticle = (newArt: Partial<CMSArticle>) => {
    const article: CMSArticle = {
      id: `cms-${Date.now()}`,
      title: newArt.title || '広報記事',
      category: newArt.category || 'committee_report',
      summary: newArt.summary || '',
      content: newArt.content || '',
      author: newArt.author || '柳井市役所 地域づくり推進課',
      publishedAt: newArt.publishedAt || new Date().toLocaleDateString('ja-JP'),
      isPublished: true
    };
    setCmsArticles([article, ...cmsArticles]);
    showToast('広報記事（CMS）を配信しました');
  };

  // Section Toggles from Admin
  const toggles = systemSettings?.frontendSectionToggles || {
    about: true,
    projects: true,
    vision: true,
    recruitment: true,
    submit_idea: true,
    citizen_dashboard: true
  };


  const handleDeleteSubmission = async (id: string) => {
    if (!window.confirm('この投稿を本当に削除してもよろしいですか？（この操作は取り消せません）')) return;
    try {
      setSubmissions(prev => prev.filter(s => s.id !== id));
      await deleteSubmissionFromDb(id);
    } catch (e) {
      console.error(e);
      alert('削除に失敗しました');
    }
  };


  // ==========================================
  // Admin Frontend Customization Handlers
  // ==========================================
  const handleToggleSection = (sectionKey: any) => {
    const currentVal = toggles[sectionKey as keyof typeof toggles] ?? true;
    const newToggles = { ...toggles, [sectionKey]: !currentVal };
    const updated = { ...systemSettings, frontendSectionToggles: newToggles };
    setSystemSettings(updated);
    showToast(`「${sectionKey}」を${!currentVal ? '【公開】' : '【非公開】'}に設定しました`);
  };

  const handleSaveSectionTexts = (sectionKey: string, updatedTexts: any) => {
    const existing = systemSettings.customSectionTexts || {};
    const updated = {
      ...systemSettings,
      customSectionTexts: {
        ...existing,
        [sectionKey]: {
          ...(existing[sectionKey] || {}),
          ...updatedTexts
        }
      }
    };
    setSystemSettings(updated);
    showToast(`「${sectionKey}」のテキストを保存・反映しました`);
  };

  const handleInlineChange = (sectionKey: string, field: string, value: string) => {
    setPendingCustomTexts(prev => ({
      ...prev,
      [sectionKey]: {
        ...(prev[sectionKey] || {}),
        [field]: value
      }
    }));
    setHasUnsavedChanges(true);
  };

  const handleSaveInlineChanges = () => {
    const existing = systemSettings.customSectionTexts || {};
    const merged = { ...existing };
    Object.keys(pendingCustomTexts).forEach(secKey => {
      merged[secKey] = {
        ...(merged[secKey] || {}),
        ...pendingCustomTexts[secKey]
      };
    });

    const updated = {
      ...systemSettings,
      customSectionTexts: merged
    };
    setSystemSettings(updated);
    setPendingCustomTexts({});
    setHasUnsavedChanges(false);
    showToast('編集したテキストを保存・反映しました');
  };

  const handleResetInlineChanges = () => {
    setPendingCustomTexts({});
    setHasUnsavedChanges(false);
    showToast('未保存のテキスト変更を破棄しました');
  };

  /** 管理者が編集した文言を、市民向けセクションへ渡す */
  const editable = (sectionKey: string) => ({
    texts: {
      ...INITIAL_SYSTEM_SETTINGS.customSectionTexts?.[sectionKey],
      ...systemSettings.customSectionTexts?.[sectionKey]
    },
    isInlineEditMode: isInlineEditMode && currentRole === 'admin',
    onInlineChange: (field: string, value: string) => handleInlineChange(sectionKey, field, value)
  });

  const openSubmitModal = () => setIsSubmitModalOpen(true);

  /** 市民向けセクション。トップの1区画としても、単独ページとしても使う */
  const renderCitizenSection = (key: string, page = false): React.ReactNode => {
    switch (key) {
      case 'hero':
        return (
          <HeroSection
            {...editable('hero')}
            onSubmitIdea={openSubmitModal}
            onViewVoices={() => {
              const voices = document.getElementById('voices');
              if (voices) voices.scrollIntoView({ behavior: 'smooth' });
              else setActiveTab('voices');
            }}
          />
        );
      case 'voices':
        return (
          <VoicesSection
            {...editable('voices')}
            page={page}
            submissions={publicSubmissions}
            myPending={myPending}
            litIds={litIds}
            onToggleLight={handleToggleLight}
            onSelect={setSelectedDetailSubmission}
            onShowAll={() => setActiveTab('voices')}
          />
        );
      case 'submit_idea':
        return page
          ? <IdeaSubmissionSection onSubmitIdea={handleAddNewIdea} />
          : <SubmitFlowSection {...editable('submit_idea')} onSubmitIdea={openSubmitModal} />;
      case 'projects':
        return (
          <PocProjectSection
            {...editable('projects')}
            page={page}
            projects={pocProjects}
            currentRole={currentRole}
            onSelectProject={setSelectedDetailPocProject}
            onOpenCreateProjectModal={() => {
              setEditingPocProject(null);
              setIsPocEditorOpen(true);
            }}
            onShowAll={() => setActiveTab('projects')}
          />
        );
      case 'vision':
        return (
          <VisionVoteSection
            {...editable('vision')}
            page={page}
            visionOptions={visionOptions}
            votedId={sheet.counts ? sheet.sentVisionId : votedVisionId}
            sheetVotes={sheet.counts?.visionVotes ?? null}
            onVoteVision={handleVoteVision}
          />
        );
      case 'town_map':
        return (
          <InteractiveTownMap
            {...editable('town_map')}
            submissions={publicSubmissions}
            onVote={handleMapVote}
            onSelectSubmissionForDetails={setSelectedDetailSubmission}
            onAddNewLocationIdea={openSubmitModal}
            onOpenSubmitWithCoords={handleOpenSubmitWithCoords}
          />
        );
      case 'recruitment':
        return (
          <RecruitmentSection
            {...editable('recruitment')}
            page={page}
            posts={postsWithApplicants}
            onApply={sheet.counts ? sheet.apply : undefined}
            isRecruiter={currentRole === 'recruiter' || currentRole === 'admin'}
            onOpenCreateModal={() => setActiveTab('recruiter_admin')}
          />
        );
      case 'citizen_dashboard':
        return (
          <CitizenDashboard
            {...editable('citizen_dashboard')}
            page={page}
            submissions={publicSubmissions}
            onSelect={setSelectedDetailSubmission}
          />
        );
      case 'about':
        return (
          <AboutSection
            {...editable('about')}
            page={page}
            onOpenSubmitModal={openSubmitModal}
            onNavigateToProjects={() => setActiveTab('projects')}
          />
        );
      case 'idobata':
        return (
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 lg:py-12">
            <IdobataArchiveSection
              customTexts={systemSettings.customSectionTexts?.idobata}
              onNavigateToProjects={() => setActiveTab('projects')}
              onNavigateToIdeas={() => setActiveTab('submit_idea')}
            />
          </div>
        );
      default:
        return null;
    }
  };

  const citizenPage = CITIZEN_PAGES.find(p => p.key === activeTab);
  const isCitizenView = activeTab === 'home' || Boolean(citizenPage);
  const isPageHidden = citizenPage ? !(toggles[citizenPage.key] ?? citizenPage.key !== 'idobata') : false;

  // Helper to wrap sections with Admin Controls
  const renderAdminWrapper = (sectionKey: string, title: string, content: React.ReactNode, isToggleable = true) => {
    const isVisible = isToggleable ? (toggles[sectionKey as keyof typeof toggles] ?? true) : true;
    
    // For non-admin (citizen, etc.), simply return null if hidden
    if (currentRole !== 'admin') {
      return isVisible ? content : null;
    }

    // Admin View with Prominent Header Controls
    return (
      <div className={`relative transition-all duration-300 rounded-3xl ${
        !isVisible 
          ? 'border-2 border-dashed border-rose-400/80 bg-rose-50/20 p-2 sm:p-4 my-4' 
          : 'border border-transparent'
      }`}>
        {/* Prominent Admin Section Header Bar */}
        <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl px-3.5 sm:px-4 py-2 sm:py-2.5 mb-3 sm:mb-4 flex flex-wrap items-center justify-between gap-2 shadow-md border border-slate-700/80">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span className="text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded bg-amber-500 text-slate-950">
              SECTION
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-100">
              {title}
            </span>
            <span className="text-slate-600">|</span>
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
              isVisible 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            }`}>
              {isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>{isVisible ? '公開中（市民に表示）' : '非公開（市民非表示）'}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Toggle Visibility Button */}
            {isToggleable && (
              <button 
                type="button"
                onClick={() => handleToggleSection(sectionKey)}
                className={`px-2.5 py-1 rounded-xl flex items-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                  isVisible 
                    ? 'bg-slate-800 hover:bg-rose-900/50 text-slate-200 hover:text-rose-200 border border-slate-700' 
                    : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black shadow-xs'
                }`}
                title={isVisible ? 'このセクションを非公開にする' : 'このセクションを公開する'}
              >
                {isVisible ? <><EyeOff className="w-3 h-3 text-rose-400"/> 非公開にする</> : <><Eye className="w-3 h-3 text-slate-950"/> 公開する</>}
              </button>
            )}

            {/* Edit Text Button (Opens Modal) */}
            <button 
              type="button"
              onClick={() => setEditingSectionModal({ key: sectionKey, title })}
              className="px-2.5 py-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1 text-xs font-bold shadow-xs transition-all cursor-pointer"
              title="このセクションのテキスト・文言を編集"
            >
              <Edit3 className="w-3 h-3"/>
              <span>文言編集</span>
            </button>
          </div>
        </div>

        {/* Notice Banner if Hidden */}
        {!isVisible && (
          <div className="mb-3 px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-800 text-xs font-bold flex items-center justify-between gap-2">
            <span>⚠️ このセクションは現在【非公開】に設定されています。一般市民（未ログイン時）には表示されません。</span>
            <button
              onClick={() => handleToggleSection(sectionKey)}
              className="text-[11px] underline hover:text-rose-950 cursor-pointer"
            >
              今すぐ公開に戻す
            </button>
          </div>
        )}

        {/* Section Content */}
        <div className={`transition-all duration-300 ${!isVisible ? 'opacity-60 grayscale-[20%]' : ''}`}>
          {content}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-900 selection:bg-blue-600 selection:text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 lg:bottom-6 right-6 z-[60] bg-slate-900/95 text-white px-4 sm:px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 text-xs sm:text-sm font-bold animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Edit Mode Toggle */}
      {currentRole === 'admin' && (
        <button
          onClick={() => {
            const isEditable = document.body.classList.contains('admin-edit-mode-active');
            if (isEditable) {
              document.querySelectorAll('h1, h2, h3, h4, p, li, span').forEach(el => el.removeAttribute('contenteditable'));
              document.body.classList.remove('admin-edit-mode-active');
              showToast('編集モードを終了しました');
            } else {
              document.querySelectorAll('h1, h2, h3, h4, p, li').forEach(el => {
                if (!el.closest('nav') && !el.closest('button')) {
                    el.setAttribute('contenteditable', 'true');
                }
              });
              document.body.classList.add('admin-edit-mode-active');
              showToast('ページ編集モードをONにしました。テキストをクリックして直接編集できます。');
            }
          }}
          className="fixed bottom-24 lg:bottom-6 left-6 z-50 bg-amber-500 hover:bg-amber-600 text-white px-4 py-3 rounded-full shadow-lg font-bold flex items-center gap-2 transition-transform hover:scale-105"
        >
          <span>✏️ ページ編集モード</span>
        </button>
      )}

      {/* 1. Global Navigation Bar */}
      <Navbar
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        systemSettings={systemSettings}
      />

      {/* Admin Frontend Control Bar (When logged in as admin and viewing Home) */}
      {currentRole === 'admin' && activeTab === 'home' && (
        <AdminFrontendToolbar
          systemSettings={systemSettings}
          onToggleSection={handleToggleSection}
          isInlineEditMode={isInlineEditMode}
          onToggleInlineEditMode={() => setIsInlineEditMode(!isInlineEditMode)}
          hasUnsavedChanges={hasUnsavedChanges}
          onSaveInlineChanges={handleSaveInlineChanges}
          onResetInlineChanges={handleResetInlineChanges}
          onOpenSectionTextEditor={(secKey, secTitle) => setEditingSectionModal({ key: secKey, title: secTitle })}
        />
      )}

      {/* 2-A. 市民向け画面（画面幅いっぱいに表示） */}
      {isCitizenView && (
        <main className="flex-1 w-full">
          {activeTab === 'home' && SITE_CONFIG.homeSectionOrder
            .filter(item => item.enabled)
            .map(item => (
              <React.Fragment key={item.id}>
                {renderAdminWrapper(item.id, item.name, renderCitizenSection(item.id))}
              </React.Fragment>
            ))}

          {citizenPage && isPageHidden && currentRole !== 'admin' && (
            <section className="ak">
              <div className="ak-w">
                <h1 className="ak-h">このページは、いま公開していません</h1>
                <button type="button" className="ak-btn" onClick={() => setActiveTab('home')}>トップへ戻る</button>
              </div>
            </section>
          )}

          {citizenPage && (!isPageHidden || currentRole === 'admin') && (
            <>
              {isPageHidden && (
                <div className="m-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-sm font-bold flex items-center justify-between gap-3">
                  <span>このページは現在【非公開】です。市民のメニューには表示されていません。</span>
                  <button
                    onClick={() => handleToggleSection(citizenPage.key)}
                    className="min-h-11 px-4 bg-amber-700 hover:bg-amber-800 text-white rounded-lg cursor-pointer"
                  >
                    公開する
                  </button>
                </div>
              )}
              {renderCitizenSection(citizenPage.key, true)}
              {(citizenPage.key === 'voices' || citizenPage.key === 'submit_idea') &&
                (toggles.town_map ?? true) && renderCitizenSection('town_map')}
            </>
          )}
        </main>
      )}

      {/* 2-B. 運営向け画面 */}
      {!isCitizenView && (
      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-10 space-y-8 sm:space-y-12">
          {/* TAB: matrix (Admin / Member restricted) */}
          {activeTab === 'matrix' && (
            currentRole !== 'admin' && currentRole !== 'workspace' ? (
              <AccessDeniedView
                requiredRole="workspace"
                title="２軸マトリックス分析へのアクセス制限"
                description="２軸マトリックス分析（AIスコアリング・優先度マッピング）は、推進メンバーおよび行政管理者の認証が必要です。"
                onOpenLoginModal={() => setIsLoginModalOpen(true)}
                onBackToHome={() => setActiveTab('home')}
              />
            ) : (
              <TwoAxisMatrixDashboard
                submissions={submissions}
                onUpdateCoordinates={(id, f, e) => {
                  setSubmissions(submissions.map(s => s.id === id ? { ...s, feasibilityScore: f, expectationScore: e } : s));
                }}
                onBatchAnalyze={() => {
                  showToast('夜間バッチAI分析（2軸マトリックス）を実行しました');
                }}
                isAnalyzing={false}
              />
            )
          )}

          {/* TAB: admin (Admin Role only) */}
          {activeTab === 'admin' && (
            currentRole !== 'admin' ? (
              <AccessDeniedView
                requiredRole="admin"
                title="管理者ポータルへのアクセス制限"
                description="管理者画面（市民提案承認・モデレーション・メンバー権限管理・サイト設定）は、統括管理者アカウントでのログインが必要です。"
                onOpenLoginModal={() => setIsLoginModalOpen(true)}
                onBackToHome={() => setActiveTab('home')}
              />
            ) : (
              <AdminModeration
                submissions={submissions}
                onUpdateStatus={handleUpdateSubmissionStatus}
                systemSettings={systemSettings}
                onUpdateSettings={setSystemSettings}
                cmsArticles={cmsArticles}
                onCreateArticle={handleCreateArticle}
                onOpenExportModal={() => setIsExportModalOpen(true)}
                members={members}
                onUpdateMemberRole={handleUpdateMemberRole}
                onUpdateMember={handleUpdateMember}
                onAddMember={handleAddMember}
                onDeleteMember={handleDeleteMember}
                onImportSubmissions={handleImportSubmissions}
                onImportTasks={handleImportTasks}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
              />
            )
          )}

          {/* TAB: workspace (Member / Admin restricted) */}
          {activeTab === 'workspace' && (
            currentRole !== 'admin' && currentRole !== 'workspace' ? (
              <AccessDeniedView
                requiredRole="workspace"
                title="共創ワークスペースへのアクセス制限"
                description="共創ワークスペース（カンバンタスク管理・進捗ロードマップ・部会カレンダー）は、推進メンバーまたは行政管理者のログインが必要です。"
                onOpenLoginModal={() => setIsLoginModalOpen(true)}
                onBackToHome={() => setActiveTab('home')}
              />
            ) : (
              <WorkspaceKanban
                tasks={workspaceTasks}
                submissions={submissions}
                currentRole={currentRole}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                onSwitchRole={(role) => setCurrentRole(role)}
                onUpdateTaskStage={(id, stage) => {
                  setWorkspaceTasks(workspaceTasks.map(t => t.id === id ? { ...t, stage } : t));
                  showToast('タスクのステージを更新しました');
                }}
                onUpdateTaskStatus={(id, stage) => {
                  setWorkspaceTasks(workspaceTasks.map(t => t.id === id ? { ...t, stage } : t));
                  showToast('タスクのステージを更新しました');
                }}
                onAddTask={(task) => {
                  const newTask: WorkspaceTask = {
                    id: `task-${Date.now()}`,
                    title: task.title || '新規タスク',
                    category: task.category || 'まちなか回遊',
                    stage: (task as any).stage || 'ideas_pool',
                    priority: task.priority || 'medium',
                    assignee: task.assignee || '市民ワーキンググループ',
                    dueDate: task.dueDate || '2026-09-15',
                    notes: task.notes || '',
                    linkedSubmissionId: task.linkedSubmissionId
                  };
                  setWorkspaceTasks([...workspaceTasks, newTask]);
                  showToast('新規タスクを追加しました');
                }}
                systemSettings={systemSettings}
                onUpdateSettings={setSystemSettings}
                cmsArticles={cmsArticles}
                onCreateArticle={handleCreateArticle}
                onOpenExportModal={() => setIsExportModalOpen(true)}
                members={members}
                onUpdateMemberRole={handleUpdateMemberRole}
                onAddMember={handleAddMember}
                onDeleteMember={handleDeleteMember}
                onUpdateSubmissionStatus={handleUpdateSubmissionStatus}
                recruitmentPosts={recruitmentPosts}
                onCreateRecruitmentPost={handleCreateRecruitmentPost}
                onImportSubmissions={handleImportSubmissions}
                onImportTasks={handleImportTasks}
              />
            )
          )}

          {/* TAB: recruiter_admin (Recruiter / Admin restricted) */}
          {activeTab === 'recruiter_admin' && (
            currentRole !== 'admin' && currentRole !== 'recruiter' ? (
              <AccessDeniedView
                requiredRole="recruiter"
                title="要員・募集管理画面へのアクセス制限"
                description="要員募集・ボランティア管理画面は、募集担当者または行政管理者のログインが必要です。"
                onOpenLoginModal={() => setIsLoginModalOpen(true)}
                onBackToHome={() => setActiveTab('home')}
              />
            ) : (
              <RecruitmentAdmin
                posts={postsWithApplicants}
                onCreatePost={handleCreateRecruitmentPost}
              />
            )
          )}

      </main>
      )}

      {/* 4. Footer with User-Requested Login Button */}
      <Footer
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        currentRole={currentRole}
        links={citizenMenu(toggles)}
        setActiveTab={setActiveTab}
        hasBottomNav={isCitizenView}
      />
      {isCitizenView && (
        <BottomNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenSubmitModal={openSubmitModal}
          toggles={toggles}
        />
      )}

        {/* Modals Container */}

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentRole={currentRole}
        onSelectRole={setCurrentRole}
        onNavigateToTab={setActiveTab}
        members={members}
        onLoginSuccess={(session) => {
          setCurrentRole(session.role);
          showToast(`「${session.name}」として認証ログインしました`);
        }}
      />

      {/* Idea Submission Modal */}
      <IdeaSubmissionModal
        isOpen={isSubmitModalOpen}
        onClose={() => {
          setIsSubmitModalOpen(false);
          setSubmitCoords(null);
        }}
        onSubmitIdea={handleAddNewIdea}
        pin={submitCoords}
      />

      {/* Idea Detail Modal */}
      {selectedDetailSubmission && (
        <IdeaDetailModal
          submission={submissions.find(s => s.id === selectedDetailSubmission.id) || selectedDetailSubmission}
          isLit={litIds.includes(selectedDetailSubmission.id)}
          onToggleLight={handleToggleLight}
          onClose={() => setSelectedDetailSubmission(null)}
        />
      )}

      {/* A3 Data Export & Spec Document Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        submissions={submissions}
        visionOptions={visionOptions}
        workspaceTasks={workspaceTasks}
        systemSettings={systemSettings}
        pocProjects={pocProjects}
      />

      {/* PoC Detail Modal */}
      {selectedDetailPocProject && (
        <PocProjectDetailModal
          isOpen={!!selectedDetailPocProject}
          project={{
            ...selectedDetailPocProject,
            recruitment: {
              ...selectedDetailPocProject.recruitment,
              currentApplicants: selectedDetailPocProject.recruitment.currentApplicants + applicantsOf(selectedDetailPocProject.id)
            }
          }}
          onApplyRecruitment={sheet.counts ? sheet.apply : undefined}
          onClose={() => setSelectedDetailPocProject(null)}
          onOpenEditor={() => {
            setEditingPocProject(selectedDetailPocProject);
            setIsPocEditorOpen(true);
            setSelectedDetailPocProject(null);
          }}
          onOpenReportWizard={() => {
            setReportingPocProject(selectedDetailPocProject);
            setSelectedDetailPocProject(null);
          }}
          currentRole={currentRole}
          onLikeProject={handleLikePocProject}
        />
      )}

      {/* PoC Editor Modal */}
      {isPocEditorOpen && (
        <PocProjectEditorModal
          isOpen={isPocEditorOpen}
          initialProject={editingPocProject}
          onClose={() => {
            setIsPocEditorOpen(false);
            setEditingPocProject(null);
          }}
          onSave={handleSavePocProject}
        />
      )}

      {/* PoC Report Wizard Modal */}
      {reportingPocProject && (
        <PocReportWizardModal
          isOpen={!!reportingPocProject}
          project={reportingPocProject}
          onClose={() => setReportingPocProject(null)}
          onSaveReport={(rep) => {
            showToast('実証実験レポートを作成しました');
            setReportingPocProject(null);
          }}
        />
      )}

      {/* Workshop Popup Modal */}
      {isWorkshopPopupOpen && (
        <WorkshopPopupModal
          isOpen={isWorkshopPopupOpen}
          onClose={() => setIsWorkshopPopupOpen(false)}
          onApply={() => {
            setIsWorkshopPopupOpen(false);
            setActiveTab('recruitment');
          }}
        />
      )}

      {/* Section Text Editor Modal (Admin Frontend Customization) */}
      {editingSectionModal && (
        <SectionTextEditorModal
          isOpen={!!editingSectionModal}
          onClose={() => setEditingSectionModal(null)}
          sectionKey={editingSectionModal.key}
          sectionTitle={editingSectionModal.title}
          initialTexts={systemSettings.customSectionTexts?.[editingSectionModal.key]}
          defaultTexts={INITIAL_SYSTEM_SETTINGS.customSectionTexts?.[editingSectionModal.key]}
          onSave={handleSaveSectionTexts}
        />
      )}

    </div>
  );
}
