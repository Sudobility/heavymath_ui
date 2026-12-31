import type { ReactNode } from 'react';
import { Box, Pressable, Text, cn } from '@sudobility/ui/components';
import { AnimatedCollapse } from '../common/AnimatedCollapse';
import { Icon, useTexts } from '../host';

/** Shown instead of a form when the Dealer NFT lacks the sport's permission. */
export function NoPermissionNotice() {
  const texts = useTexts();
  return (
    <Box className='rounded-lg border border-dashed border-warning/40 bg-warning/5 p-4'>
      <Text className='text-sm text-warning'>{texts.dealer.noPermission}</Text>
    </Box>
  );
}

export interface CreateMarketPanelProps {
  /** The header's text; `leading` goes before it (a team logo). */
  title: string;
  leading?: ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** The dashed panel a create-market form opens in. */
export function CreateMarketPanel({
  title,
  leading,
  isExpanded,
  onToggle,
  children,
}: CreateMarketPanelProps) {
  return (
    <Box className='rounded-lg border border-dashed border-primary/40 bg-primary/5'>
      <Pressable
        onClick={onToggle}
        aria-label={title}
        className='w-full flex flex-row items-center justify-between p-4 text-left'
      >
        <Box className='flex flex-row items-center gap-2'>
          <Text as='span' className='text-lg font-semibold text-primary'>
            +
          </Text>
          {leading}
          <Text as='span' className='text-base font-medium'>
            {title}
          </Text>
        </Box>
        <Icon
          name='chevronDown'
          className={cn(
            'w-5 h-5 text-muted-foreground transition-transform',
            isExpanded && 'rotate-180'
          )}
        />
      </Pressable>

      <AnimatedCollapse open={isExpanded}>{children}</AnimatedCollapse>
    </Box>
  );
}

/** The primary button at the end of a create-market form. */
export function CreateButton({
  onClick,
  disabled,
  isPending,
  className,
}: {
  onClick: () => void;
  disabled: boolean;
  isPending: boolean;
  className?: string;
}) {
  const texts = useTexts();
  return (
    <Pressable
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'md:w-auto py-2.5 rounded-lg bg-primary items-center hover:bg-primary/90 transition-colors whitespace-nowrap',
        className
      )}
    >
      <Text as='span' className='text-sm font-medium text-primary-foreground'>
        {isPending ? texts.markets.creating : texts.markets.create}
      </Text>
    </Pressable>
  );
}

/** "Label: value" on a muted strip, previewing the market being made. */
export function MarketPreview({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Box className={cn('p-2.5 rounded-lg bg-muted/50', className)}>
      <Text className='text-sm'>
        <Text as='span' className='text-sm text-muted-foreground'>
          {label}{' '}
        </Text>
        <Text as='span' className='text-sm font-medium'>
          {children}
        </Text>
      </Text>
    </Box>
  );
}
