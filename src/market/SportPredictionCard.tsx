import type { Market } from '@sudobility/heavymath_indexer_client';
import { Box, Pressable, Text } from '@sudobility/ui/components';
import { MarketStatusBadge } from './MarketStatusBadge';
import { Icon, useNavigation, useTexts } from '../host';
import { fill } from '../texts';
import {
  decodeOracleId,
  formatDate,
  formatUSDC,
  getSportSlug,
  isValidSportsOracleId,
  type SportCode,
} from '@sudobility/heavymath_lib';

// Category identity colours (data, not theme chrome): one distinct colour
// per sport. The theme has no token for ten categories.
const SPORT_COLORS: Record<SportCode, string> = {
  1: 'bg-green-500',
  2: 'bg-orange-500',
  3: 'bg-amber-700',
  4: 'bg-red-500',
  5: 'bg-blue-500',
  6: 'bg-emerald-600',
  7: 'bg-red-600',
  8: 'bg-purple-600',
  9: 'bg-teal-500',
  10: 'bg-indigo-500',
};

export interface SportPredictionCardProps {
  prediction: {
    id: string;
    marketId: string;
    percentage: number;
    amount: string;
    createdAt: string;
    hasClaimed: boolean;
    market?: Market;
  };
  /**
   * Claims the winnings of a resolved market (the lib's
   * `useClaimWinningsWithToast().mutateAsync`); a rejection is logged.
   */
  onClaimWinnings: (params: { marketId: bigint }) => Promise<unknown>;
  isClaimingWinnings?: boolean;
  /** Claims the refund of a cancelled or abandoned market, likewise. */
  onClaimRefund: (params: { marketId: bigint }) => Promise<unknown>;
  isClaimingRefund?: boolean;
}

const ACTION = 'px-3 py-1.5 rounded-lg transition-colors';

