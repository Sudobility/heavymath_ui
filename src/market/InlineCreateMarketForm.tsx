import { useState } from 'react';
import {
  Box,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
} from '@sudobility/ui/components';
import { DeadlineField } from '../common/DeadlineField';
import { FIELD_CLASS, FieldLabel } from '../common/parts';
import { DealerNFTSelector } from '../dealer/DealerNFTSelector';
import {
  CATEGORIES,
  ConditionType,
  encodeConditionData,
  encodeOracleId,
  formatConditionDescription,
  getNow,
  toChainDate,
  type DealerMarketForm,
  type MarketOracleConfig,
  type SportCode,
} from '@sudobility/heavymath_lib';
import { useTexts } from '../host';
import { fill, type HeavymathTexts } from '../texts';
import {
  CreateButton,
  CreateMarketPanel,
  MarketPreview,
  NoPermissionNotice,
} from './CreateMarketPanel';

type MarketType = 'winloss' | 'matchscore';
type WinLossOutcome = 'win' | 'win_or_draw' | 'draw_or_lose';

export interface InlineCreateMarketFormProps {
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
  /**
   * The dealer's NFTs, permission and the create transaction:
   * `useGameMarketForm(sportCode, gameId)` of `@sudobility/heavymath_lib`
   * returns this and `onMarketCreated`.
   */
  dealer: DealerMarketForm;
  /**
   * Called once the transaction has confirmed, with the teams the market is
   * about (the app waits for the indexer and saves them as oracle config).
   */
  onMarketCreated?: (config: MarketOracleConfig) => void;
}

type InlineTexts = HeavymathTexts['inlineCreateMarket'];

const OUTCOME_LABEL_KEYS: Record<WinLossOutcome, keyof InlineTexts> = {
  win: 'wins',
  win_or_draw: 'winsOrDraws',
  draw_or_lose: 'drawsOrLoses',
};

const RELATIVE_PHRASES: (keyof InlineTexts)[] = [
  'winsByAtLeast',
  'winsByMoreThan',
  'winsByExactly',
  'winsByFewerThan',
  'winsByAtMost',
  'doesNotWinBy',
];
const ABSOLUTE_PHRASES: (keyof InlineTexts)[] = [
  'scoresAtLeast',
  'scoresMoreThan',
  'scoresExactly',
  'scoresFewerThan',
  'scoresAtMost',
  'doesNotScore',
];

/** A dealer's form for a market on one game: win/loss or a score condition. */

