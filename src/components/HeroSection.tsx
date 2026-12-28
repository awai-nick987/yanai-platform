import React, { useEffect, useRef, useState } from 'react';
import { Editable, EditableTexts } from './akari/SectionHeading';

interface HeroSectionProps extends EditableTexts {
  onSubmitIdea: () => void;
  onViewVoices: () => void;
}

/** 映像の先頭からこの秒数までが「昼→夜」。残りは夜から昼へ戻る部分 */
const DUSK_SECONDS = 6;

/** のれん1枚に収まる長さ（7文字前後）に題名を分ける */
const toNoren = (title: string): string[] =>
  title
    .split(/\n|(?<=、)/)
    .map(s => s.trim())
    .filter(Boolean)
    .flatMap(s => s.match(/.{1,8}/gu) || [])
    .slice(0, 4);

export const HeroSection: React.FC<HeroSectionProps> = ({ onSubmitIdea, onViewVoices, ...editable }) => {
  const { texts, isInlineEditMode } = editable;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    // 動きを減らす設定の端末では自動再生しない
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    videoRef.current?.play().catch(() => undefined);
  }, []);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video && !video.paused) setTime(Math.min(100, (video.currentTime / DUSK_SECONDS) * 100));
  };

  const handleScrub = (value: number) => {
    setTime(value);
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = (value / 100) * DUSK_SECONDS;
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => undefined);
    else video.pause();
  };

  const title = texts.title || '';

  return (
    <section className="ak ak-hero" id="top">
      <video
        ref={videoRef}
        src="/media/yanai-hero.mp4"
        poster="/media/yanai-day.jpg"
        muted
        loop
        playsInline
        preload="auto"
        aria-label="白壁の町並みに日が暮れ、金魚ちょうちんが順に灯るイメージ映像"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
      />
      {!isInlineEditMode && (
        <h1 className="ak-noren" aria-label={title.replace(/\n/g, '')}>
          {toNoren(title).map((line, i) => (
            <span key={i} aria-hidden="true">{line}</span>
          ))}
        </h1>
      )}
      <div className="ak-hc">
        <div>
          {isInlineEditMode && <Editable {...editable} as="h1" field="title" className="ak-h" />}
          <p>
            {isInlineEditMode ? null : `${texts.subtitle || ''}${texts.description || ''}`}
          </p>
          {isInlineEditMode && (
            <>
              <Editable {...editable} field="subtitle" />
              <Editable {...editable} field="description" />
            </>
          )}
          <div className="ak-row">
            <button type="button" className="ak-btn" onClick={onSubmitIdea}>
              {texts.ctaText1 || '意見を投稿する'}
            </button>
            <button type="button" className="ak-btn white" onClick={onViewVoices}>
              {texts.ctaText2 || 'みんなの声を見る'}
            </button>
          </div>
        </div>
        <div className="ak-sky">
          <label htmlFor="hero-time">
            <span>昼</span>
            <span>指で日を暮れさせる</span>
            <span>夜</span>
          </label>
          <input
            type="range"
            id="hero-time"
            min={0}
            max={100}
            value={time}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleScrub(Number(e.target.value))}
            aria-label="映像の時刻。左が昼、右が夜"
          />
          <button type="button" onClick={togglePlay}>{playing ? '動画を止める' : '動画を再生'}</button>
        </div>
      </div>
    </section>
  );
};
