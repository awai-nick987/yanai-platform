import { useCallback, useEffect, useRef, useState } from 'react';
import { CITIZEN_PAGES, SITE_CONFIG } from '../config/siteConfig';

const STAFF_TABS = ['matrix', 'admin', 'workspace', 'recruiter_admin'];
const TABS = ['home', ...CITIZEN_PAGES.map(p => p.key as string), ...STAFF_TABS];

const readTab = () => {
  const tab = window.location.hash.replace(/^#\/?/, '');
  return TABS.includes(tab) ? tab : 'home';
};

/**
 * 表示中の画面をURL（#/projects など）と同期する。
 * 画面ごとに共有・ブックマークでき、ブラウザの「戻る」も使える。
 */
export const useTabRoute = () => {
  const [tab, setTab] = useState(readTab);
  const isFirst = useRef(true);

  useEffect(() => {
    const onHashChange = () => setTab(readTab());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const label = CITIZEN_PAGES.find(p => p.key === tab)?.label;
    document.title = label ? `${label} | ${SITE_CONFIG.meta.siteTitle}` : SITE_CONFIG.meta.siteTitle;
    if (isFirst.current) isFirst.current = false;
    else window.scrollTo(0, 0);
  }, [tab]);

  const navigate = useCallback((next: string) => {
    if (next === readTab()) {
      setTab(next);
      window.scrollTo(0, 0);
      return;
    }
    window.location.hash = next === 'home' ? '/' : `/${next}`;
    setTab(next);
  }, []);

  return [tab, navigate] as const;
};