export function InlineCreateMarketForm({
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
  dealer,
  onMarketCreated,
}: InlineCreateMarketFormProps) {
  const texts = useTexts();
  const {
    isDealer,
    dealerTokenIds,
    selectedTokenId,
    onSelectTokenId: setSelectedTokenId,
    hasPermission,
    isPermissionLoading,
    createMarket,
    isCreating,
  } = dealer;

  const [isExpanded, setIsExpanded] = useState(false);
  const [deadline, setDeadline] = useState(() => {
    const d = new Date(gameDate);
    return d.toISOString().slice(0, 16); // datetime-local format
  });

  // Condition type state
  const [marketType, setMarketType] = useState<MarketType>('winloss');
  const [positiveTeamSide, setPositiveTeamSide] = useState<'home' | 'away'>(
    'home'
  );
  const [winLossOutcome, setWinLossOutcome] = useState<WinLossOutcome>('win');
  const [scoreType, setScoreType] = useState('0');
  const scoreSide = positiveTeamSide === 'home' ? '0' : '1';
  const [scoreOperator, setScoreOperator] = useState('0');
  const [scoreExpectation, setScoreExpectation] = useState('0');
  const now = getNow();

  // User-editable title/description, auto-populated from form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [titleTouched, setTitleTouched] = useState(false);
  const [descriptionTouched, setDescriptionTouched] = useState(false);

  // Derive auto title and description from current form state
  const teamName = positiveTeamSide === 'home' ? homeTeamName : awayTeamName;
  const otherTeamName =
    positiveTeamSide === 'home' ? awayTeamName : homeTeamName;
  const shortDateStr = gameDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const dateStr = gameDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const leagueStr = leagueName ? ` - ${leagueName}` : '';

  const autoTitle = (() => {
    if (variant === 'race')
      return fill(texts.inlineCreateMarket.titleOnDate, {
        team: homeTeamName,
        date: shortDateStr,
      });
    if (marketType === 'winloss') {
      const outcome =
        texts.inlineCreateMarket[OUTCOME_LABEL_KEYS[winLossOutcome]];
      return fill(texts.inlineCreateMarket.titleWinloss, {
        team: teamName,
        outcome,
        other: otherTeamName,
        date: shortDateStr,
      });
    }
    const side = scoreSide === '0' ? homeTeamName : awayTeamName;
    const otherSide = scoreSide === '0' ? awayTeamName : homeTeamName;
    const val = scoreExpectation || '0';
    const isRelative = scoreType === '1';
    const op = Number(scoreOperator);
    const phraseKeys = isRelative ? RELATIVE_PHRASES : ABSOLUTE_PHRASES;
    const phrase = fill(
      texts.inlineCreateMarket[phraseKeys[op] ?? phraseKeys[0]],
      { val }
    );
    return fill(texts.inlineCreateMarket.titleScore, {
      team: side,
      phrase,
      other: otherSide,
      date: shortDateStr,
    });
  })();

  const autoDescription = (() => {
    if (variant === 'race')
      return fill(texts.inlineCreateMarket.descriptionSingle, {
        team: homeTeamName,
        league: leagueStr,
        date: dateStr,
      });
    return fill(texts.inlineCreateMarket.descriptionVs, {
      home: homeTeamName,
      away: awayTeamName,
      league: leagueStr,
      date: dateStr,
    });
  })();

  const effectiveTitle = titleTouched && title ? title : autoTitle;
  const effectiveDescription =
    descriptionTouched && description ? description : autoDescription;

  if (!isDealer || gameStarted) return null;

  const tokenId = selectedTokenId;
  if (tokenId === undefined) return null;

  const deadlineDate = new Date(deadline);
  const minDeadlineMs = 24 * 60 * 60 * 1000; // 24 hours
  const isDeadlineValid =
    deadlineDate.getTime() - now.getTime() >= minDeadlineMs;
  const canSubmit = isDeadlineValid && !isCreating;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    const oracleId = encodeOracleId(sportCode, gameId);
    const chainDeadline = toChainDate(deadlineDate);
    const deadlineBigInt = BigInt(Math.floor(chainDeadline.getTime() / 1000));

    // Build conditionData based on market type
    let conditionData: `0x${string}` | undefined;
    const selectedTeamId =
      positiveTeamSide === 'home' ? homeTeamId : awayTeamId;
    if (marketType === 'winloss' && selectedTeamId) {
      conditionData = encodeConditionData({
        type: ConditionType.WinLoss,
        positiveTeamId: selectedTeamId,
      }) as `0x${string}`;
    } else if (marketType === 'matchscore') {
      conditionData = encodeConditionData({
        type: ConditionType.MatchScore,
        scoreType: Number(scoreType) as 0 | 1,
        team: Number(scoreSide) as 0 | 1,
        operator: Number(scoreOperator) as 0 | 1 | 2 | 3 | 4 | 5,
        expectation: Number(scoreExpectation),
      }) as `0x${string}`;
    }
    await createMarket({
      tokenId: BigInt(tokenId),
      category: BigInt(CATEGORIES.SPORTS),
      subCategory: BigInt(sportCode),
      deadline: deadlineBigInt,
      description: `${effectiveTitle}\n${effectiveDescription}`,
      oracleId,
      conditionData,
    });

    // The host saves this once the market appears in the indexer
    onMarketCreated?.({
      positiveTeamId: selectedTeamId ? String(selectedTeamId) : '',
      positiveTeamName: teamName,
      negativeTeamName: otherTeamName,
    });
    setIsExpanded(false);
  };

  if (!isPermissionLoading && !hasPermission) {
    return <NoPermissionNotice />;
  }

  const option = (value: string, label: string) => (
    <SelectItem value={value}>{label}</SelectItem>
  );

  return (
    <CreateMarketPanel
      title={texts.markets.createMarket}
      isExpanded={isExpanded}
      onToggle={() => setIsExpanded(!isExpanded)}
    >
      <Box className='px-4 pb-4 space-y-3'>
        {/* Row 1: NFT, team, type, condition-specific fields, deadline */}
        <Box className='flex flex-col md:flex-row md:items-end gap-3'>
          <DealerNFTSelector
            tokenIds={dealerTokenIds}
            selectedTokenId={selectedTokenId}
            onSelect={setSelectedTokenId}
          />
          {variant === 'team-sport' ? (
            <Box className='md:w-44'>
              <FieldLabel>{texts.markets.positiveTeam}</FieldLabel>
              <Select
                value={positiveTeamSide}
                onValueChange={val =>
                  setPositiveTeamSide(val as 'home' | 'away')
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {option('home', homeTeamName)}
                  {option('away', awayTeamName)}
                </SelectContent>
              </Select>
            </Box>
          ) : null}
          <Box className='md:w-36'>
            <FieldLabel>{texts.market.conditionConditionType}</FieldLabel>
            <Select
              value={marketType}
              onValueChange={val => setMarketType(val as MarketType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {option('winloss', texts.market.conditionWinLoss)}
                {option('matchscore', texts.market.conditionMatchScore)}
              </SelectContent>
            </Select>
          </Box>
          {/* Win/Loss: Outcome */}
          {marketType === 'winloss' ? (
            <Box className='md:w-36'>
              <FieldLabel className='text-xs'>
                {texts.market.conditionOutcome}
              </FieldLabel>
              <Select
                value={winLossOutcome}
                onValueChange={val => setWinLossOutcome(val as WinLossOutcome)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {option('win', texts.market.conditionWin)}
                  {option('win_or_draw', texts.market.conditionWinOrDraw)}
                  {option('draw_or_lose', texts.market.conditionDrawOrLose)}
                </SelectContent>
              </Select>
            </Box>
          ) : null}
          {/* Match Score: Score Type, Operator, Value */}
          {marketType === 'matchscore' ? (
            <>
              <Box className='md:w-28'>
                <FieldLabel className='text-xs'>
                  {texts.market.conditionScoreType}
                </FieldLabel>
                <Select value={scoreType} onValueChange={setScoreType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {option('0', texts.market.conditionAbsolute)}
                    {option('1', texts.market.conditionRelative)}
                  </SelectContent>
                </Select>
              </Box>
              <Box className='md:w-24'>
                <FieldLabel className='text-xs'>
                  {texts.market.conditionOperator}
                </FieldLabel>
                <Select value={scoreOperator} onValueChange={setScoreOperator}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {option('0', '>=')}
                    {option('1', '>')}
                    {option('2', '=')}
                    {option('3', '<')}
                    {option('4', '<=')}
                    {option('5', '!=')}
                  </SelectContent>
                </Select>
              </Box>
              <Box className='md:w-20'>
                <FieldLabel className='text-xs'>
                  {texts.market.conditionValue}
                </FieldLabel>
                <Input
                  type='number'
                  inputMode='numeric'
                  value={scoreExpectation}
                  onChange={e => setScoreExpectation(e.target.value)}
                  placeholder='3'
                  className={FIELD_CLASS}
                />
              </Box>
            </>
          ) : null}
          <Box className='flex-1'>{null}</Box>
          <Box className='md:w-52'>
            <FieldLabel>{texts.markets.deadline}</FieldLabel>
            <DeadlineField
              value={deadline}
              onChange={setDeadline}
              fallback={gameDate}
            />
            {deadline && !isDeadlineValid ? (
              <Text className='mt-1 text-xs text-destructive'>
                {texts.markets.deadlineMinimum}
              </Text>
            ) : null}
          </Box>
        </Box>

        {/* Row 2: Title, Description (editable, auto-populated) */}
        <Box className='flex flex-col md:flex-row gap-3'>
          <Box className='flex-1 min-w-0'>
            <FieldLabel>{texts.markets.title}</FieldLabel>
            <Input
              type='text'
              value={titleTouched ? title : autoTitle}
              onChange={e => {
                setTitleTouched(true);
                setTitle(e.target.value);
              }}
              onFocus={() => {
                if (!titleTouched) {
                  setTitle(autoTitle);
                  setTitleTouched(true);
                }
              }}
              className={FIELD_CLASS}
            />
          </Box>
          <Box className='flex-1 min-w-0'>
            <FieldLabel>{texts.markets.description}</FieldLabel>
            <Input
              type='text'
              value={descriptionTouched ? description : autoDescription}
              onChange={e => {
                setDescriptionTouched(true);
                setDescription(e.target.value);
              }}
              onFocus={() => {
                if (!descriptionTouched) {
                  setDescription(autoDescription);
                  setDescriptionTouched(true);
                }
              }}
              className={FIELD_CLASS}
            />
          </Box>
        </Box>

        {/* Row 3: Condition preview (left) + Create (right) */}
        <Box className='flex flex-col md:flex-row md:items-center gap-3'>
          <Box className='flex-1 min-w-0'>
            <MarketPreview label={texts.inlineCreateMarket.condition}>
              {marketType === 'winloss'
                ? `${positiveTeamSide === 'home' ? homeTeamName : awayTeamName} ${texts.inlineCreateMarket[OUTCOME_LABEL_KEYS[winLossOutcome]]}`
                : formatConditionDescription(
                    {
                      type: ConditionType.MatchScore,
                      scoreType: Number(scoreType) as 0 | 1,
                      team: Number(scoreSide) as 0 | 1,
                      operator: Number(scoreOperator) as 0 | 1 | 2 | 3 | 4 | 5,
                      expectation: Number(scoreExpectation),
                    },
                    { home: homeTeamName, away: awayTeamName }
                  )}
            </MarketPreview>
          </Box>
          <CreateButton
            onClick={handleSubmit}
            disabled={!canSubmit}
            isPending={isCreating}
            className='px-6 flex-shrink-0'
          />
        </Box>
      </Box>
    </CreateMarketPanel>
  );
}
