import React, { useState } from 'react';
import { IdeaSubmission } from '../types';
import { getSurveyConfig } from '../services/surveySyncService';
import { IdeaForm } from './IdeaForm';

interface IdeaSubmissionSectionProps {
  onSubmitIdea: (idea: Partial<IdeaSubmission>) => Promise<boolean>;
}

/** 「意見投稿」ページ。Googleフォームが設定されていれば、そちらでも回答できる */
export const IdeaSubmissionSection: React.FC<IdeaSubmissionSectionProps> = ({ onSubmitIdea }) => {
  const survey = getSurveyConfig();
  const [mode, setMode] = useState<'web' | 'google_form'>(survey.embedUrl ? 'google_form' : 'web');
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="ak" id="submit-idea">
      <div className="ak-w" style={{ maxWidth: 780 }}>
        <h1 className="ak-h">あなたの声を、聞かせてください</h1>
        <p className="ak-lead">「あったらいいな」も「ここを直してほしい」も歓迎です。3つの質問に答えるだけで送れます。</p>

        {survey.embedUrl && (
          <div className="ak-filter" role="group" aria-label="回答の方法">
            <button type="button" aria-pressed={mode === 'google_form'} onClick={() => setMode('google_form')}
              style={mode === 'google_form' ? { background: 'var(--ak-ai)', color: '#fff' } : undefined}>
              Googleフォームで回答
            </button>
            <button type="button" aria-pressed={mode === 'web'} onClick={() => setMode('web')}
              style={mode === 'web' ? { background: 'var(--ak-ai)', color: '#fff' } : undefined}>
              このサイトから投稿
            </button>
          </div>
        )}

        {mode === 'google_form' && survey.embedUrl ? (
          <>
            <p>
              <a href={survey.formUrl || survey.embedUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                フォームを別の画面で開く
              </a>
            </p>
            <iframe src={survey.embedUrl} title="まちなか意見投稿 Googleフォーム" style={{ width: '100%', height: 850, border: 0 }} />
          </>
        ) : submitted ? (
          <div role="status">
            <h2 className="ak-ttl">届きました。ありがとうございます。</h2>
            <p>運営が内容を確認したあとに公開します。確認が終わるまでは、この端末の「みんなの声」にだけ「運営が確認中」と表示されます。</p>
            <p style={{ marginTop: 20 }}>
              <button type="button" className="ak-btn" onClick={() => setSubmitted(false)}>もうひとつ投稿する</button>
            </p>
          </div>
        ) : (
          <IdeaForm onSubmitIdea={onSubmitIdea} onDone={() => setSubmitted(true)} />
        )}
      </div>
    </section>
  );
};
