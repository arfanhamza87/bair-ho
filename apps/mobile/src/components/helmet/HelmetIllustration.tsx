import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';
import type { HelmetCategory } from '@/types/helmet';

/**
 * Simple drawn helmet illustrations (side view), one per style. Used until real
 * photos of BairHo's helmet stock exist. Decorative: the card text names the helmet.
 */
export function HelmetIllustration({ category, size = 72 }: { category: HelmetCategory; size?: number }) {
  const shell = colors.accent.DEFAULT;
  const visor = colors.content.secondary;
  const trim = colors.surface.DEFAULT;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* Shell (dome) */}
      <Path
        d={
          category === 'open_face'
            ? 'M18 62 C18 30 38 14 58 14 C78 14 90 30 90 52 L90 64 L70 64 L70 54 C70 48 66 44 60 44 L40 44 C34 44 30 50 30 58 L30 64 L18 64 Z'
            : 'M16 60 C16 28 38 12 60 12 C80 12 92 30 92 52 L92 80 C92 84 89 86 85 86 L30 86 C22 86 16 80 16 72 Z'
        }
        fill={shell}
      />
      {/* Visor / face opening */}
      {category === 'open_face' ? (
        <Path d="M34 48 L70 48 L74 76 L40 76 Z" fill={visor} opacity={0.35} />
      ) : (
        <Path d="M54 36 L90 36 C92 36 93 38 93 40 L93 56 C93 58 92 60 90 60 L50 60 C48 60 47 58 48 56 Z" fill={visor} />
      )}
      {/* Modular hinge + split line */}
      {category === 'modular' ? (
        <>
          <Path d="M46 62 L92 62" stroke={trim} strokeWidth={2.5} />
          <Rect x={40} y={56} width={10} height={10} rx={5} fill={trim} />
        </>
      ) : null}
      {/* Chin vent for full face */}
      {category === 'full_face' ? <Path d="M70 70 L84 70 L84 76 L70 76 Z" fill={trim} /> : null}
      {/* Stripe */}
      <Path d="M24 40 C30 26 42 20 56 18" stroke={colors.content.DEFAULT} strokeWidth={3} strokeLinecap="round" opacity={0.6} fill="none" />
    </Svg>
  );
}
