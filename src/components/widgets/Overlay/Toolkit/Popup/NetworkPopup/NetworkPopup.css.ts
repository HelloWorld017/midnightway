import { css } from '@emotion/react';
import type { Theme } from '@emotion/react';

export const headerStyle = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
`;

export const titleStyle = (theme: Theme) => css`
  color: ${theme.surface.fillPrimary};
  font-family: ${theme.fonts.content};
  font-size: 1.5rem;
  font-weight: 700;
`;

export const controlsStyle = css`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const buttonStyle = (theme: Theme) => css`
  padding: 0.7rem 1rem;
  border-radius: 0.8rem;
  background: ${theme.surface.bgElevated};
  color: ${theme.surface.fillPrimary};
  font-family: ${theme.fonts.content};
  font-size: 1.1rem;

  &:hover {
    background: ${theme.surface.bgElevatedHover};
  }
  &:disabled {
    opacity: 0.5;
  }
`;

export const iconButtonStyle = (theme: Theme) => css`
  ${buttonStyle(theme)};
  display: flex;
  font-size: 1.5rem;
`;

export const cardsStyle = css`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  margin-bottom: 1rem;
`;

export const cardStyle = (theme: Theme) => css`
  min-width: 0;
  padding: 0.9rem;
  border-radius: 1rem;
  background: ${theme.surface.bgElevated};
  color: ${theme.surface.fillPrimary};
  font-family: ${theme.fonts.content};
`;

export const captionStyle = (theme: Theme) => css`
  color: ${theme.surface.fillSecondary};
  font-family: ${theme.fonts.content};
  font-size: 1rem;
  line-height: 1.4;
`;

export const valueStyle = css`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 1.15rem;
  font-weight: 600;
  white-space: nowrap;
`;

export const listStyle = css`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  list-style: none;
`;

export const itemStyle = (theme: Theme) => css`
  border-radius: 1rem;
  background: ${theme.surface.bgElevated};
`;

export const itemButtonStyle = (theme: Theme) => css`
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  padding: 1rem;
  color: ${theme.surface.fillPrimary};
  text-align: left;
  border-radius: 1rem;
  &:hover {
    background: ${theme.surface.bgElevatedHover};
  }
`;

export const itemIconStyle = css`
  font-size: 1.8rem;
  display: flex;
`;
export const itemTextStyle = css`
  flex: 1;
  min-width: 0;
`;
export const itemNameStyle = (theme: Theme) => css`
  display: block;
  overflow: hidden;
  color: ${theme.surface.fillPrimary};
  font-family: ${theme.fonts.content};
  font-size: 1.2rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const actionsStyle = css`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0 1rem 1rem;
`;

export const inputStyle = (theme: Theme) => css`
  width: 100%;
  margin: 1rem 0;
  padding: 0.8rem;
  border-radius: 0.7rem;
  border: 1px solid ${theme.surface.fillSecondary};
  color: ${theme.surface.fillPrimary};
  background: ${theme.surface.bgBase};
  font-family: ${theme.fonts.content};
  font-size: 1.2rem;
`;

export const errorStyle = (theme: Theme) => css`
  color: ${theme.surface.fillPrimary};
  font-family: ${theme.fonts.content};
  font-size: 1.1rem;
  padding: 0.8rem 0;
  overflow-wrap: anywhere;
`;
