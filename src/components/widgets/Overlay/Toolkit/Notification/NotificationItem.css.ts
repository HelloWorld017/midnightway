import { transition } from '@/utils/css/transition';
import { css } from '@emotion/react';
import type { Theme } from '@emotion/react';

export const containerStyle = (theme: Theme) => css`
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.2rem 1.6rem;
  border-radius: 1.6rem;
  background: ${theme.surface.bgSection};
`;

export const expandActionsStyle = (theme: Theme) => css`
  position: absolute;
  z-index: 1;
  inset: 0;
  border-radius: inherit;
  background: transparent;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${theme.surface.fillPrimary};
    outline-offset: -2px;
  }
`;

export const headerStyle = css`
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
`;

export const headerTextContainerStyle = css`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

export const headerTextStyle = (theme: Theme) => css`
  color: ${theme.surface.fillSecondary};
  font-family: ${theme.fonts.title};
  font-weight: 500;
  font-size: 0.8rem;
  line-height: 1rem;
  letter-spacing: -0.02em;
`;

export const expandIndicatorStyle = (theme: Theme) => css`
  flex: 0 0 auto;
  color: ${theme.surface.fillSecondary};
  font-size: 1rem;
`;

export const headerDividerStyle = (theme: Theme) => css`
  background: ${theme.surface.fillLine};
  width: 0.1rem;
  height: 0.4rem;
  transform: rotate(45deg);
  border-radius: 0.2rem;
`;

export const dismissStyle = (theme: Theme) => css`
  position: relative;
  z-index: 2;
  cursor: pointer;
  margin-left: auto;
  margin-top: -0.4rem;
  margin-right: -0.6rem;
  padding: 0.6rem;
  border-radius: 0.6rem;
  color: ${theme.surface.fillSecondary};
  font-size: 1rem;
  background: ${theme.surface.bgElevated};
  transition: ${transition(theme, ['background'])};

  &:hover {
    background: ${theme.surface.bgElevatedHover};
  }

  &:active {
    background: ${theme.surface.bgElevatedActive};
  }
`;

export const contentsStyle = css`
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
`;

export const textContentsStyle = css`
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 0.4rem;
`;

export const titleStyle = (theme: Theme) => css`
  color: ${theme.surface.fillPrimary};
  font-size: 1.2rem;
  font-weight: 600;
  font-family: ${theme.fonts.content};
  line-height: 1.6rem;
  letter-spacing: -0.02em;
  overflow-wrap: break-word;
`;

export const descriptionStyle = (theme: Theme) => css`
  color: ${theme.surface.fillSecondary};
  font-size: 1rem;
  font-family: ${theme.fonts.content};
  line-height: 1.2rem;
  letter-spacing: -0.02em;
  white-space: pre-line;
  overflow-wrap: break-word;

  a {
    position: relative;
    z-index: 2;
  }
`;

export const lineClampStyle = (lines: number) => css`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: ${lines};
  max-height: ${lines}lh;
  overflow: hidden;
`;

export const imageStyle = css`
  flex: 0 0 auto;
  border-radius: 1rem;
  width: 3.2rem;
  height: 3.2rem;
  margin-left: -0.2rem;
  object-fit: cover;
`;

export const actionsStyle = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.4rem;
  padding-top: 0.6rem;
`;

export const actionStyle = (theme: Theme) => css`
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 2rem;
  padding: 0 1rem;
  border-radius: 0.4rem;
  background: ${theme.surface.bgElevated};
  color: ${theme.surface.fillPrimary};
  font-family: ${theme.fonts.content};
  font-size: 0.8rem;
  line-height: 1rem;
  letter-spacing: -0.02em;
  white-space: nowrap;
  transition: ${transition(theme, ['background'])};

  &:hover {
    background: ${theme.surface.bgElevatedHover};
  }

  &:active {
    background: ${theme.surface.bgElevatedActive};
  }
`;
