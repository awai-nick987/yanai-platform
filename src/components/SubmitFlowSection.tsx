import React from 'react';
import { EditableTexts, SectionHeading } from './akari/SectionHeading';

const STEPS = [
  ['声を届ける', 'アイデアや困りごとを、場所とあわせて投稿します。運営が確認したあとに公開します。'],
  ['対話して選ぶ', '期待度と実現性を整理し、委員会とワークショップで話し合います。'],
  ['試して、計画へ', '実証プロジェクトで効果を確かめ、「まちなか夢プラン」に反映します。']
];

export const SubmitFlowSection: React.FC<EditableTexts & { onSubmitIdea: () => void }> = ({
  onSubmitIdea,
  ...editable
}) => (
  <section className="ak" id="flow">
    <div className="ak-w">
      <SectionHeading {...editable} />
      <ol className="ak-flow">
        {STEPS.map(([title, text]) => (
          <li key={title}>
            <h3 className="ak-h3">{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <button type="button" className="ak-btn" onClick={onSubmitIdea}>意見を投稿する</button>
    </div>
  </section>
);
