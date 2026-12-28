import type { ToolPrivacyMode } from '../../data/toolsCatalog';
import { PrivacyBadge } from './PrivacyBadge';

export interface ToolHeaderProps {
  title: string;
  description: string;
  privacyMode?: ToolPrivacyMode;
}

export function ToolHeader({ title, description, privacyMode }: ToolHeaderProps) {
  return (
    <header className="flex flex-col gap-2.5 pb-5 border-b border-[var(--border-default)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{title}</h1>
        {privacyMode && <PrivacyBadge mode={privacyMode} />}
      </div>
      <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify max-w-2xl m-0">
        {description}
      </p>
    </header>
  );
}
