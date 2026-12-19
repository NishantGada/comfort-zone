export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  star: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
};

export type Theme = {
  colors: ThemeColors;
  /** Status bar icon colour that stays readable on `background`. */
  statusBar: 'light' | 'dark';
};
