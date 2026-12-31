import { UI_PLATFORM } from '@sudobility/ui';
import { Box, Heading, Text } from '@sudobility/ui/components';
import { SkeletonBlock } from '../common/parts';
import { useTexts } from '../host';
import { fill } from '../texts';

export interface DealerNFTListProps {
  tokenIds: bigint[];
  /**
   * Whether each NFT has permissions, in the order of `tokenIds`
   * (`useDealerNFTPermissions(tokenIds)` of `@sudobility/heavymath_lib`);
   * `undefined` while the chain is being read.
   */
  permissions: boolean[] | undefined;
}

/** The Dealer NFTs a wallet owns, and whether each has permissions. */
export function DealerNFTList({ tokenIds, permissions }: DealerNFTListProps) {
  const texts = useTexts();
  // React Native has no grid layout: the cards wrap in a row instead.
  const web = UI_PLATFORM === 'web';

  return (
    <Box>
      <Heading
        level={2}
        size='xl'
        weight='semibold'
        className='text-xl sm:text-2xl leading-tight tracking-tight mb-4'
      >
        {texts.dashboard.nftsTitle}
      </Heading>
      <Box
        className={
          web
            ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3'
            : 'flex flex-row flex-wrap gap-3'
        }
      >
        {tokenIds.map((tokenId, index) => {
          const hasPermissions = permissions?.[index] === true;

          return (
            <Box
              key={tokenId.toString()}
              className={`p-4 rounded-lg border border-border bg-card flex flex-col items-center gap-2 ${
                web ? '' : 'w-[47%]'
              }`}
            >
              <Text
                align='center'
                className='text-lg sm:text-xl font-semibold text-foreground leading-tight tracking-tight'
              >
                {fill(texts.dashboard.nftsTokenId, { id: tokenId.toString() })}
              </Text>
              {permissions ? (
                <Text
                  as='span'
                  className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${
                    hasPermissions
                      ? 'bg-success/10 text-success'
                      : 'bg-warning/10 text-warning'
                  }`}
                >
                  {hasPermissions
                    ? texts.dashboard.nftsHasPermissions
                    : texts.dashboard.nftsNoPermissions}
                </Text>
              ) : (
                <SkeletonBlock className='h-4 w-16' />
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
