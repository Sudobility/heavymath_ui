import { useTexts } from '../host';
import { fill } from '../texts';
import type { DealerMarketForm, SportCode } from '@sudobility/heavymath_lib';
import { TournamentFormView } from './TournamentFormView';

interface TeamOption {
  id: number;
  name: string;
  logo?: string | null;
}

export interface TournamentMarketFormProps {
  sportCode: SportCode;
  /** A stable game/league ID to encode as the oracleId */
  leagueId: number;
  season: number;
  leagueName: string;
  teams: TeamOption[];
  /** Pre-select a specific team (e.g. when rendered on a team detail page) */
  preselectedTeamId?: number;
  /** The dealer's form state (`useDealerMarketForm(sportCode)` of the lib). */
  dealer: DealerMarketForm;
}

/** Creates "team wins / does not win this league" from a league's page. */
export function TournamentMarketForm({
  sportCode,
  leagueId,
  season,
  leagueName,
  teams,
  preselectedTeamId,
  dealer,
}: TournamentMarketFormProps) {
  const texts = useTexts();

  return (
    <TournamentFormView
      sportCode={sportCode}
      dealer={dealer}
      title={texts.markets.createTournamentMarket}
      choices={teams}
      preselectedId={preselectedTeamId}
      selectLabel={texts.markets.selectTeam}
      selectPlaceholder={texts.markets.selectTeamPlaceholder}
      resolve={teamId => ({ oracleGameId: leagueId, teamId })}
      describe={(team, teamId, verb) => {
        const values = {
          team: team?.name ?? fill(texts.fallbacks.teamWithId, { id: teamId }),
          verb,
          season,
          league: leagueName,
        };
        return {
          title: fill(texts.markets.tournamentTitle, values),
          description: fill(texts.markets.tournamentDescription, values),
        };
      }}
      preview={(team, verb) => `${team.name} ${verb} ${season} ${leagueName}`}
    />
  );
}
