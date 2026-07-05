import { useWindowDimensions } from 'react-native';
import { LANDING_BREAKPOINT } from '@/theme/landingTheme';

export function useLandingLayout() {
  const { width } = useWindowDimensions();
  const isWide = width >= LANDING_BREAKPOINT;
  const isTablet = width >= 600 && width < LANDING_BREAKPOINT;
  return { width, isWide, isTablet };
}
