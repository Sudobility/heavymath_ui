import type { Market } from '@sudobility/heavymath_indexer_client';
import { Box, Heading, Text } from '@sudobility/ui/components';
import { MarketCard } from './MarketCard';
import { useTexts } from '../host';

export interface MarketListProps {
  markets: Market[];
  isLoading?: boolean;
  showCategory?: boolean;
}

const GRID = 'grid md:grid-cols-2 lg:grid-cols-3 gap-6';

/** A grid of market cards, with its loading and empty states. */
export function MarketList({
  markets,
  isLoading = false,
  showCategory = true,
}: MarketListProps) {
  const texts = useTexts();

  if (isLoading) {
    return (
      <Box className={GRID}>
        {Array.from({ length: 6 }).map((_, i) => (
          <MarketCardSkeleton key={i} />
        ))}
      </Box>
    );
  }

  if (markets.length === 0) {
    return (
      <Box className='text-center py-16'>
        <Box className='w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4'>
          <Text as='span' className='text-2xl'>
            📊
          </Text>
        </Box>
        <Heading
          level={3}
          size='lg'
          weight='semibold'
          align='center'
          className='text-lg tracking-normal mb-2'
        >
          {texts.markets.emptyTitle}
        </Heading>
        <Text align='center' className='text-base text-muted-foreground'>
          {texts.markets.emptyDescription}
        </Text>
      </Box>
    );
  }

  return (
    <Box className={GRID}>
      {markets.map(market => (
        <MarketCard
          key={market.id}
          market={market}
          showCategory={showCategory}
        />
      ))}
    </Box>
  );
}

function Bar({ className }: { className: string }) {
  return <Box className={`bg-muted rounded ${className}`}>{null}</Box>;
}

function MarketCardSkeleton() {
  return (
    <Box className='p-6 rounded-lg border border-border bg-card animate-pulse'>
      <Box className='flex flex-row items-start justify-between gap-4 mb-4'>
        <Box className='flex-1'>
          <Bar className='h-3 w-20 mb-2' />
          <Bar className='h-5 w-full mb-1' />
          <Bar className='h-5 w-2/3' />
        </Box>
        <Bar className='h-6 w-16' />
      </Box>
      <Bar className='h-4 w-full mb-2' />
      <Bar className='h-4 w-3/4 mb-4' />
      <Box className='flex flex-row justify-between pt-4 border-t border-border'>
        <Bar className='h-3 w-24' />
        <Bar className='h-3 w-20' />
      </Box>
    </Box>
  );
}
