import {
  Box,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@sudobility/ui/components';
import { FieldLabel } from '../common/parts';
import { useTexts } from '../host';
import { fill } from '../texts';

export interface DealerNFTSelectorProps {
  tokenIds: bigint[];
  selectedTokenId: bigint | undefined;
  onSelect: (tokenId: bigint) => void;
}

/** Picks which Dealer NFT creates a market; hidden with one NFT or none. */
export function DealerNFTSelector({
  tokenIds,
  selectedTokenId,
  onSelect,
}: DealerNFTSelectorProps) {
  const texts = useTexts();

  if (tokenIds.length <= 1) return null;

  return (
    <Box className='md:w-44'>
      <FieldLabel>{texts.dealer.selectNFT}</FieldLabel>
      <Select
        value={
          selectedTokenId !== undefined ? String(selectedTokenId) : undefined
        }
        onValueChange={val => onSelect(BigInt(val))}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {tokenIds.map(id => (
            <SelectItem key={String(id)} value={String(id)}>
              {fill(texts.dealer.tokenLabel, { id: String(id) })}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Box>
  );
}
