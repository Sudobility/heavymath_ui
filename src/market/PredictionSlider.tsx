import { Box, Input, Pressable, Text, cn } from '@sudobility/ui/components';
import { PercentTrack } from './PercentTrack';

export interface PredictionSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

const PRESETS = [0, 25, 50, 75, 100];

/**
 * Picks a prediction percentage: a track to press or drag, preset buttons
 * and a number field.
 */
export function PredictionSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
}: PredictionSliderProps) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));

  const handleSeek = (pct: number) => {
    if (disabled) return;
    onChange(clamp(Math.round(pct / step) * step));
  };

  const handleInputChange = (text: string) => {
    const newValue = parseInt(text, 10);
    if (!isNaN(newValue)) {
      onChange(clamp(newValue));
    }
  };

  const percentage = ((value - min) / (max - min)) * 100;

  // The colour follows the value: low, middle, high.
  const color =
    value <= 30 ? 'bg-destructive' : value <= 70 ? 'bg-warning' : 'bg-success';

  return (
    <Box className='space-y-3'>
      <PercentTrack
        percentage={percentage}
        onSeek={handleSeek}
        disabled={disabled}
        colorClassName={color}
      />

      {/* Value Display and Input */}
      <Box className='flex flex-row flex-wrap items-center justify-between gap-2'>
        <Box className='flex flex-row gap-2'>
          {PRESETS.map(preset => (
            <Pressable
              key={preset}
              onClick={() => !disabled && onChange(preset)}
              disabled={disabled}
              className={cn(
                'px-2 py-1 rounded transition-colors',
                value === preset ? 'bg-primary' : 'bg-muted hover:bg-muted/80'
              )}
            >
              <Text
                as='span'
                className={cn(
                  'text-xs',
                  value === preset
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground'
                )}
              >
                {preset}%
              </Text>
            </Pressable>
          ))}
        </Box>

        <Box className='flex flex-row items-center gap-1'>
          <Input
            type='number'
            inputMode='numeric'
            min={min}
            max={max}
            step={step}
            value={String(value)}
            onChange={e => handleInputChange(e.target.value)}
            disabled={disabled}
            className='w-16 h-auto px-2 py-1 text-center text-sm rounded border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50'
          />
          <Text as='span' className='text-sm text-muted-foreground'>
            %
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
