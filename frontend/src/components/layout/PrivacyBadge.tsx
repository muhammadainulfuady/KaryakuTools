import type { ToolPrivacyMode } from '../../data/toolsCatalog';
import { Badge, type BadgeVariant } from '../ui/Badge';

export interface PrivacyBadgeProps {
  mode: ToolPrivacyMode;
  className?: string;
}

const PRIVACY_CONFIG: Record<
  ToolPrivacyMode,
  { label: string; icon: string; variant: BadgeVariant }
> = {
  browser: {
    label: 'Diproses di Browser',
    icon: 'bx-shield-quarter',
    variant: 'browser',
  },
  server: {
    label: 'Diproses di Server (Tanpa Simpan File)',
    icon: 'bx-server',
    variant: 'server',
  },
  public: {
    label: 'Tersimpan Publik (Tanpa Login)',
    icon: 'bx-link',
    variant: 'neutral',
  },
};

export function PrivacyBadge({ mode, className }: PrivacyBadgeProps) {
  const cfg = PRIVACY_CONFIG[mode];
  return (
    <Badge variant={cfg.variant} icon={cfg.icon} className={className}>
      {cfg.label}
    </Badge>
  );
}
