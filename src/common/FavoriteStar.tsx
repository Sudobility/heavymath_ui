import {
  Pressable,
  Text,
  cn,
  type UiPointerEvent,
} from '@sudobility/ui/components';
import { Icon, useTexts } from '../host';

export interface FavoriteStarProps {
  favorited: boolean;
  onToggle: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Total favorite count across all users. Hidden when 0 or undefined. */
  count?: number;
  /** Accessible label when favorited */
  removeLabel?: string;
  /** Accessible label when not favorited */
  addLabel?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

const buttonSizeClasses = {
  sm: 'p-1',
  md: 'p-1.5',
  lg: 'p-2',
};

const countSizeClasses = {
  sm: 'text-[10px]',
  md: 'text-xs',
  lg: 'text-sm',
};

/** A star that marks a favourite, with the number of people who starred it. */
export function FavoriteStar({
  favorited,
  onToggle,
  isLoading = false,
  disabled = false,
  className = '',
  size = 'md',
  count,
  removeLabel,
  addLabel,
}: FavoriteStarProps) {
  const texts = useTexts();
  const label = favorited
    ? (removeLabel ?? texts.favorites.remove)
    : (addLabel ?? texts.favorites.add);

  // The star often sits inside a card that is itself a link.
  const handleClick = (e: UiPointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading && !disabled) {
      onToggle();
    }
  };

  const showCount = count !== undefined && count > 0;

  return (
    <Pressable
      onClick={handleClick}
      disabled={disabled || isLoading}
      aria-label={label}
      title={label}
      className={cn(
        buttonSizeClasses[size],
        'rounded-full transition-all duration-200 hover:bg-warning/10 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 inline-flex flex-row items-center gap-0.5',
        className
      )}
    >
      <Icon
        name={favorited ? 'favoriteSolid' : 'favorite'}
        className={cn(
          sizeClasses[size],
          isLoading && 'animate-pulse',
          favorited
            ? 'text-warning fill-warning'
            : 'text-muted-foreground hover:text-warning',
          'transition-colors duration-200'
        )}
      />
      {showCount ? (
        <Text
          as='span'
          className={cn(
            countSizeClasses[size],
            'font-medium tabular-nums',
            favorited ? 'text-warning' : 'text-muted-foreground'
          )}
        >
          {count}
        </Text>
      ) : null}
    </Pressable>
  );
}
