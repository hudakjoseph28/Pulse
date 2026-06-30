import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';
import type { MainTabParamList } from './types';

type Props = {
  name: keyof MainTabParamList;
  color: string;
  size?: number;
  filled?: boolean;
};

export function TabSvgIcon({ name, color, size = 24, filled = false }: Props) {
  const sw = filled ? 0 : 1.8;

  switch (name) {
    case 'Home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="12"
            r="8.5"
            stroke={color}
            strokeWidth={sw || 1.8}
            fill={filled ? color : 'none'}
          />
          <Circle cx="12" cy="12" r="3.2" fill={color} />
        </Svg>
      );

    case 'Grow':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 17l5.5-5.5 4 4L21 7"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M15 7h6v6"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'Me':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="8"
            r="3.8"
            stroke={color}
            strokeWidth="1.8"
            fill={filled ? color : 'none'}
          />
          <Path
            d="M4.5 20.5C4.5 16.9 7.9 14 12 14s7.5 2.9 7.5 6.5"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'CreditAI':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 6h16v10H9.5L6 19.5V16H4V6Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <Path
            d="M7.5 9h9"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <Path
            d="M7.5 12h6"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </Svg>
      );

    default:
      return null;
  }
}
