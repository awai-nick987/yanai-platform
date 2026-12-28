import React from 'react';
import { SectionTextContent } from '../../types';

/** 管理者が文言を編集できるセクション共通のプロパティ */
export interface EditableTexts {
  texts: SectionTextContent;
  isInlineEditMode?: boolean;
  onInlineChange?: (field: string, value: string) => void;
}

interface EditableProps extends EditableTexts {
  as?: 'h1' | 'h2' | 'p';
  field: keyof SectionTextContent;
  className?: string;
  /** 表示用に加工した文言。編集中は元の文言を表示する */
  display?: string;
}

export const Editable: React.FC<EditableProps> = ({
  as: Tag = 'p',
  field,
  className,
  display,
  texts,
  isInlineEditMode,
  onInlineChange
}) => {
  const value = String(texts[field] || '');
  if (isInlineEditMode && onInlineChange) {
    return (
      <Tag
        className={className}
        contentEditable
        suppressContentEditableWarning
        onBlur={(e: React.FocusEvent<HTMLElement>) => {
          const next = e.currentTarget.innerText.trim();
          if (next !== value) onInlineChange(field, next);
        }}
      >
        {value}
      </Tag>
    );
  }
  return value ? <Tag className={className}>{display ?? value}</Tag> : null;
};

interface SectionHeadingProps extends EditableTexts {
  /** 単独ページで表示するときは見出しをh1にする */
  page?: boolean;
  title?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({ page, title, ...rest }) => (
  <>
    <Editable {...rest} as={page ? 'h1' : 'h2'} field="title" className="ak-h" display={title} />
    <Editable {...rest} field="subtitle" className="ak-lead" />
  </>
);
