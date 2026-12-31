import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import {
  CATEGORIES,
  ConditionType,
  decodeConditionData,
  encodeOracleId,
  type DealerMarketForm,
} from '@sudobility/heavymath_lib';
import {
  GameMarketsSection,
  InlineCreateMarketForm,
  LeagueMarketsSection,
  TeamMarketsSection,
  TeamTournamentMarketForm,
  TournamentMarketForm,
} from '../src';
import { market } from './fixtures';
import { renderWithHost } from './render';

// The dealer's side of a form, as `useDealerMarketForm` of the lib returns it.
const createMarket = vi.fn();
const onSelectTokenId = vi.fn();
const onMarketCreated = vi.fn();
const dealer: DealerMarketForm = {
  isDealer: true,
  dealerTokenIds: [5n],
  selectedTokenId: 5n,
  onSelectTokenId,
  hasPermission: true,
  isPermissionLoading: false,
  createMarket,
  isCreating: false,
};

vi.mock('@sudobility/heavymath_lib', async importOriginal => ({
  ...(await importOriginal<typeof import('@sudobility/heavymath_lib')>()),
  getNow: () => new Date('2027-01-01T00:00:00Z'),
  toChainDate: (date: Date) => date,
}));

const show = (ui: ReactElement) => renderWithHost(ui);

beforeEach(() => {
  dealer.isDealer = true;
  dealer.dealerTokenIds = [5n];
  dealer.selectedTokenId = 5n;
  dealer.hasPermission = true;
  dealer.isPermissionLoading = false;
  dealer.isCreating = false;
  createMarket.mockReset().mockResolvedValue(undefined);
  onSelectTokenId.mockReset();
  onMarketCreated.mockReset();
});

const inlineForm = (props: { gameStarted?: boolean } = {}) => (
  <InlineCreateMarketForm
    sportCode={1}
    gameId={991}
    homeTeamName='Arsenal'
    awayTeamName='Chelsea'
    homeTeamId={42}
    awayTeamId={49}
    gameDate={new Date('2027-05-03T15:00:00Z')}
    leagueName='Premier League'
    dealer={{ ...dealer }}
    onMarketCreated={onMarketCreated}
    {...props}
  />
);

