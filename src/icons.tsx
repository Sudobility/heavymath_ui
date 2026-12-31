/**
 * The icons the components draw, by name. A host app may hand in its own set
 * once (`HeavymathUiProvider icons`); a name it leaves out falls back to the
 * matching icon of `@sudobility/ui/components`, or to a text glyph where the
 * contract has none.
 */
import type { ComponentType } from 'react';
import {
  ChevronDownIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  StarIcon,
  StarIconSolid,
  Text,
} from '@sudobility/ui/components';
import type { SportSlug } from '@sudobility/heavymath_lib';

/**
 * Any component that takes a `className` (size and colour) and an optional
 * accessible label: the contract's icons, heroicons on the web, Svg icons on
 * React Native.
 */
export type IconComponent = ComponentType<{
  className?: string;
  'aria-label'?: string;
}>;

/** Every icon the components ask for. A sport's icon is named by its slug. */
export type HeavymathIconName =
  | SportSlug
  | 'chevronDown'
  | 'close'
  | 'copy'
  | 'dealer'
  | 'disconnect'
  | 'document'
  | 'favorite'
  | 'favoriteSolid'
  | 'portfolio'
  | 'profile'
  | 'settings';

/** A text glyph, for a name the contract has no icon for. */
export function glyph(char: string): IconComponent {
  const Glyph: IconComponent = ({ className, 'aria-label': label }) => (
    <Text as='span' className={className} aria-label={label}>
      {char}
    </Text>
  );
  Glyph.displayName = `Glyph(${char})`;
  return Glyph;
}

export const DEFAULT_HEAVYMATH_ICONS: Record<HeavymathIconName, IconComponent> =
  {
    soccer: glyph('⚽'),
    basketball: glyph('🏀'),
    nfl: glyph('🏈'),
    baseball: glyph('⚾'),
    hockey: glyph('🏒'),
    rugby: glyph('🏉'),
    f1: glyph('🏎'),
    mma: glyph('🥊'),
    handball: glyph('🤾'),
    volleyball: glyph('🏐'),
    chevronDown: ChevronDownIcon,
    close: glyph('x'),
    copy: glyph('⧉'),
    dealer: glyph('💼'),
    disconnect: glyph('⏻'),
    document: DocumentTextIcon,
    favorite: StarIcon,
    favoriteSolid: StarIconSolid,
    portfolio: glyph('🎟'),
    profile: glyph('👤'),
    settings: Cog6ToothIcon,
  };
