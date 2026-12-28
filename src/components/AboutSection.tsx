import React from 'react';
import { EditableTexts, SectionHeading } from './akari/SectionHeading';

interface AboutSectionProps extends EditableTexts {
  onOpenSubmitModal: () => void;
  onNavigateToProjects: () => void;
  page?: boolean;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  onOpenSubmitModal,
  onNavigateToProjects,
  page,
  ...editable
}) => (
  <section className="ak ak-pj" id="about">
    <div className="ak-w">
      <SectionHeading {...editable} page={page} />
      <div style={{ maxWidth: '44em' }}>
        <h3 className="ak-h3">歴史と景観を守り、賑わいを取り戻す</h3>
        <p>金魚ちょうちんや白壁の景観を未来に継承しながら、空き店舗や古民家を、若者向けのカフェや仕事場、夜の賑わいの場として活かします。</p>
        <h3 className="ak-h3" style={{ marginTop: 32 }}>世代を越えて、住む人が主役になる</h3>
        <p>高校生の探究活動や、子育て世代、シニアの声を反映します。ワークショップとこのサイトの両方から参加できます。</p>
        <h3 className="ak-h3" style={{ marginTop: 32 }}>声を、社会実験につなげる</h3>
        <p>実現の見込みが高い提案は実証プロジェクトとして試し、効果を確かめてから計画に組み込みます。</p>
      </div>
      <p style={{ margin: '32px 0 24px' }}>柳井市 都市計画課・地域づくり推進課・商工観光課　令和8年度〜令和17年度 推進計画</p>
      <div className="ak-row">
        <button type="button" className="ak-btn" onClick={onOpenSubmitModal}>意見を投稿する</button>
        <button type="button" className="ak-btn sub" onClick={onNavigateToProjects}>プロジェクトを見る</button>
      </div>
    </div>
  </section>
);
