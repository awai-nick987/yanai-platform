import React, { useState } from 'react';
import { VisionOption } from '../types';
import { AkariDialog } from './akari/AkariDialog';
import { EditableTexts, SectionHeading } from './akari/SectionHeading';
import { Art } from './akari/artwork';
import { Kpi } from './akari/Kpi';
import { visionArt, visionName } from '../utils/citizen';

interface VisionVoteSectionProps extends EditableTexts {
  visionOptions: VisionOption[];
  votedId: string | null;
  onVoteVision: (id: string) => void;
  page?: boolean;
}

export const VisionVoteSection: React.FC<VisionVoteSectionProps> = ({
  visionOptions,
  votedId,
  onVoteVision,
  page,
  ...editable
}) => {
  const [openId, setOpenId] = useState<string | null>(null);
  // 投票の保存先ができるまでは、この端末の1票を表示にだけ足す
  const votes = (v: VisionOption) => v.votes + (v.id === votedId ? 1 : 0);
  const total = visionOptions.reduce((sum, v) => sum + votes(v), 0);
  const percent = (v: VisionOption) => (total ? (votes(v) / total) * 100 : 100 / visionOptions.length);
  const openIndex = visionOptions.findIndex(v => v.id === openId);
  const open = visionOptions[openIndex];

  return (
    <section className="ak ak-vote" id="vision">
      <div className="ak-w">
        <SectionHeading {...editable} page={page} />
        <div className="ak-vs">
          {visionOptions.map((v, i) => {
            const { name, intro } = visionName(v);
            return (
              <button
                key={v.id}
                type="button"
                className="ak-v"
                style={{ '--p': percent(v) } as React.CSSProperties}
                onClick={() => setOpenId(v.id)}
              >
                <Art kind={visionArt(i)} />
                <span>
                  <em>{Math.round(percent(v))}%</em>
                  <strong>{name}</strong>
                  {v.id === votedId ? '投票しました' : intro}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {open && (
        <AkariDialog title="ビジョン投票" onClose={() => setOpenId(null)}>
          <Art kind={visionArt(openIndex)} />
          <h3 className="ak-ttl">{open.title}</h3>
          <p>{open.description}</p>
          {open.keyProjects?.length > 0 && (
            <p className="ak-row" style={{ gap: 8 }}>
              {open.keyProjects.map(k => <span key={k} className="ak-tag">{k}</span>)}
            </p>
          )}
          {votedId ? (
            <>
              <h4 className="ak-h4">{votedId === open.id ? 'この案に投票しました' : '投票は1人1回です'}</h4>
              {visionOptions.map(v => (
                <Kpi key={v.id} label={visionName(v).name} value={`${votes(v)}票・${Math.round(percent(v))}%`} percent={percent(v)} />
              ))}
            </>
          ) : (
            <button type="button" className="ak-btn" onClick={() => onVoteVision(open.id)}>この案に投票</button>
          )}
          <p className="ak-note" style={{ marginTop: 14 }}>
            投票はいま、お使いの端末にだけ記録されます。全員の票をまとめて集計する仕組みは準備中です。
          </p>
        </AkariDialog>
      )}
    </section>
  );
};
