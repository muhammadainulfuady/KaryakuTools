import type { ToolPrivacyMode } from '../../data/toolsCatalog';
import { useLanguage } from '../../i18n';
import { Badge, type BadgeVariant } from '../ui/Badge';

export interface PrivacyBadgeProps {
  mode: ToolPrivacyMode;
  className?: string;
}

const PRIVACY_META: Record<
  ToolPrivacyMode,
  { icon: string; variant: BadgeVariant }
> = {
  browser: {
    icon: 'bx-shield-quarter',
    variant: 'browser',
  },
  server: {
    icon: 'bx-check-shield',
    variant: 'server',
  },
  public: {
    icon: 'bx-link',
    variant: 'neutral',
  },
};

export function PrivacyBadge({ mode, className }: PrivacyBadgeProps) {
  const { t } = useLanguage();
  const meta = PRIVACY_META[mode];
  return (
    <Badge variant={meta.variant} icon={meta.icon} className={className}>
      {t.privacyBadge[mode]}
    </Badge>
  );
}
