import type { MarketStatus } from '@sudobility/heavymath_indexer_client';
import { Text, cn } from '@sudobility/ui/components';
import { useTexts } from '../host';

export interface MarketStatusBadgeProps {
  status: MarketStatus;
  size?: 'sm' | 'md';
}

/** A market's status as a coloured pill. */
export function MarketStatusBadge({
  status,
  size = 'sm',
}: MarketStatusBadgeProps) {
  const texts = useTexts();

  const statusConfig: Record<string, { label: string; className: string }> = {
    Active: {
      label: texts.status.active,
      className: 'bg-success/10 text-success border-success/20',
    },
    Locked: {
      label: texts.status.locked,
      className: 'bg-warning/10 text-warning border-warning/20',
    },
    Resolved: {
      label: texts.status.resolved,
      className: 'bg-primary/10 text-primary border-primary/20',
    },
    Cancelled: {
      label: texts.status.cancelled,
      className: 'bg-muted text-muted-foreground border-border',
    },
    Abandoned: {
      label: texts.status.abandoned,
      className: 'bg-destructive/10 text-destructive border-destructive/20',
    },
  };

  const config = statusConfig[status] || statusConfig.Active;

  return (
    <Text
      as='span'
      className={cn(
        'inline-flex items-center rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        config.className
      )}
    >
      {config.label}
    </Text>
  );
}
