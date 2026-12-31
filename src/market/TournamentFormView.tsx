import { useState, type ReactNode } from 'react';
import {
  Box,
  Pressable,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  cn,
} from '@sudobility/ui/components';
import { DeadlineField } from '../common/DeadlineField';
import { FieldLabel } from '../common/parts';
import { DealerNFTSelector } from '../dealer/DealerNFTSelector';
import {
  CATEGORIES,
  ConditionType,
  encodeConditionData,
  encodeOracleId,
  getNow,
  toChainDate,
  type DealerMarketForm,
  type SportCode,
} from '@sudobility/heavymath_lib';
import { useTexts } from '../host';
import {
  CreateButton,
  CreateMarketPanel,
  MarketPreview,
  NoPermissionNotice,
} from './CreateMarketPanel';

export interface TournamentChoice {
  id: number;
  name: string;
}

export interface TournamentFormViewProps {
  sportCode: SportCode;
  /** The dealer's NFTs, permission and the create transaction. */
  dealer: DealerMarketForm;
  /** The panel's header, with an optional element before it. */
  title: string;
  leading?: ReactNode;
  /** What the selector picks from (teams of a league, or tournaments). */
  choices: TournamentChoice[];
  preselectedId?: number;
  selectLabel: string;
  selectPlaceholder: string;
  /** The oracle's league/tournament id and the team, for the choice made. */
  resolve: (choiceId: number) => { oracleGameId: number; teamId: number };
  /** The market's title and description; `verb` is "wins"/"does not win". */
  describe: (
    choice: TournamentChoice | undefined,
    choiceId: number,
    verb: string
  ) => { title: string; description: string };
  /** The preview line under the form. */
  preview: (choice: TournamentChoice, verb: string) => string;
}

const MIN_DEADLINE_MS = 24 * 60 * 60 * 1000;

/**
 * The form a dealer creates a tournament market with ("team X wins / does
 * not win tournament Y"). `TournamentMarketForm` picks the team of a league;
 * `TeamTournamentMarketForm` picks the tournament of a team.
 */
export function TournamentFormView({
  sportCode,
  dealer,
  title,
  leading,
  choices,
  preselectedId,
  selectLabel,
  selectPlaceholder,
  resolve,
  describe,
  preview,
}: TournamentFormViewProps) {
  const texts = useTexts();
  const {
    isDealer,
    dealerTokenIds,
    selectedTokenId: selectedNFTTokenId,
    onSelectTokenId: setSelectedNFTTokenId,
    hasPermission,
    isPermissionLoading,
    createMarket,
    isCreating,
  } = dealer;

  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(
    preselectedId ?? null
  );
  const [expectation, setExpectation] = useState<'1' | '0'>('1');
  const [deadline, setDeadline] = useState('');

  if (!isDealer) return null;

  const tokenId = selectedNFTTokenId;
  if (tokenId === undefined) return null;

  if (!isPermissionLoading && !hasPermission) {
    return <NoPermissionNotice />;
  }

  const now = getNow();
  const deadlineDate = deadline ? new Date(deadline) : null;
  const isDeadlineValid =
    deadlineDate !== null &&
    deadlineDate.getTime() - now.getTime() >= MIN_DEADLINE_MS;
  const canSubmit = selectedId !== null && isDeadlineValid && !isCreating;

  const selected = choices.find(c => c.id === selectedId);
  const verb =
    expectation === '1'
      ? texts.inlineCreateMarket.wins
      : texts.inlineCreateMarket.doesNotWin;

  const handleSubmit = async () => {
    if (!canSubmit || !selectedId || !deadlineDate) return;

    const { oracleGameId, teamId } = resolve(selectedId);
    const oracleId = encodeOracleId(sportCode, oracleGameId);
    const chainDeadline = toChainDate(deadlineDate);
    const deadlineBigInt = BigInt(Math.floor(chainDeadline.getTime() / 1000));

    const conditionData = encodeConditionData({
      type: ConditionType.Tournament,
      teamId,
      expectation: expectation === '1',
    }) as `0x${string}`;

    const market = describe(selected, selectedId, verb);

    await createMarket({
      tokenId: BigInt(tokenId),
      category: BigInt(CATEGORIES.SPORTS),
      subCategory: BigInt(sportCode),
      deadline: deadlineBigInt,
      description: `${market.title}\n${market.description}`,
      oracleId,
      conditionData,
    });

    setIsExpanded(false);
  };

  const expectationButton = (value: '1' | '0', label: string) => (
    <Pressable
      onClick={() => setExpectation(value)}
      className={cn(
        'flex-1 px-2 py-2 rounded-lg border items-center transition-colors',
        expectation === value
          ? 'border-primary bg-primary/10'
          : 'border-border hover:bg-accent'
      )}
    >
      <Text
        as='span'
        className={cn(
          'text-xs font-medium',
          expectation === value ? 'text-primary' : 'text-foreground'
        )}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <CreateMarketPanel
      title={title}
      leading={leading}
      isExpanded={isExpanded}
      onToggle={() => setIsExpanded(!isExpanded)}
    >
      <Box className='px-4 pb-4'>
        <DealerNFTSelector
          tokenIds={dealerTokenIds}
          selectedTokenId={selectedNFTTokenId}
          onSelect={setSelectedNFTTokenId}
        />
        <Box className='flex flex-col md:flex-row md:items-end gap-4'>
          {/* Team or tournament */}
          <Box className='flex-1 min-w-0'>
            <FieldLabel className='mb-2'>{selectLabel}</FieldLabel>
            <Select
              value={selectedId !== null ? String(selectedId) : undefined}
              onValueChange={val => setSelectedId(Number(val))}
            >
              <SelectTrigger>
                {selectedId !== null ? (
                  <SelectValue />
                ) : (
                  <Text as='span' className='text-sm text-muted-foreground'>
                    {selectPlaceholder}
                  </Text>
                )}
              </SelectTrigger>
              <SelectContent>
                {choices.map(choice => (
                  <SelectItem key={choice.id} value={String(choice.id)}>
                    {choice.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Box>

          {/* Expectation */}
          <Box className='md:w-48'>
            <FieldLabel className='mb-2'>
              {texts.market.conditionExpectation}
            </FieldLabel>
            <Box className='flex flex-row gap-1'>
              {expectationButton('1', texts.market.conditionWins)}
              {expectationButton('0', texts.market.conditionDoesNotWin)}
            </Box>
          </Box>

          {/* Deadline */}
          <Box className='md:w-52'>
            <FieldLabel>{texts.markets.deadline}</FieldLabel>
            <DeadlineField
              value={deadline}
              onChange={setDeadline}
              fallback={now}
            />
            {deadline && !isDeadlineValid ? (
              <Text className='mt-1 text-xs text-destructive'>
                {texts.markets.deadlineMinimum}
              </Text>
            ) : null}
          </Box>

          <CreateButton
            onClick={handleSubmit}
            disabled={!canSubmit}
            isPending={isCreating}
            className='px-4'
          />
        </Box>

        {selected ? (
          <MarketPreview
            label={texts.inlineCreateMarket.market}
            className='mt-3'
          >
            {preview(selected, verb)}
          </MarketPreview>
        ) : null}
      </Box>
    </CreateMarketPanel>
  );
}