/** One of the user's predictions, with its claim or refund action. */
export function SportPredictionCard({
  prediction,
  onClaimWinnings,
  isClaimingWinnings = false,
  onClaimRefund,
  isClaimingRefund = false,
}: SportPredictionCardProps) {
  const texts = useTexts();
  const { href, go } = useNavigation();

  const market = prediction.market;
  const hasClaimed = prediction.hasClaimed;
  const canClaim = market?.status === 'Resolved' && !hasClaimed;
  const canRefund =
    (market?.status === 'Cancelled' || market?.status === 'Abandoned') &&
    !hasClaimed;

  // Decode sport context from oracleId
  const sportInfo = (() => {
    const oracleId = (market as { oracleId?: string | null })?.oracleId;
    if (!oracleId) return null;
    try {
      const hex = oracleId as `0x${string}`;
      if (!isValidSportsOracleId(hex)) return null;
      const { sportCode, gameId } = decodeOracleId(hex);
      const slug = getSportSlug(sportCode);
      return { sportCode, gameId, slug };
    } catch {
      return null;
    }
  })();

  const handleClaim = async () => {
    try {
      await onClaimWinnings({ marketId: BigInt(prediction.marketId) });
    } catch (error) {
      console.error('Failed to claim winnings:', error);
    }
  };

  const handleRefund = async () => {
    try {
      await onClaimRefund({ marketId: BigInt(prediction.marketId) });
    } catch (error) {
      console.error('Failed to claim refund:', error);
    }
  };

  const sportColor = sportInfo ? SPORT_COLORS[sportInfo.sportCode] : null;
  const marketPath = `/markets/${prediction.marketId}`;
  const gamePath = sportInfo?.slug
    ? `/sports/${sportInfo.slug}/games/${sportInfo.gameId}`
    : null;

  return (
    <Box className='p-4 rounded-lg border border-border bg-card'>
      <Box className='flex flex-row items-start justify-between gap-4'>
        <Box className='flex-1 min-w-0'>
          <Box className='flex flex-row items-center gap-2 mb-1'>
            {/* Sport icon badge */}
            {sportInfo?.slug && sportColor ? (
              <Box
                className={`w-6 h-6 rounded-full ${sportColor} flex items-center justify-center flex-shrink-0`}
              >
                {/* White on the sport's own colour, whatever the theme. */}
                <Icon
                  name={sportInfo.slug}
                  className='w-3.5 h-3.5 text-white'
                />
              </Box>
            ) : null}
            {sportInfo?.slug ? (
              <Text
                as='span'
                className='text-xs text-primary font-medium capitalize'
              >
                {texts.nav[sportInfo.slug]}
              </Text>
            ) : null}
          </Box>

          <Pressable
            href={href(marketPath)}
            onClick={e => go(marketPath, e)}
            className='inline'
          >
            <Text
              as='span'
              className='text-base font-medium text-inherit hover:text-primary transition-colors line-clamp-1'
            >
              {market?.title ||
                market?.description ||
                fill(texts.fallbacks.marketWithId, {
                  id: prediction.marketId,
                })}
            </Text>
          </Pressable>

          <Box className='flex flex-row items-center gap-4 mt-2'>
            <Text as='span' className='text-sm text-muted-foreground'>
              {texts.sportPredictionCard.predicted}{' '}
              <Text as='strong' className='text-sm font-bold text-foreground'>
                {prediction.percentage}%
              </Text>
            </Text>
            <Text as='span' className='text-sm text-muted-foreground'>
              {texts.sportPredictionCard.staked}{' '}
              <Text as='strong' className='text-sm font-bold text-foreground'>
                {formatUSDC(BigInt(prediction.amount))}
              </Text>
            </Text>
            <Text as='span' className='text-sm text-muted-foreground'>
              {formatDate(prediction.createdAt)}
            </Text>
          </Box>

          {/* Link to game page */}
          {gamePath ? (
            <Pressable
              href={href(gamePath)}
              onClick={e => go(gamePath, e)}
              className='inline-block mt-2 text-xs'
            >
              <Text as='span' className='text-xs text-primary hover:underline'>
                {texts.sportPredictionCard.viewGameDetails}
              </Text>
            </Pressable>
          ) : null}
        </Box>

        <Box className='flex flex-row items-center gap-2'>
          {market ? (
            <MarketStatusBadge status={market.status} size='sm' />
          ) : null}

          {canClaim ? (
            <Pressable
              onClick={handleClaim}
              disabled={isClaimingWinnings}
              className={`${ACTION} bg-success hover:bg-success/90`}
            >
              <Text
                as='span'
                className='text-sm font-medium text-success-foreground'
              >
                {isClaimingWinnings
                  ? texts.sportPredictionCard.claiming
                  : texts.sportPredictionCard.claim}
              </Text>
            </Pressable>
          ) : null}

          {canRefund ? (
            <Pressable
              onClick={handleRefund}
              disabled={isClaimingRefund}
              className={`${ACTION} bg-muted hover:bg-muted/80`}
            >
              <Text as='span' className='text-sm font-medium text-foreground'>
                {isClaimingRefund
                  ? texts.sportPredictionCard.claiming
                  : texts.sportPredictionCard.refund}
              </Text>
            </Pressable>
          ) : null}

          {hasClaimed ? (
            <Text
              as='span'
              className='px-3 py-1.5 text-sm rounded-lg bg-muted text-muted-foreground'
            >
              {texts.sportPredictionCard.claimed}
            </Text>
          ) : null}
        </Box>
      </Box>

      {/* Resolution info for resolved markets */}
      {market?.status === 'Resolved' ? (
        <Box className='mt-3 pt-3 border-t border-border'>
          <Box className='flex flex-row items-center gap-4'>
            <Text as='span' className='text-sm text-muted-foreground'>
              {texts.sportPredictionCard.yourPrediction}{' '}
              <Text as='strong' className='text-sm font-bold text-foreground'>
                {prediction.percentage}%
              </Text>
            </Text>
            <Text as='span' className='text-sm text-primary font-medium'>
              {texts.sportPredictionCard.marketResolved}
            </Text>
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}
