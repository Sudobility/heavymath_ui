import { UI_PLATFORM } from '@sudobility/ui';
import { DateTimePicker, Input } from '@sudobility/ui/components';
import { FIELD_CLASS } from './parts';

export interface DeadlineFieldProps {
  /** Local date and time as `YYYY-MM-DDTHH:mm`, or `''` for none yet. */
  value: string;
  onChange: (value: string) => void;
  /** What the picker shows on React Native while there is no value. */
  fallback: Date;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** A date as the local `YYYY-MM-DDTHH:mm` a `datetime-local` field holds. */
export function toLocalDateTime(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * A market's deadline. The web has the browser's own date-and-time field;
 * React Native has none, so it shows the shared picker.
 */
export function DeadlineField({
  value,
  onChange,
  fallback,
}: DeadlineFieldProps) {
  if (UI_PLATFORM === 'web') {
    return (
      <Input
        type='datetime-local'
        value={value}
        onChange={e => onChange(e.target.value)}
        className={FIELD_CLASS}
      />
    );
  }
  const date = value ? new Date(value) : fallback;
  return (
    <DateTimePicker
      value={isNaN(date.getTime()) ? fallback : date}
      onChange={next => onChange(toLocalDateTime(next))}
    />
  );
}
