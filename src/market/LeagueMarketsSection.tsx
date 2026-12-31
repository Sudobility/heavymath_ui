import { Box, Heading, Text } from '@sudobility/ui/components';
import { SkeletonBlock } from '../common/parts';
import type { DealerMarketForm, SportCode } from '@sudobility/heavymath_lib';
import type { Market } from '@sudobility/heavymath_indexer_client';
import { useTexts } from '../host';
import { SECTION_TITLE } from './GameMarketsSection';
import { MarketCard } from './MarketCard';
import { TournamentMarketForm } from './TournamentMarketForm';

interface TeamOption {
  id: number;
  name: string;
  logo?: string | null;
}

export interface LeagueMarketsSectionProps {
  sportCode: SportCode;
  leagueId: number;
  season: number;
  leagueName: string;
  teams: TeamOption[];
  /** The league's markets (`useLeagueMarkets` of the lib), and their loading. */
  markets: Market[] | undefined;
  isLoading: boolean;
  /** The dealer's form state (`useDealerMarketForm(sportCode)` of the lib). */
  dealer: DealerMarketForm;
}

/** A league's tournament markets, and the form a dealer creates one with. */
export function LeagueMarketsSection({
  sportCode,
  leagueId,
  season,
  leagueName,
  teams,
  markets,
  isLoading,
  dealer,
}: LeagueMarketsSectionProps) {
  const texts = useTexts();

  const hasMarkets = markets && markets.length > 0;

  return (
    <Box>
      <Heading
        level={2}
        size='lg'
        weight='semibold'
        className={`${SECTION_TITLE} mb-4`}
      >
        {texts.markets.predictionMarkets}
      </Heading>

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
      ) : (
        <Text className='text-sm text-muted-foreground mb-4'>
          {texts.markets.noMarketsForLeague}
        </Text>
      )}

      <TournamentMarketForm
        sportCode={sportCode}
        leagueId={leagueId}
        season={season}
        leagueName={leagueName}
        teams={teams}
        dealer={dealer}
      />
    </Box>
  );
}
