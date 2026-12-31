/**
 * Small pieces shared by the areas. Built only from
 * `@sudobility/ui/components`, so they render on web and React Native.
 */
import type { ReactNode } from 'react';
import { Box, Text, cn } from '@sudobility/ui/components';

/** A form field's label, above the field. */
export function FieldLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Text
      as='label'
      className={cn('block text-sm font-medium mb-1', className)}
    >
      {children}
    </Text>
  );
}

/** The pulsing placeholder of something still loading. */
export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <Box className={cn('animate-pulse bg-muted rounded', className)}>
      {null}
    </Box>
  );
}

/** The text field look the forms share. */
export const FIELD_CLASS =
  'w-full h-auto px-3 py-2 rounded-lg border border-input bg-card text-sm';
