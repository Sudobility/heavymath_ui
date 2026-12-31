import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { AnimatedCollapse, FavoriteStar } from '../src';
import {
  AVATAR_HUE_CLASSES,
  avatarColorClass,
} from '../src/common/avatarColors';
import { DeadlineField, toLocalDateTime } from '../src/common/DeadlineField';
import { renderWithHost } from './render';

describe('FavoriteStar', () => {
  it('toggles, and keeps the press from an enclosing card', () => {
    const onToggle = vi.fn();
    const onCard = vi.fn();
    renderWithHost(
      <div onClick={onCard}>
        <FavoriteStar favorited={false} onToggle={onToggle} />
      </div>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Add to favorites' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onCard).not.toHaveBeenCalled();
  });

  it('names the action by state and takes custom labels', () => {
    const { rerender } = renderWithHost(
      <FavoriteStar favorited onToggle={() => {}} />
    );
    expect(
      screen.getByRole('button', { name: 'Remove from favorites' })
    ).toHaveAttribute('title', 'Remove from favorites');
    rerender(
      <FavoriteStar favorited onToggle={() => {}} removeLabel='Unstar' />
    );
    expect(screen.getByRole('button', { name: 'Unstar' })).toBeInTheDocument();
  });

  it('shows a count above zero only', () => {
    const { rerender } = renderWithHost(
      <FavoriteStar favorited onToggle={() => {}} count={12} />
    );
    expect(screen.getByText('12')).toHaveClass('text-warning');
    rerender(<FavoriteStar favorited onToggle={() => {}} count={0} />);
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('does not toggle while loading or disabled', () => {
    const onToggle = vi.fn();
    const { rerender } = renderWithHost(
      <FavoriteStar favorited={false} onToggle={onToggle} isLoading />
    );
    expect(screen.getByRole('button')).toBeDisabled();
    rerender(<FavoriteStar favorited={false} onToggle={onToggle} disabled />);
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).not.toHaveBeenCalled();
  });

  it('draws the icons the host passes', () => {
    renderWithHost(<FavoriteStar favorited onToggle={() => {}} />, {
      icons: { favoriteSolid: () => <span data-testid='host-star' /> },
    });
    expect(screen.getByTestId('host-star')).toBeInTheDocument();
  });
});

describe('AnimatedCollapse', () => {
  it('keeps its content mounted and animates the row height on the web', () => {
    const { rerender, container } = renderWithHost(
      <AnimatedCollapse open={false}>
        <span>inside</span>
      </AnimatedCollapse>
    );
    expect(screen.getByText('inside')).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('grid-rows-[0fr]');
    rerender(
      <AnimatedCollapse open>
        <span>inside</span>
      </AnimatedCollapse>
    );
    expect(container.firstElementChild).toHaveClass('grid-rows-[1fr]');
  });
});

describe('avatar colours', () => {
  it('has a class for every hue, written out for Tailwind', () => {
    expect(AVATAR_HUE_CLASSES).toHaveLength(360);
    expect(AVATAR_HUE_CLASSES[200]).toBe('bg-[hsl(200,65%,55%)]');
  });

  it('derives the hue from the address as before', () => {
    const address = '0x1234567890abcdef1234567890abcdef12345678';
    const hue = parseInt(address.slice(2, 8), 16) % 360;
    expect(avatarColorClass(address)).toBe(`bg-[hsl(${hue},65%,55%)]`);
    expect(avatarColorClass('nonsense')).toBe(AVATAR_HUE_CLASSES[0]);
  });
});

describe('DeadlineField', () => {
  it('formats a date as a datetime-local value', () => {
    expect(toLocalDateTime(new Date(2027, 0, 5, 9, 7))).toBe(
      '2027-01-05T09:07'
    );
  });

  it('is the browser date-and-time field on the web', () => {
    const onChange = vi.fn();
    const { container } = renderWithHost(
      <DeadlineField
        value='2027-01-05T09:07'
        onChange={onChange}
        fallback={new Date()}
      />
    );
    const input = container.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('datetime-local');
    expect(input.value).toBe('2027-01-05T09:07');
    fireEvent.change(input, { target: { value: '2027-02-01T10:00' } });
    expect(onChange).toHaveBeenCalledWith('2027-02-01T10:00');
  });
});
