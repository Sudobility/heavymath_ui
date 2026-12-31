import type { Market } from '@sudobility/heavymath_indexer_client';
import { Box, Heading, Pressable, Text } from '@sudobility/ui/components';
import { MarketStatusBadge } from './MarketStatusBadge';
import { useNavigation, useTexts } from '../host';
import {
  formatDate,
  getMarketDisplayInfo,
  ConditionType,
  decodeConditionData,
} from '@sudobility/heavymath_lib';

export interface MarketCardProps {
  market: Market;
  showCategory?: boolean;
}

const TAG = 'inline-block text-xs font-medium px-1.5 py-0.5 rounded';

/** A market as a card that links to the market's page. */
export function MarketCard({ market, showCategory = true }: MarketCardProps) {
  const texts = useTexts();
  const { href, go } = useNavigation();
  const path = `/markets/${market.id}`;
  const isActive = market.status === 'Active';
  const { category, subcategory, displayTitle, displaySubtitle } =
    getMarketDisplayInfo(market);

  const conditionLabel = (() => {
    if (!market.conditionData) return null;
    try {
      const condition = decodeConditionData(market.conditionData);
      if (condition.type === ConditionType.MatchScore)
        return texts.market.conditionScore;
      if (condition.type === ConditionType.Tournament)
        return texts.market.conditionTournament;
      return null; // Don't show badge for WinLoss (default)
    } catch {
      return null;
    }
  })();

  return (
    <Pressable
      href={href(path)}
      onClick={e => go(path, e)}
      className='block p-6 rounded-lg border border-border bg-card hover:border-primary/50 transition-all hover:shadow-md text-center'
    >
      {/* Header */}
      <Box className='mb-4'>
        <Box className='flex flex-row justify-center mb-2'>
          <MarketStatusBadge status={market.status} />
        </Box>
        {showCategory && (category || subcategory) ? (
          <Box className='flex flex-row items-center justify-center gap-1.5 mb-1'>
            {category ? (
              <Text as='span' className={`${TAG} text-primary bg-primary/10`}>
                {category}
              </Text>
            ) : null}
            {subcategory ? (
              <Text
                as='span'
                className={`${TAG} text-muted-foreground bg-muted`}
              >
                {subcategory}
              </Text>
            ) : null}
            {conditionLabel ? (
              <Text
                as='span'
                className={`${TAG} text-accent-foreground bg-accent`}
              >
                {conditionLabel}
              </Text>
            ) : null}
          </Box>
        ) : null}
        <Heading
          level={3}
          size='base'
          weight='semibold'
          align='center'
          className='text-base tracking-normal text-foreground line-clamp-2'
        >
          {displayTitle}
        </Heading>
      </Box>

      {/* Description */}
      {displaySubtitle ? (
        <Text
          align='center'
          className='text-sm text-muted-foreground mb-4 line-clamp-2'
        >
          {displaySubtitle}
        </Text>
      ) : null}

      {/* Footer */}
      <Box className='flex flex-row items-center justify-center gap-4 pt-4 border-t border-border'>
        <Text as='span' className='text-xs text-muted-foreground'>
          {texts.market.dealer}: {market.dealerAddress.slice(0, 6)}
          ...
          {market.dealerAddress.slice(-4)}
        </Text>
        <Text as='span' className='text-xs text-muted-foreground'>
          {formatDate(market.createdAt)}
        </Text>
      </Box>

      {/* Status indicator */}
      {isActive ? (
        <Box className='mt-3 flex flex-row items-center justify-center gap-2'>
          <Box className='w-2 h-2 bg-success rounded-full animate-pulse'>
            {null}
          </Box>
          <Text as='span' className='text-xs text-success'>
            {texts.market.openForPredictions}
          </Text>
        </Box>
      ) : null}
    </Pressable>
  );
}
