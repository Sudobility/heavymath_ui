import { Box, Heading, Spinner, Text } from '@sudobility/ui/components';
import { SkeletonBlock } from '../common/parts';
import type {
  GameMarketsSectionData,
  SportCode,
} from '@sudobility/heavymath_lib';
import { useTexts } from '../host';
import { MarketCard } from './MarketCard';
import { InlineCreateMarketForm } from './InlineCreateMarketForm';

/**
 * The markets, the dealer's form state and the wait for a new market come
 * from the app: `useGameMarketsSection(sportCode, gameId)` of
 * `@sudobility/heavymath_lib` returns exactly these.
 */
export interface GameMarketsSectionProps extends GameMarketsSectionData {
  sportCode: SportCode;
  gameId: number;
  homeTeamName: string;
  awayTeamName: string;
  homeTeamId?: number;
  awayTeamId?: number;
  gameDate: Date;
  leagueName?: string;
  variant?: 'team-sport' | 'individual-sport' | 'race';
  gameStarted?: boolean;
}

export const SECTION_TITLE = 'text-lg tracking-normal';

/** A game's prediction markets, and the form a dealer creates one with. */
export function GameMarketsSection({
  sportCode,
  gameId,
  homeTeamName,
  awayTeamName,
  homeTeamId,
  awayTeamId,
  gameDate,
  leagueName,
  variant = 'team-sport',
  gameStarted = false,
  markets,
  isLoading,
  isPolling,
  dealer,
  onMarketCreated,
}: GameMarketsSectionProps) {
  const texts = useTexts();

  const hasMarkets = markets && markets.length > 0;

  return (
    <Box>
      <Box className='flex flex-col sm:flex-row sm:items-center sm:gap-3 mb-4'>
        <Heading
          level={2}
          size='lg'
          weight='semibold'
          className={SECTION_TITLE}
        >
          {texts.markets.predictionMarkets}
        </Heading>
        {!isLoading && !hasMarkets && !isPolling ? (
          <Text as='span' className='text-sm text-muted-foreground'>
            {texts.markets.noMarketsForGame}
          </Text>
        ) : null}
      </Box>

      {isLoading ? (
        <Box className='space-y-3'>
          {Array.from({ length: 2 }).map((_, i) => (
            <SkeletonBlock key={i} className='rounded-lg h-24' />
          ))}
        </Box>
      ) : hasMarkets ? (
        <Box className='space-y-3 mb-4'>
          {markets.map(market => (
            <MarketCard key={market.id} market={market} showCategory={false} />
          ))}
        </Box>
      ) : isPolling ? (
        <Box className='flex flex-row items-center gap-2'>
          <Spinner size='small' className='w-4 h-4' />
          <Text as='span' className='text-sm text-muted-foreground'>
            {texts.markets.updatingMarkets}
          </Text>
        </Box>
      ) : null}

      <InlineCreateMarketForm
        sportCode={sportCode}
        gameId={gameId}
        homeTeamName={homeTeamName}
        awayTeamName={awayTeamName}
        homeTeamId={homeTeamId}
        awayTeamId={awayTeamId}
        gameDate={gameDate}
        leagueName={leagueName}
        variant={variant}
        dealer={dealer}
        onMarketCreated={onMarketCreated}
        gameStarted={gameStarted}
      />
    </Box>
  );
}
