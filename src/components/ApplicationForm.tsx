import React, { useState } from 'react';
import { Application } from '../services/gasService';

interface ApplicationFormProps {
  postId: string;
  postTitle: string;
  roles?: string[];
  /** 保存できたら true を返す */
  onApply: (application: Application) => Promise<boolean>;
}

/** 募集とプロジェクトの両方で使う応募フォーム */
export const ApplicationForm: React.FC<ApplicationFormProps> = ({ postId, postTitle, roles = [], onApply }) => {
  const [requestId] = useState(() => `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState('');
  const [memo, setMemo] = useState('');
  const [error, setError] = useState('');
  const [state, setState] = useState<'input' | 'sending' | 'done'>('input');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return setError('お名前と連絡先を入力してください。');
    setError('');
    setState('sending');
    const ok = await onApply({ requestId, postId, postTitle, name: name.trim(), contact: contact.trim(), role, memo: memo.trim() });
    setState(ok ? 'done' : 'input');
    if (!ok) setError('送信できませんでした。通信を確認して、もう一度お送りください。入力した内容は残っています。');
  };

  if (state === 'done') {
    return (
      <div className="ak-notice" role="status">
        <strong>応募を受け付けました。</strong><br />運営が内容を確認し、ご連絡します。
      </div>
    );
  }

  return (
    <form className="ak-form" onSubmit={handleSubmit} onInput={() => setError('')} noValidate>
      <label className="ak-lab" htmlFor={`${postId}-name`}>お名前<span className="ak-req">必須</span></label>
      <input className="ak-f" id={`${postId}-name`} autoComplete="name" maxLength={60} value={name}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} />
      <label className="ak-lab" htmlFor={`${postId}-contact`}>連絡先（メールまたは電話番号）<span className="ak-req">必須</span></label>
      <input className="ak-f" id={`${postId}-contact`} maxLength={120} value={contact}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setContact(e.target.value)} />
      {roles.length > 0 && (
        <>
          <label className="ak-lab" htmlFor={`${postId}-role`}>希望する役割（任意）</label>
          <select className="ak-f" id={`${postId}-role`} value={role}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRole(e.target.value)}>
            <option value="">選択しない</option>
            {roles.map(r => <option key={r}>{r}</option>)}
          </select>
        </>
      )}
      <label className="ak-lab" htmlFor={`${postId}-memo`}>参加できる日時や質問（任意）</label>
      <textarea className="ak-f" id={`${postId}-memo`} maxLength={500} style={{ minHeight: 90 }} value={memo}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMemo(e.target.value)} />
      <p className="ak-note" style={{ marginTop: 10 }}>お名前と連絡先は、運営からのご連絡に使います。サイトには表示されません。</p>
      <p className="ak-err" role="alert">{error}</p>
      <button type="submit" className="ak-btn" disabled={state === 'sending'}>
        {state === 'sending' ? '送っています…' : '応募する'}
      </button>
    </form>
  );
};
