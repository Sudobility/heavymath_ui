import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import {
  DealerNFTList,
  DealerNFTSelector,
  SeasonSelector,
  UpcomingGamesWidget,
} from '../src';
import { renderWithHost } from './render';

describe('DealerNFTSelector', () => {
  it('is hidden with a single NFT', () => {
    const { container } = renderWithHost(
      <DealerNFTSelector
        tokenIds={[5n]}
        selectedTokenId={5n}
        onSelect={() => {}}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('offers a choice with several', () => {
    renderWithHost(
      <DealerNFTSelector
        tokenIds={[5n, 6n]}
        selectedTokenId={6n}
        onSelect={() => {}}
      />
    );
    expect(screen.getByText('Dealer NFT')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});

describe('SeasonSelector', () => {
  it('shows a placeholder while loading and nothing without seasons', () => {
    const { container, rerender } = renderWithHost(
      <SeasonSelector
        seasons={[]}
        selectedSeason=''
        onSeasonChange={() => {}}
        isLoading
      />
    );
    expect(container.querySelector('.animate-pulse')).not.toBeNull();
    rerender(
      <SeasonSelector
        seasons={[]}
        selectedSeason=''
        onSeasonChange={() => {}}
      />
    );
    expect(container).toBeEmptyDOMElement();
    rerender(
      <SeasonSelector
        seasons={[{ value: '2027', label: '2027' }]}
        selectedSeason='2027'
        onSeasonChange={() => {}}
      />
    );
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});

describe('DealerNFTList', () => {
  it('shows each NFT with its permission state', () => {
    renderWithHost(
      <DealerNFTList tokenIds={[5n, 6n]} permissions={[true, false]} />
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Your Dealer NFTs'
    );
    expect(screen.getByText('Token #5')).toBeInTheDocument();
    expect(screen.getByText('Active')).toHaveClass('text-success');
    expect(screen.getByText('No Permissions')).toHaveClass('text-warning');
  });

  it('shows placeholders until the permissions are known', () => {
    const { container } = renderWithHost(
      <DealerNFTList tokenIds={[5n, 6n]} permissions={undefined} />
    );
    expect(screen.getByText('Token #6')).toBeInTheDocument();
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(2);
    expect(screen.queryByText('No Permissions')).toBeNull();
  });
});

describe('UpcomingGamesWidget', () => {
  it('lists the sports in the order given, with the right plural', () => {
    renderWithHost(
      <UpcomingGamesWidget
        sportCounts={[
          { sportCode: 1, slug: 'soccer', count: 2 },
          { sportCode: 2, slug: 'basketball', count: 1 },
        ]}
        isLoading={false}
      />,
      { href: path => `/en${path}` }
    );
    const soccer = screen.getByRole('link', { name: /Soccer/ });
    expect(soccer).toHaveAttribute('href', '/en/sports/soccer');
    expect(soccer).toHaveTextContent('2 markets');
    expect(screen.getByRole('link', { name: /Basketball/ })).toHaveTextContent(
      '1 market'
    );
    const links = screen.getAllByRole('link').map(a => a.getAttribute('href'));
    expect(links).toEqual(['/en/sports/soccer', '/en/sports/basketball']);
  });

  it('points to the sports pages when there is nothing yet', () => {
    renderWithHost(<UpcomingGamesWidget sportCounts={[]} isLoading={false} />, {
      href: path => `/en${path}`,
    });
    expect(
      screen.getByRole('link', { name: 'Browse sports to create markets' })
    ).toHaveAttribute('href', '/en/sports');
  });

  it('shows placeholders while loading', () => {
    const { container } = renderWithHost(
      <UpcomingGamesWidget sportCounts={undefined} isLoading />
    );
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
