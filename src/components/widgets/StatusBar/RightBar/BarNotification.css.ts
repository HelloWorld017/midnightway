import { css } from '@emotion/react';
import type { Theme } from '@emotion/react';

export const notificationIconStyle = (theme: Theme) => css`
  position: relative;
  display: flex;
  color: ${theme.surface.fillPrimary};
  font-size: 1.6rem;
  flex: 0 0 auto;
`;

export const badgeStyle = (theme: Theme) => css`
  position: absolute;
  top: -0.45rem;
  right: -0.6rem;
  min-width: 1rem;
  height: 1rem;
  padding: 0 0.2rem;
  border-radius: 1rem;
  background: ${theme.surface.fillHighlight};
  color: ${theme.surface.fillHighlightText};
  font-family: ${theme.fonts.content};
  font-size: 0.65rem;
  font-weight: 700;
  line-height: 1rem;
  text-align: center;
`;
