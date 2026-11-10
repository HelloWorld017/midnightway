import { css } from '@emotion/react';
import type { Theme } from '@emotion/react';

export const backdropStyle = (theme: Theme) => css`
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.2rem;
  background: ${theme.colors.glass.bgBase};
`;

export const dialogStyle = (theme: Theme) => css`
  position: static;
  margin: 0;
  border: 0;
  width: 100%;
  padding: 1.6rem;
  border-radius: 1.2rem;
  background: ${theme.surface.bgElevated};
  color: ${theme.surface.fillPrimary};
  font-family: ${theme.fonts.content};
`;

export const titleStyle = css`
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 1rem;
`;
