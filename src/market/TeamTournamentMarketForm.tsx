import { Image } from '@sudobility/ui/components';
import { useTexts } from '../host';
import { fill } from '../texts';
import type { DealerMarketForm, SportCode } from '@sudobility/heavymath_lib';
import { TournamentFormView } from './TournamentFormView';

interface TournamentOption {
  id: number;
  name: string;
  logo?: string | null;
}

export interface TeamTournamentMarketFormProps {
  sportCode: SportCode;
  teamId: number;
  teamName: string;
  teamLogo?: string | null;
  season: number;
  tournaments: TournamentOption[];
  /** Pre-select a specific tournament */
  preselectedTournamentId?: number;
  /** The dealer's form state (`useDealerMarketForm(sportCode)` of the lib). */
  dealer: DealerMarketForm;
}

/** Creates "this team wins / does not win a tournament" from a team's page. */
export function TeamTournamentMarketForm({
  sportCode,
  teamId,
  teamName,
  teamLogo,
  season,
  tournaments,
  preselectedTournamentId,
  dealer,
}: TeamTournamentMarketFormProps) {
  const texts = useTexts();

  if (tournaments.length === 0) return null;

  return (
    <TournamentFormView
      sportCode={sportCode}
      dealer={dealer}
      title={fill(texts.markets.createTournamentMarketForTeam, {
        team: teamName,
      })}
      leading={
        teamLogo ? (
          <Image
            src={teamLogo}
            alt=''
            objectFit='contain'
            showLoader={false}
            className='w-5 h-5'
          />
        ) : undefined
      }
      choices={tournaments}
      preselectedId={preselectedTournamentId}
      selectLabel={texts.markets.selectTournament}
      selectPlaceholder={texts.markets.selectTournamentPlaceholder}
      resolve={tournamentId => ({ oracleGameId: tournamentId, teamId })}
      describe={(tournament, tournamentId, verb) => {
        const values = {
          team: teamName,
          verb,
          season,
          tournament:
            tournament?.name ??
            fill(texts.fallbacks.tournamentWithId, { id: tournamentId }),
        };
        return {
          title: fill(texts.markets.teamTournamentTitle, values),
          description: fill(texts.markets.teamTournamentDescription, values),
        };
      }}
      preview={(tournament, verb) =>
        `${teamName} ${verb} ${season} ${tournament.name}`
      }
    />
  );
}
