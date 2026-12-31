import { Box, Heading, Text } from '@sudobility/ui/components';
import { useTexts } from '../host';
import { SECTION_TITLE } from './GameMarketsSection';
import { TeamTournamentMarketForm } from './TeamTournamentMarketForm';
import type { DealerMarketForm, SportCode } from '@sudobility/heavymath_lib';

interface TournamentOption {
  id: number;
  name: string;
  logo?: string | null;
}

export interface TeamMarketsSectionProps {
  sportCode: SportCode;
  teamId: number;
  teamName: string;
  teamLogo?: string | null;
  season: number;
  tournaments: TournamentOption[];
  /** The dealer's form state (`useDealerMarketForm(sportCode)` of the lib). */
  dealer: DealerMarketForm;
}

/** A team's tournament markets, and the form a dealer creates one with. */
export function TeamMarketsSection({
  sportCode,
  teamId,
  teamName,
  teamLogo,
  season,
  tournaments,
  dealer,
}: TeamMarketsSectionProps) {
  const texts = useTexts();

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

      <Text className='text-sm text-muted-foreground mb-4'>
        {texts.markets.noMarketsForTeam}
      </Text>

      <TeamTournamentMarketForm
        sportCode={sportCode}
        teamId={teamId}
        teamName={teamName}
        teamLogo={teamLogo}
        season={season}
        tournaments={tournaments}
        dealer={dealer}
      />
    </Box>
  );
}
