import type { ReactNode } from 'react';
import { UI_PLATFORM } from '@sudobility/ui';
import { Box } from '@sudobility/ui/components';

export interface AnimatedCollapseProps {
  open: boolean;
  children: ReactNode;
}

/**
 * Content that opens and closes. On the web the height animates (a grid row
 * going from `0fr` to `1fr`, 200 ms); React Native has no grid layout, so
 * the content is simply there or not.
 */
export function AnimatedCollapse({ open, children }: AnimatedCollapseProps) {
  if (UI_PLATFORM !== 'web') return open ? <Box>{children}</Box> : null;
  return (
    <Box
      className={
        open
          ? 'grid overflow-hidden transition-[grid-template-rows] duration-200 ease-in-out grid-rows-[1fr]'
          : 'grid overflow-hidden transition-[grid-template-rows] duration-200 ease-in-out grid-rows-[0fr]'
      }
    >
      <Box className='min-h-0'>{children}</Box>
    </Box>
  );
}
