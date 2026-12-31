import {
  Box,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@sudobility/ui/components';
import type { SeasonOption } from '@sudobility/heavymath_lib';

export interface SeasonSelectorProps {
  seasons: SeasonOption[];
  selectedSeason: string;
  onSeasonChange: (season: string) => void;
  isLoading?: boolean;
}

/** Picks the season a sports page shows. */
export function SeasonSelector({
  seasons,
  selectedSeason,
  onSeasonChange,
  isLoading = false,
}: SeasonSelectorProps) {
  if (isLoading) {
    return (
      <Box className='animate-pulse bg-muted rounded rounded-lg h-10 w-32'>
        {null}
      </Box>
    );
  }

  if (seasons.length === 0) {
    return null;
  }

  return (
    <Select value={selectedSeason} onValueChange={onSeasonChange}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {seasons.map(season => (
          <SelectItem key={season.value} value={season.value}>
            {season.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
