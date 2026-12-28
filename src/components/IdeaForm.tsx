import React, { useState } from 'react';
import { IdeaSubmission } from '../types';
import { AGE_OPTIONS, AREAS, CATEGORIES, RESIDENCY_OPTIONS } from '../utils/citizen';

export interface PinnedLocation {
  lat: number;
  lng: number;
  locationName: string;
}

interface IdeaFormProps {
  /** 地図で指定した位置。指定があるときは場所の選択より優先する */
  pin?: PinnedLocation | null;
  /** 送信できたら true を返す。false のときは下書きを残して再送できるようにする */
  onSubmitIdea: (idea: Partial<IdeaSubmission>) => Promise<boolean>;
  onDone: () => void;
}

interface Draft {
  id: string;
  description: string;
  category: string;
  area: string;
  place: string;
  ageGroup: string;
  residency: string;
  authorName: string;
}

const DRAFT_KEY = 'yanai_idea_draft';
const TITLE_LENGTH = 32;

const emptyDraft = (): Draft => ({
  // 送信をやり直しても二重に登録されないよう、下書きの時点で番号を決めておく
  id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  description: '',
  category: '',
  area: '',
  place: '',
  ageGroup: '',
  residency: '',
  authorName: ''
});

const loadDraft = (): Draft => {
  try {
    return { ...emptyDraft(), ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') };
  } catch {
    return emptyDraft();
  }
};

const Chips: React.FC<{
  name: string;
  options: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
}> = ({ name, options, value, onChange }) => (
  <div className="ak-chips">
    {Object.entries(options).map(([key, label]) => (
      <label key={key}>
        <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} />
        <span>{label}</span>
      </label>
    ))}
  </div>
);

const AREA_NAMES = Object.fromEntries(Object.entries(AREAS).map(([key, a]) => [key, a.name]));

/** 1画面に1つずつ聞く、3ステップの投稿フォーム */
export const IdeaForm: React.FC<IdeaFormProps> = ({ pin, onSubmitIdea, onDone }) => {
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const update = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    setError('');
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // 保存できない環境でも入力は続けられる
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const description = draft.description.trim();
    if (step === 1 && !description) return setError('ひとことでも大丈夫です。入力してください。');
    if (step === 2 && !draft.category) return setError('いちばん近いものを1つ選んでください。');
    if (step < 3) return setStep(step + 1);
    if (!draft.ageGroup || !draft.residency) return setError('年代とかかわりを選んでください。');

    const firstLine = description.split('\n')[0];
    const area = AREAS[draft.area];
    setSending(true);
    const ok = await onSubmitIdea({
      id: draft.id,
      title: firstLine.length > TITLE_LENGTH ? `${firstLine.slice(0, TITLE_LENGTH - 1)}…` : firstLine,
      description,
      category: draft.category,
      ageGroup: draft.ageGroup,
      residency: draft.residency,
      authorName: draft.authorName.trim() || '市民有志',
      locationName: draft.place.trim() || (pin ? pin.locationName || '地図で指定した場所' : area?.name || ''),
      lat: pin?.lat ?? area?.lat,
      lng: pin?.lng ?? area?.lng
    });
    setSending(false);
    if (!ok) return setError('送信できませんでした。通信を確認して、もう一度お送りください。入力した内容は残っています。');
    sessionStorage.removeItem(DRAFT_KEY);
    setDraft(emptyDraft());
    setStep(1);
    onDone();
  };

  return (
    <form className="ak-form" onSubmit={handleSubmit}>
      <div className="ak-steps" role="img" aria-label={`3ステップ中${step}`}>
        {[1, 2, 3].map(n => <i key={n} className={n <= step ? 'on' : ''} />)}
      </div>

      {step === 1 && (
        <>
          <label className="ak-ttl" style={{ display: 'block' }} htmlFor="idea-description">まちなかに、何があったらうれしいですか？</label>
          <textarea
            className="ak-f"
            id="idea-description"
            maxLength={400}
            value={draft.description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ description: e.target.value })}
            placeholder="例：駅前に、電車を待つあいだ座れる日陰がほしい"
          />
          <p className="ak-note">困りごとでも大丈夫です。お名前や電話番号など、個人がわかる情報は書かないでください。</p>
        </>
      )}

      {step === 2 && (
        <>
          <fieldset>
            <legend>どんな提案ですか？<span className="ak-req">必須</span></legend>
            <Chips name="category" options={CATEGORIES} value={draft.category} onChange={category => update({ category })} />
          </fieldset>
          {pin ? (
            <p className="ak-notice">地図で指定した位置に登録します。</p>
          ) : (
            <fieldset>
              <legend>場所はどのあたりですか？（任意）</legend>
              <Chips name="area" options={AREA_NAMES} value={draft.area} onChange={area => update({ area })} />
            </fieldset>
          )}
          <label className="ak-lab" htmlFor="idea-place">場所の呼び名（任意）</label>
          <input
            className="ak-f"
            id="idea-place"
            maxLength={40}
            value={draft.place}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ place: e.target.value })}
            placeholder="例：駅前ロータリー、川沿いのベンチ"
          />
        </>
      )}

      {step === 3 && (
        <>
          <fieldset>
            <legend>年代<span className="ak-req">必須</span></legend>
            <Chips name="age" options={AGE_OPTIONS} value={draft.ageGroup} onChange={ageGroup => update({ ageGroup })} />
          </fieldset>
          <fieldset>
            <legend>柳井とのかかわり<span className="ak-req">必須</span></legend>
            <Chips name="residency" options={RESIDENCY_OPTIONS} value={draft.residency} onChange={residency => update({ residency })} />
          </fieldset>
          <label className="ak-lab" htmlFor="idea-author">ニックネーム（任意・公開されます）</label>
          <input
            className="ak-f"
            id="idea-author"
            maxLength={20}
            value={draft.authorName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ authorName: e.target.value })}
            placeholder="空欄なら「市民有志」と表示します"
          />
          <p className="ak-note" style={{ marginTop: 14 }}>送った内容は、運営が確認したあとに公開されます。</p>
        </>
      )}

      <p className="ak-err" role="alert">{error}</p>
      <div className="ak-row" style={{ justifyContent: 'space-between' }}>
        {step > 1 ? (
          <button type="button" className="ak-btn sub" disabled={sending} onClick={() => { setError(''); setStep(step - 1); }}>もどる</button>
        ) : <span />}
        <button type="submit" className="ak-btn" disabled={sending}>
          {step < 3 ? 'つぎへ' : sending ? '送っています…' : 'この内容で送る'}
        </button>
      </div>
    </form>
  );
};
