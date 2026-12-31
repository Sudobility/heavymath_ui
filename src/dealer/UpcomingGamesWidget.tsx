import { Box, Heading, Pressable, Text } from '@sudobility/ui/components';
import { SkeletonBlock } from '../common/parts';
import { Icon, useNavigation, useTexts } from '../host';
import { plural } from '../texts';
import type { SportMarketCount } from '@sudobility/heavymath_lib';

export interface UpcomingGamesWidgetProps {
  /**
   * The dealer's markets counted per sport, most first
   * (`useDealerMarketCountsBySport` of `@sudobility/heavymath_lib`).
   */
  sportCounts: SportMarketCount[] | undefined;
  isLoading: boolean;
}

/** A dealer's markets counted per sport, each linking to the sport. */
export function UpcomingGamesWidget({
  sportCounts,
  isLoading,
}: UpcomingGamesWidgetProps) {
  const texts = useTexts();
  const { href, go } = useNavigation();

  return (
    <Box className='p-6 rounded-lg border border-border bg-card'>
      <Heading
        level={3}
        size='base'
        weight='semibold'
        className='text-base tracking-normal mb-4'
      >
        {texts.dealer.marketsBySport}
      </Heading>

      {isLoading ? (
        <Box className='space-y-2'>
          {[1, 2, 3].map(i => (
            <SkeletonBlock key={i} className='h-8' />
          ))}
        </Box>
      ) : !sportCounts || sportCounts.length === 0 ? (
        <Box className='text-sm text-center py-4'>
          <Text align='center' className='text-sm text-muted-foreground'>
            {texts.dealer.noSportsMarkets}
          </Text>
          <Pressable
            href={href('/sports')}
            onClick={e => go('/sports', e)}
            className='mt-2 inline-block text-sm'
          >
            <Text as='span' className='text-sm text-primary hover:underline'>
              {texts.dealer.browseSports}
            </Text>
          </Pressable>
        </Box>
      ) : (
        <Box className='space-y-2'>
          {sportCounts.map(({ sportCode, slug, count }) => {
            const path = `/sports/${slug}`;
            return (
              <Pressable
                key={sportCode}
                href={href(path)}
                onClick={e => go(path, e)}
                className='flex flex-row items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors'
              >
                <Box className='flex flex-row items-center gap-2'>
                  <Icon name={slug} className='w-5 h-5 text-muted-foreground' />
                  <Text as='span' className='text-sm font-medium'>
                    {texts.nav[slug]}
                  </Text>
                </Box>
                <Text as='span' className='text-sm text-muted-foreground'>
                  {plural(
                    count,
                    texts.dealer.marketCountOne,
                    texts.dealer.marketCountOther
                  )}
                </Text>
              </Pressable>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
