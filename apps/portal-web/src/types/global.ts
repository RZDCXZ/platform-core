import type { IPrimaryColor, IThemeMode } from '@/types/theme';

export interface IThemeState {
  mode: IThemeMode;
  primary: IPrimaryColor;
}

export interface IGlobalState {
  theme: IThemeState;
}