describe('InlineCreateMarketForm', () => {
  it('is for dealers only, and not once the game has started', () => {
    dealer.isDealer = false;
    const { container, rerender } = show(inlineForm());
    expect(container).toBeEmptyDOMElement();
    dealer.isDealer = true;
    rerender(inlineForm({ gameStarted: true }));
    expect(container).toBeEmptyDOMElement();
  });

  it('tells a dealer without the sport permission', () => {
    dealer.hasPermission = false;
    show(inlineForm());
    expect(screen.getByText(/does not have permission/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('fills title and description from the game', () => {
    show(inlineForm());
    fireEvent.click(screen.getByRole('button', { name: 'Create Market' }));
    const [title, description] = screen
      .getAllByRole('textbox')
      .map(el => (el as HTMLInputElement).value);
    expect(title).toContain('Arsenal');
    expect(title).toContain('Chelsea');
    expect(description).toContain('Premier League');
    expect(screen.getByText('Arsenal wins')).toBeInTheDocument();
  });

  it('creates a win/loss market for the home team', async () => {
    show(inlineForm());
    fireEvent.click(screen.getByRole('button', { name: 'Create Market' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(createMarket).toHaveBeenCalled());
    const args = createMarket.mock.calls[0][0];
    expect(args.tokenId).toBe(5n);
    expect(args.category).toBe(BigInt(CATEGORIES.SPORTS));
    expect(args.subCategory).toBe(1n);
    expect(args.oracleId).toBe(encodeOracleId(1, 991));
    expect(decodeConditionData(args.conditionData)).toMatchObject({
      type: ConditionType.WinLoss,
      positiveTeamId: 42,
    });
    expect(args.description.split('\n')).toHaveLength(2);
    // The host is told which teams the market is about, once it exists.
    await waitFor(() =>
      expect(onMarketCreated).toHaveBeenCalledWith({
        positiveTeamId: '42',
        positiveTeamName: 'Arsenal',
        negativeTeamName: 'Chelsea',
      })
    );
  });

  it('disables Create while the transaction is pending', () => {
    dealer.isCreating = true;
    show(inlineForm());
    fireEvent.click(screen.getByRole('button', { name: 'Create Market' }));
    expect(screen.getByRole('button', { name: 'Creating...' })).toBeDisabled();
  });

  it('keeps an edited title', async () => {
    show(inlineForm());
    fireEvent.click(screen.getByRole('button', { name: 'Create Market' }));
    const [title] = screen.getAllByRole('textbox');
    fireEvent.focus(title);
    fireEvent.change(title, { target: { value: 'My market' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(createMarket).toHaveBeenCalled());
    expect(createMarket.mock.calls[0][0].description).toMatch(/^My market\n/);
  });

  it('refuses a deadline less than a day away', () => {
    const { container } = show(inlineForm());
    fireEvent.click(screen.getByRole('button', { name: 'Create Market' }));
    const deadline = container.querySelector(
      'input[type="datetime-local"]'
    ) as HTMLInputElement;
    fireEvent.change(deadline, { target: { value: '2027-01-01T05:00' } });
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();
    expect(container.querySelector('.text-destructive')).not.toBeNull();
  });

  it('appears once the Dealer NFTs have loaded', () => {
    dealer.dealerTokenIds = [];
    dealer.selectedTokenId = undefined;
    const { container, rerender } = show(inlineForm());
    expect(container).toBeEmptyDOMElement();
    dealer.dealerTokenIds = [8n];
    dealer.selectedTokenId = 8n;
    rerender(inlineForm());
    expect(
      screen.getByRole('button', { name: 'Create Market' })
    ).toBeInTheDocument();
  });
});

describe('TournamentMarketForm', () => {
  const form = () => (
    <TournamentMarketForm
      dealer={{ ...dealer }}
      sportCode={1}
      leagueId={39}
      season={2027}
      leagueName='Premier League'
      teams={[
        { id: 42, name: 'Arsenal' },
        { id: 49, name: 'Chelsea' },
      ]}
      preselectedTeamId={42}
    />
  );

  it('previews and creates "team wins the league"', async () => {
    const { container } = show(form());
    fireEvent.click(
      screen.getByRole('button', { name: 'Create Tournament Market' })
    );
    expect(
      screen.getByText('Arsenal wins 2027 Premier League')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();

    fireEvent.change(
      container.querySelector('input[type="datetime-local"]') as HTMLElement,
      { target: { value: '2027-03-01T12:00' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(createMarket).toHaveBeenCalled());
    const args = createMarket.mock.calls[0][0];
    expect(args.oracleId).toBe(encodeOracleId(1, 39));
    expect(decodeConditionData(args.conditionData)).toMatchObject({
      type: ConditionType.Tournament,
      teamId: 42,
      expectation: true,
    });
    expect(args.description).toContain('Arsenal');
    expect(args.description).toContain('Premier League');
  });

  it('switches the expectation to "does not win"', async () => {
    const { container } = show(form());
    fireEvent.click(
      screen.getByRole('button', { name: 'Create Tournament Market' })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Does not win' }));
    expect(
      screen.getByText('Arsenal does not win 2027 Premier League')
    ).toBeInTheDocument();
    fireEvent.change(
      container.querySelector('input[type="datetime-local"]') as HTMLElement,
      { target: { value: '2027-03-01T12:00' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(createMarket).toHaveBeenCalled());
    expect(
      decodeConditionData(createMarket.mock.calls[0][0].conditionData)
    ).toMatchObject({ expectation: false });
  });

  it('shows a placeholder until a team is picked', () => {
    show(
      <TournamentMarketForm
        dealer={dealer}
        sportCode={1}
        leagueId={39}
        season={2027}
        leagueName='Premier League'
        teams={[{ id: 42, name: 'Arsenal' }]}
      />
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Create Tournament Market' })
    );
    expect(screen.getByText('-- Select a team --')).toBeInTheDocument();
  });
});

describe('TeamTournamentMarketForm', () => {
  it('encodes the tournament as the oracle id and the team in the condition', async () => {
    const { container } = show(
      <TeamTournamentMarketForm
        dealer={dealer}
        sportCode={1}
        teamId={42}
        teamName='Arsenal'
        teamLogo='https://img.test/arsenal.png'
        season={2027}
        tournaments={[{ id: 2, name: 'Champions League' }]}
        preselectedTournamentId={2}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Arsenal/ }));
    expect(
      screen.getByText('Arsenal wins 2027 Champions League')
    ).toBeInTheDocument();
    fireEvent.change(
      container.querySelector('input[type="datetime-local"]') as HTMLElement,
      { target: { value: '2027-03-01T12:00' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(createMarket).toHaveBeenCalled());
    const args = createMarket.mock.calls[0][0];
    expect(args.oracleId).toBe(encodeOracleId(1, 2));
    expect(decodeConditionData(args.conditionData)).toMatchObject({
      teamId: 42,
    });
    expect(args.description).toContain('Champions League');
  });

  it('is hidden without tournaments', () => {
    show(
      <TeamMarketsSection
        dealer={dealer}
        sportCode={1}
        teamId={42}
        teamName='Arsenal'
        season={2027}
        tournaments={[]}
      />
    );
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('GameMarketsSection', () => {
  const section = (
    props: Partial<Parameters<typeof GameMarketsSection>[0]> = {}
  ) => (
    <GameMarketsSection
      sportCode={1}
      gameId={991}
      homeTeamName='Arsenal'
      awayTeamName='Chelsea'
      gameDate={new Date('2027-05-03T15:00:00Z')}
      markets={[]}
      isLoading={false}
      isPolling={false}
      dealer={{ ...dealer }}
      onMarketCreated={onMarketCreated}
      {...props}
    />
  );

  it('lists the markets of the game above the dealer form', () => {
    show(section({ markets: [market({ id: '11155111-7' })] }));
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Prediction Markets'
    );
    expect(screen.getByRole('link')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create Market' })
    ).toBeInTheDocument();
  });

  it('says so when there are none, and waits for a new one', () => {
    const { container, rerender } = show(section());
    expect(screen.getByText(/No prediction markets/)).toBeInTheDocument();
    rerender(section({ isPolling: true }));
    expect(screen.queryByText(/No prediction markets/)).toBeNull();
    expect(screen.getByText(/Updating prediction markets/)).toBeInTheDocument();
    rerender(section({ markets: undefined, isLoading: true }));
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(2);
  });

  it('shows visitors the markets without the form', () => {
    dealer.isDealer = false;
    show(section({ markets: [market()] }));
    expect(screen.getByRole('link')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('LeagueMarketsSection', () => {
  it('lists the league markets, or says there are none', () => {
    const section = (markets: ReturnType<typeof market>[]) => (
      <LeagueMarketsSection
        sportCode={1}
        leagueId={39}
        season={2027}
        leagueName='Premier League'
        teams={[{ id: 42, name: 'Arsenal' }]}
        markets={markets}
        isLoading={false}
        dealer={{ ...dealer }}
      />
    );
    const { rerender } = show(section([]));
    expect(screen.getByText(/No prediction markets/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create Tournament Market' })
    ).toBeInTheDocument();
    rerender(section([market()]));
    expect(screen.getByRole('link')).toBeInTheDocument();
  });
});
