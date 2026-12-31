import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  ConditionType,
  encodeConditionData,
  encodeOracleId,
} from '@sudobility/heavymath_lib';
import {
  MarketCard,
  MarketList,
  MarketStatusBadge,
  PredictionSlider,
  SportPredictionCard,
} from '../src';
import { PercentTrack } from '../src/market/PercentTrack';
import { market } from './fixtures';
import { renderWithHost } from './render';

const onClaimWinnings = vi.fn();
const onClaimRefund = vi.fn();
const claims = { onClaimWinnings, onClaimRefund };

beforeEach(() => {
  onClaimWinnings.mockReset().mockResolvedValue(undefined);
  onClaimRefund.mockReset().mockResolvedValue(undefined);
});

describe('MarketStatusBadge', () => {
  it('labels each status in its theme colour', () => {
    const { rerender } = renderWithHost(<MarketStatusBadge status='Active' />);
    expect(screen.getByText(/^Active/)).toHaveClass('text-success');
    rerender(<MarketStatusBadge status='Locked' size='md' />);
    expect(screen.getByText(/^Locked/)).toHaveClass('text-warning', 'text-sm');
    rerender(<MarketStatusBadge status='Abandoned' />);
    expect(screen.getByText('Abandoned')).toHaveClass('text-destructive');
  });

  it('takes its labels from the host texts', () => {
    renderWithHost(<MarketStatusBadge status='Resolved' />, {
      texts: { status: { resolved: 'Entschieden' } },
    });
    expect(screen.getByText('Entschieden')).toBeInTheDocument();
  });
});

