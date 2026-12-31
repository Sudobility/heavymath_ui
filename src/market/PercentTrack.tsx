import { useState } from 'react';
import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  DragSurface,
  cn,
  type DragPoint,
} from '@sudobility/ui/components';

export interface PercentTrackProps {
  /** How much of the track is filled, 0-100. */
  percentage: number;
  /**
   * Called with the position pressed or dragged to, as a percentage of the
   * track's width (0-100).
   */
  onSeek: (percentage: number) => void;
  disabled?: boolean;
  /** The colour class of the fill and the thumb (a theme token). */
  colorClassName: string;
}

const THUMB = 20;

/**
 * The drag track of `PredictionSlider`: press or drag to seek. The drag is
 * the contract's `DragSurface` (pointer capture on the web, the responder
 * system on React Native); the track's width comes from `onResize`.
 */
export function PercentTrack({
  percentage,
  onSeek,
  disabled = false,
  colorClassName,
}: PercentTrackProps) {
  const [width, setWidth] = useState(0);
  const web = UI_PLATFORM === 'web';
  const clamped = Math.max(0, Math.min(100, percentage));
  const shown = web ? percentage : clamped;

  const seek = (point: DragPoint) => {
    if (disabled || width <= 0) return;
    onSeek(Math.max(0, Math.min(100, (point.x / width) * 100)));
  };

  return (
    <Box
      onResize={size => setWidth(size.width)}
      // Screen readers on React Native get the track as a slider with its
      // value; the web's number field beside it carries the value there.
      role={web ? undefined : 'slider'}
      aria-label={web ? undefined : `${Math.round(clamped)}%`}
    >
      <DragSurface
        onDragStart={seek}
        onDragMove={seek}
        disabled={disabled}
        className={cn(
          'relative h-3 rounded-full bg-muted',
          web ? 'cursor-pointer' : 'justify-center',
          disabled && (web ? 'opacity-50 cursor-not-allowed' : 'opacity-50')
        )}
      >
        <Box
          className={cn(
            'absolute left-0 top-0 rounded-full',
            web ? 'h-full transition-none' : 'h-3',
            colorClassName
          )}
          dynamicStyle={{ width: `${shown}%` }}
        >
          {null}
        </Box>
        <Box
          className={cn(
            'absolute w-5 h-5 rounded-full border-2 border-background shadow-md',
            web && 'top-1/2 -translate-y-1/2 -translate-x-1/2 transition-none',
            web && !disabled && 'hover:scale-110',
            colorClassName
          )}
          // React Native places the thumb in points: a percentage `left`
          // cannot be shifted back by half the thumb there.
          dynamicStyle={{
            left: web ? `${shown}%` : (width * clamped) / 100 - THUMB / 2,
          }}
        >
          {null}
        </Box>
      </DragSurface>
    </Box>
  );
}
