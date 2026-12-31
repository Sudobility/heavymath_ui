import { Box, Heading, Pressable, Text } from '@sudobility/ui/components';
import { useNavigation, useTexts } from '../host';

export interface DealerAccessRequiredProps {
  /** The app path of the page where a Dealer NFT is obtained. */
  becomeDealerPath?: string;
}

/**
 * Shown instead of a dealer page to a connected wallet without a Dealer
 * NFT. The app's route guard decides when (routing stays in the app).
 */
export function DealerAccessRequired({
  becomeDealerPath = '/become-dealer',
}: DealerAccessRequiredProps) {
  const texts = useTexts();
  const { href, go } = useNavigation();

  return (
    <Box className='min-h-screen flex items-center justify-center'>
      <Box className='text-center max-w-md p-8'>
        <Heading
          level={1}
          size='xl'
          weight='semibold'
          align='center'
          className='text-xl sm:text-2xl leading-tight tracking-tight mb-4'
        >
          {texts.dealer.accessRequired}
        </Heading>
        <Text align='center' className='text-base text-muted-foreground mb-6'>
          {texts.dealer.accessRequiredDescription}
        </Text>
        <Pressable
          href={href(becomeDealerPath)}
          onClick={e => go(becomeDealerPath, e)}
          className='inline-block px-6 py-3 rounded-lg bg-primary hover:bg-primary/90 transition-colors'
        >
          <Text
            as='span'
            className='text-base font-medium text-primary-foreground'
          >
            {texts.dealer.getDealerNft}
          </Text>
        </Pressable>
      </Box>
    </Box>
  );
}