describe('MarketCard', () => {
  it('shows the market and links to its page', () => {
    const navigate = vi.fn();
    renderWithHost(<MarketCard market={market()} />, {
      href: path => `/en${path}`,
      navigate,
    });
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/en/markets/11155111-7');
    expect(screen.getByText('Arsenal wins vs Chelsea')).toBeInTheDocument();
    expect(screen.getByText('Premier League, 3 May 2027')).toBeInTheDocument();
    expect(screen.getByText('Sports')).toBeInTheDocument();
    expect(screen.getByText('Soccer')).toBeInTheDocument();
    expect(
      screen.getByText(/Dealer: 0x1234\s*\.\.\.\s*5678/)
    ).toBeInTheDocument();
    expect(screen.getByText('Open for predictions')).toBeInTheDocument();

    fireEvent.click(link);
    expect(navigate).toHaveBeenCalledWith('/markets/11155111-7');
  });

  it('leaves a modified click to the link itself', () => {
    const navigate = vi.fn();
    renderWithHost(<MarketCard market={market()} />, { navigate });
    fireEvent.click(screen.getByRole('link'), { metaKey: true });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('hides the categories on request and the open hint when not active', () => {
    renderWithHost(
      <MarketCard market={market({ status: 'Locked' })} showCategory={false} />
    );
    expect(screen.queryByText('Sports')).not.toBeInTheDocument();
    expect(screen.queryByText('Open for predictions')).not.toBeInTheDocument();
  });

  it('tags a score or tournament condition', () => {
    const conditionData = encodeConditionData({
      type: ConditionType.Tournament,
      teamId: 42,
      expectation: true,
    });
    renderWithHost(<MarketCard market={market({ conditionData })} />);
    expect(screen.getByText('Tournament')).toBeInTheDocument();
  });
});

describe('MarketList', () => {
  it('lists the markets', () => {
    renderWithHost(
      <MarketList markets={[market(), market({ id: '11155111-8' })]} />
    );
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('has an empty state and a loading state', () => {
    const { rerender, container } = renderWithHost(<MarketList markets={[]} />);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'No markets found'
    );
    rerender(<MarketList markets={[]} isLoading />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(6);
  });
});

describe('PredictionSlider', () => {
  it('sets a preset and marks the current one', () => {
    const onChange = vi.fn();
    renderWithHost(<PredictionSlider value={50} onChange={onChange} />);
    expect(screen.getByRole('button', { name: '50%' })).toHaveClass(
      'bg-primary'
    );
    fireEvent.click(screen.getByRole('button', { name: '75%' }));
    expect(onChange).toHaveBeenCalledWith(75);
  });

  it('clamps what is typed', () => {
    const onChange = vi.fn();
    renderWithHost(<PredictionSlider value={50} onChange={onChange} />);
    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '250' } });
    expect(onChange).toHaveBeenLastCalledWith(100);
    fireEvent.change(input, { target: { value: '33' } });
    expect(onChange).toHaveBeenLastCalledWith(33);
  });

  it('colours the track by value with theme tokens', () => {
    const { container, rerender } = renderWithHost(
      <PredictionSlider value={20} onChange={() => {}} />
    );
    expect(container.querySelector('.bg-destructive')).not.toBeNull();
    rerender(<PredictionSlider value={50} onChange={() => {}} />);
    expect(container.querySelector('.bg-warning')).not.toBeNull();
    rerender(<PredictionSlider value={90} onChange={() => {}} />);
    expect(container.querySelector('.bg-success')).not.toBeNull();
  });

  it('does nothing when disabled', () => {
    const onChange = vi.fn();
    renderWithHost(
      <PredictionSlider value={50} onChange={onChange} disabled />
    );
    fireEvent.click(screen.getByRole('button', { name: '75%' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('spinbutton')).toBeDisabled();
  });

  it('bounds the number field', () => {
    renderWithHost(
      <PredictionSlider value={50} onChange={() => {}} min={10} max={90} />
    );
    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('min', '10');
    expect(input).toHaveAttribute('max', '90');
    expect(input).toHaveAttribute('step', '1');
  });
});

describe('PercentTrack', () => {
  function setup(disabled = false) {
    const onSeek = vi.fn();
    // jsdom lays nothing out: the track is 200px wide, 100px from the left.
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({
        left: 100,
        width: 200,
        top: 0,
        height: 12,
      } as DOMRect);
    const { container } = render(
      <PercentTrack
        percentage={40}
        onSeek={onSeek}
        disabled={disabled}
        colorClassName='bg-warning'
      />
    );
    const track = container.firstElementChild?.firstElementChild as HTMLElement;
    return { onSeek, track, rect };
  }

  afterEach(() => vi.restoreAllMocks());

  it('places the fill and the thumb at the percentage', () => {
    const { track } = setup();
    const [fill, thumb] = Array.from(track.children) as HTMLElement[];
    expect(fill.style.width).toBe('40%');
    expect(fill).toHaveClass('bg-warning');
    expect(thumb.style.left).toBe('40%');
    expect(thumb).toHaveClass('bg-warning');
  });

  it('seeks to where it is pressed, clamped to the track', () => {
    const { onSeek, track } = setup();
    fireEvent.pointerDown(track, { clientX: 150, pointerId: 1 });
    expect(onSeek).toHaveBeenLastCalledWith(25);
    fireEvent.pointerUp(track, { clientX: 150, pointerId: 1 });
    fireEvent.pointerDown(track, { clientX: 900, pointerId: 1 });
    expect(onSeek).toHaveBeenLastCalledWith(100);
    fireEvent.pointerUp(track, { clientX: 900, pointerId: 1 });
    fireEvent.pointerDown(track, { clientX: 0, pointerId: 1 });
    expect(onSeek).toHaveBeenLastCalledWith(0);
  });

  it('follows a drag, and stops when the pointer is released', () => {
    const { onSeek, track } = setup();
    fireEvent.pointerDown(track, { clientX: 150, pointerId: 1 });
    fireEvent.pointerMove(track, { clientX: 250, pointerId: 1 });
    expect(onSeek).toHaveBeenLastCalledWith(75);
    fireEvent.pointerUp(track, { clientX: 250, pointerId: 1 });
    onSeek.mockClear();
    fireEvent.pointerMove(track, { clientX: 120, pointerId: 1 });
    expect(onSeek).not.toHaveBeenCalled();
  });

  it('ignores presses when disabled', () => {
    const { onSeek, track } = setup(true);
    fireEvent.pointerDown(track, { clientX: 150, pointerId: 1 });
    expect(onSeek).not.toHaveBeenCalled();
    expect(track).toHaveClass('opacity-50');
  });
});

describe('SportPredictionCard', () => {
  const prediction = (overrides: Record<string, unknown> = {}) => ({
    id: 'p1',
    marketId: '7',
    percentage: 60,
    amount: '2500000',
    createdAt: '2026-12-01T10:00:00Z',
    hasClaimed: false,
    market: market({
      status: 'Resolved',
      title: 'Arsenal vs Chelsea',
      oracleId: encodeOracleId(1, 991),
    }),
    ...overrides,
  });

  it('shows the stake, the sport and links to market and game', () => {
    renderWithHost(
      <SportPredictionCard prediction={prediction()} {...claims} />,
      {
        href: path => `/en${path}`,
      }
    );
    expect(screen.getByText('Soccer')).toBeInTheDocument();
    expect(screen.getByText('$2.50')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Arsenal vs Chelsea' })
    ).toHaveAttribute('href', '/en/markets/7');
    expect(
      screen.getByRole('link', { name: 'View game details' })
    ).toHaveAttribute('href', '/en/sports/soccer/games/991');
    expect(screen.getByText('Market Resolved')).toBeInTheDocument();
  });

  it('claims winnings of a resolved market', async () => {
    renderWithHost(
      <SportPredictionCard prediction={prediction()} {...claims} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Claim' }));
    await waitFor(() =>
      expect(onClaimWinnings).toHaveBeenCalledWith({ marketId: 7n })
    );
  });

  it('refunds a cancelled market', async () => {
    renderWithHost(
      <SportPredictionCard
        prediction={prediction({ market: market({ status: 'Cancelled' }) })}
        {...claims}
      />
    );
    expect(screen.queryByRole('button', { name: 'Claim' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Refund' }));
    await waitFor(() =>
      expect(onClaimRefund).toHaveBeenCalledWith({ marketId: 7n })
    );
  });

  it('shows a claim in progress and survives a failed one', async () => {
    onClaimWinnings.mockRejectedValue(new Error('reverted'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = renderWithHost(
      <SportPredictionCard prediction={prediction()} {...claims} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Claim' }));
    await waitFor(() => expect(error).toHaveBeenCalled());
    error.mockRestore();
    rerender(
      <SportPredictionCard
        prediction={prediction()}
        {...claims}
        isClaimingWinnings
      />
    );
    expect(screen.getByRole('button', { name: 'Claiming...' })).toBeDisabled();
  });

  it('shows a claimed prediction without actions', () => {
    renderWithHost(
      <SportPredictionCard
        prediction={prediction({ hasClaimed: true })}
        {...claims}
      />
    );
    expect(screen.getByText('Claimed')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('falls back to the market number without a market', () => {
    renderWithHost(
      <SportPredictionCard
        prediction={prediction({ market: undefined })}
        {...claims}
      />
    );
    expect(screen.getByRole('link', { name: 'Market #7' })).toBeInTheDocument();
  });
});
