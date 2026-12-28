import { useEffect, useState } from 'react';
import { VisionOption } from '../types';
import { Application, SheetCounts, fetchSheetCounts, saveApplication, saveVisionVote } from '../services/gasService';
import { useLocalStorage } from './useLocalStorage';

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * スプレッドシートに保存する投票と応募、公開中の募集。
 * つながらないあいだ counts は null で、画面は「準備中」の案内のままにする。
 */
export const useSheetRecords = () => {
  const [counts, setCounts] = useState<SheetCounts | null>(null);
  const [voterId] = useLocalStorage('yanai_voter_id', newId());
  // 保存機能ができる前の投票（yanai_voted_vision）は運営に届いていないため、引き継がない
  const [sentVisionId, setSentVisionId] = useLocalStorage<string | null>('yanai_sent_vision', null);

  useEffect(() => {
    fetchSheetCounts().then(setCounts);
  }, []);

  const addCount = (kind: 'visionVotes' | 'applications', id: string) =>
    setCounts(prev => prev && { ...prev, [kind]: { ...prev[kind], [id]: (prev[kind][id] || 0) + 1 } });

  const voteVision = async (vision: VisionOption): Promise<boolean> => {
    const ok = await saveVisionVote(vision.id, vision.title, voterId);
    if (ok) {
      setSentVisionId(vision.id);
      addCount('visionVotes', vision.id);
    }
    return ok;
  };

  const apply = async (application: Application): Promise<boolean> => {
    const ok = await saveApplication(application);
    if (ok) addCount('applications', application.postId);
    return ok;
  };

  return { counts, sentVisionId, voteVision, apply };
};
