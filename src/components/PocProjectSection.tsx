import React, { useState } from 'react';
import { PocProject, UserRole } from '../types';
import { EditableTexts, SectionHeading } from './akari/SectionHeading';
import { Art } from './akari/artwork';
import { Kpi } from './akari/Kpi';
import { PROJECT_STATUS, projectArt } from '../utils/citizen';

interface PocProjectSectionProps extends EditableTexts {
  projects: PocProject[];
  currentRole: UserRole;
  onSelectProject: (project: PocProject) => void;
  onOpenCreateProjectModal: () => void;
  onShowAll?: () => void;
  page?: boolean;
}

const HOME_LIMIT = 3;

export const PocProjectSection: React.FC<PocProjectSectionProps> = ({
  projects,
  currentRole,
  onSelectProject,
  onOpenCreateProjectModal,
  onShowAll,
  page,
  ...editable
}) => {
  const [status, setStatus] = useState('');
  const visible = currentRole === 'admin' ? projects : projects.filter(p => !p.isHidden);
  const filtered = visible.filter(p => !status || p.status === status);
  const [first, ...rest] = page ? filtered : filtered.slice(0, HOME_LIMIT);
  const statuses = Object.keys(PROJECT_STATUS).filter(s => visible.some(p => p.status === s));

  return (
    <section className="ak ak-pj" id="projects">
      <div className="ak-w">
        <SectionHeading {...editable} page={page} />
        {page && (
          <div className="ak-row" style={{ justifyContent: 'space-between', marginBottom: 20 }}>
            <label className="ak-row">
              <span>状態</span>
              <select className="ak-f" style={{ width: 'auto' }} value={status} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatus(e.target.value)}>
                <option value="">すべて</option>
                {statuses.map(s => <option key={s} value={s}>{PROJECT_STATUS[s as PocProject['status']]}</option>)}
              </select>
            </label>
            {currentRole !== 'citizen' && (
              <button type="button" className="ak-btn sub" onClick={onOpenCreateProjectModal}>プロジェクトを追加</button>
            )}
          </div>
        )}

        {first ? (
          <button type="button" className="ak-p1" onClick={() => onSelectProject(first)}>
            <span><span className="im" /></span>
            <span className="tx">
              <span className="ak-tag">{PROJECT_STATUS[first.status]}</span>
              <strong>{first.title}</strong>
              {first.subtitle}
              {(first.kpi?.quantitativeMetrics || []).map(k => (
                <Kpi
                  key={k.id}
                  label={k.name}
                  value={`${k.currentValue.toLocaleString()}${k.unit} / 目標${k.targetValue.toLocaleString()}${k.unit}`}
                  percent={k.targetValue ? (k.currentValue / k.targetValue) * 100 : 0}
                />
              ))}
            </span>
          </button>
        ) : (
          <p>いま公開しているプロジェクトはありません。</p>
        )}

        {rest.length > 0 && (
          <div className="ak-p2s">
            {rest.map(p => (
              <button key={p.id} type="button" className="ak-p2" onClick={() => onSelectProject(p)}>
                <Art kind={projectArt(p)} />
                <span>
                  <span className="ak-tag">{PROJECT_STATUS[p.status]}</span>
                  <strong>{p.title}</strong>
                  {p.subtitle}
                </span>
              </button>
            ))}
          </div>
        )}

        {!page && onShowAll && visible.length > HOME_LIMIT && (
          <p style={{ marginTop: 24 }}>
            <button type="button" className="ak-btn sub" onClick={onShowAll}>すべてのプロジェクトを見る</button>
          </p>
        )}
      </div>
    </section>
  );
};
