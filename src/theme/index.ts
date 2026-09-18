import { TextStyle } from 'react-native';

export interface Theme {
  name: 'dark' | 'light';
  colors: {
    background: string;
    backgroundAlt: string;
    surface: string;
    surfaceRaised: string;
    border: string;
    text: string;
    textDim: string;
    textFaint: string;
    neon: string;
    neonDim: string;
    neonGlow: string;
    danger: string;
    dangerGlow: string;
    gold: string;
    overlay: string;
    ledBackground: string;
  };
  gradients: {
    background: readonly [string, string, string];
    glowTop: readonly [string, string];
    glowBottom: readonly [string, string];
  };
}

export const darkTheme: Theme = {
  name: 'dark',
  colors: {
    background: '#060A08',
    backgroundAlt: '#0A120D',
    surface: '#0E1712',
    surfaceRaised: '#132018',
    border: '#1E3226',
    text: '#F2FFF7',
    textDim: '#8FA89A',
    textFaint: '#54685D',
    neon: '#2BFF88',
    neonDim: '#17994F',
    neonGlow: 'rgba(43, 255, 136, 0.35)',
    danger: '#FF3B4E',
    dangerGlow: 'rgba(255, 59, 78, 0.45)',
    gold: '#FFD75E',
    overlay: 'rgba(3, 6, 4, 0.82)',
    ledBackground: '#02120A',
  },
  gradients: {
    background: ['#060A08', '#0A140E', '#061009'] as const,
    glowTop: ['rgba(43, 255, 136, 0.10)', 'rgba(43, 255, 136, 0)'] as const,
    glowBottom: ['rgba(23, 153, 79, 0)', 'rgba(23, 153, 79, 0.08)'] as const,
  },
};

export const lightTheme: Theme = {
  name: 'light',
  colors: {
    background: '#F2F7F3',
    backgroundAlt: '#E8F1EA',
    surface: '#FFFFFF',
    surfaceRaised: '#F7FBF8',
    border: '#D4E3D8',
    text: '#0B1A11',
    textDim: '#4C6355',
    textFaint: '#8AA394',
    neon: '#0BA85A',
    neonDim: '#0A7A43',
    neonGlow: 'rgba(11, 168, 90, 0.25)',
    danger: '#D92638',
    dangerGlow: 'rgba(217, 38, 56, 0.35)',
    gold: '#C99A17',
    overlay: 'rgba(242, 247, 243, 0.9)',
    ledBackground: '#04170D',
  },
  gradients: {
    background: ['#F2F7F3', '#E9F3EC', '#EFF7F0'] as const,
    glowTop: ['rgba(11, 168, 90, 0.10)', 'rgba(11, 168, 90, 0)'] as const,
    glowBottom: ['rgba(11, 168, 90, 0)', 'rgba(11, 168, 90, 0.06)'] as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const typography = {
  title: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 1.5,
  } as TextStyle,
  heading: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 0.5,
  } as TextStyle,
  subheading: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.3,
  } as TextStyle,
  body: {
    fontSize: 16,
    fontWeight: '400',
  } as TextStyle,
  caption: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.4,
  } as TextStyle,
  button: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  } as TextStyle,
  led: {
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
    letterSpacing: 2,
  } as TextStyle,
} as const;
