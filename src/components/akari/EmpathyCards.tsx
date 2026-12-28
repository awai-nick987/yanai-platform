import React, { useEffect, useRef, useState } from 'react';
import { IdeaSubmission } from '../../types';
import { categoryArt, categoryLabel } from '../../utils/citizen';
import { Art, Lantern } from './artwork';

interface EmpathyCardsProps {
  submissions: IdeaSubmission[];
  litIds: string[];
  onToggleLight: (id: string) => void;
}

const SWIPE_DISTANCE = 80;
const FLING_MS = 380;

/** 右へ払うと「灯す」、左へ払うと「つぎ」。下のボタンでも同じ操作ができる。 */
export const EmpathyCards: React.FC<EmpathyCardsProps> = ({ submissions, litIds, onToggleLight }) => {
  const [order, setOrder] = useState<string[]>([]);
  const [dragX, setDragX] = useState<number | null>(null);
  const [fling, setFling] = useState<'light' | 'next' | null>(null);
  const startX = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  // 承認・却下で公開中の一覧が変わっても、めくった順番は保つ
  const ids = submissions.map(s => s.id).join('|');
  useEffect(() => {
    const current = ids.split('|');
    setOrder(prev => [...prev.filter(id => current.includes(id)), ...current.filter(id => !prev.includes(id))]);
  }, [ids]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const cards = order
    .slice(0, 3)
    .map(id => submissions.find(s => s.id === id))
    .filter((s): s is IdeaSubmission => Boolean(s));
  const litCount = submissions.filter(s => litIds.includes(s.id)).length;

  const advance = (action: 'light' | 'next') => {
    const top = cards[0];
    if (!top || fling) return;
    setFling(action);
    if (action === 'light' && !litIds.includes(top.id)) onToggleLight(top.id);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(() => {
      setOrder(prev => [...prev.slice(1), prev[0]]);
      setFling(null);
      setDragX(null);
    }, calm ? 0 : FLING_MS);
  };

  const topStyle = (): React.CSSProperties => {
    if (fling === 'light') return { transform: 'translate(70%, -90%) rotate(18deg) scale(.5)', opacity: 0 };
    if (fling === 'next') return { transform: 'translate(-130%, 10px) rotate(-18deg)', opacity: 0 };
    if (dragX !== null) return { transform: `translateX(${dragX}px) rotate(${dragX / 18}deg)` };
    return {};
  };

  const endDrag = (cancelled: boolean) => {
    if (dragX === null || fling) return;
    if (!cancelled && Math.abs(dragX) > SWIPE_DISTANCE) advance(dragX > 0 ? 'light' : 'next');
    else setDragX(null);
  };

  return (
    <div className="ak-deck">
      <div>
        <h2 className="ak-h sm">{'この声に、\nあかりを灯しますか？'}</h2>
        <p>共感したら右へ、つぎの声は左へ。カードを払うだけで参加できます。</p>
        <p role="status">{litCount > 0 ? `あなたが灯したあかり：${litCount}` : ''}</p>
        <div className="ak-lit" aria-hidden="true">
          {Array.from({ length: Math.min(litCount, 12) }, (_, i) => <Lantern key={i} />)}
        </div>
      </div>
      <div>
        <div className="ak-stack">
          {cards.map((s, n) => {
            const isTop = n === 0;
            const lit = litIds.includes(s.id);
            return (
              <div
                key={s.id}
                className={`ak-card ${isTop && dragX !== null && !fling ? 'drag' : ''}`}
                aria-hidden={!isTop}
                style={{
                  zIndex: 3 - n,
                  transform: `translateY(${n * 12}px) scale(${1 - n * 0.04}) rotate(${n ? (n % 2 ? 2 : -2) : 0}deg)`,
                  ...(isTop ? topStyle() : {})
                }}
                onPointerDown={(e: React.PointerEvent<HTMLDivElement>) => {
                  if (!isTop || fling) return;
                  startX.current = e.clientX;
                  setDragX(0);
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e: React.PointerEvent<HTMLDivElement>) => {
                  if (isTop && dragX !== null && !fling) setDragX(e.clientX - startX.current);
                }}
                onPointerUp={() => isTop && endDrag(false)}
                onPointerCancel={() => isTop && endDrag(true)}
              >
                {isTop && (
                  <>
                    <u style={{ opacity: fling === 'light' ? 1 : Math.max(0, (dragX || 0) / 90) }}>灯す</u>
                    <u className="next" style={{ opacity: fling === 'next' ? 1 : Math.max(0, -(dragX || 0) / 90) }}>つぎ</u>
                  </>
                )}
                <Art kind={categoryArt(s.category)} />
                <span>{categoryLabel(s.category)}</span>
                <strong>{s.title}</strong>
                <p>{s.description}</p>
                <small>{s.locationName}　{s.upvotes}の共感{lit ? '・灯しました' : ''}</small>
              </div>
            );
          })}
        </div>
        <div className="ak-deck-btns">
          <button type="button" className="ak-btn sub" onClick={() => advance('next')}>つぎの声</button>
          <button type="button" className="ak-btn" onClick={() => advance('light')}>あかりを灯す</button>
        </div>
      </div>
    </div>
  );
};
