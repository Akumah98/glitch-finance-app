import { Theme } from './theme';

declare module './theme' {
  export interface ThemeColors {
    primary: string;
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    error: string;
    warning: string;
    info: string;
  }

  export interface ThemeSpacing {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  }

  export interface ThemeRadius {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  }

  export interface Theme {
    colors: ThemeColors;
    spacing: ThemeSpacing;
    radius: ThemeRadius;
  }

}
