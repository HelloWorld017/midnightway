import { IconChevronDown, IconChevronUp } from '@/assets/icons';
import { Collapsible } from '@/components/common/Collapsible';
import { useState } from 'react';
import * as styles from './Connections.css';
import type { ReactNode } from 'react';

type ConnectionItemProps = {
  icon: ReactNode;
  name: string;
  description: string;
  children: ReactNode;
};

export const ConnectionItem = ({ icon, name, description, children }: ConnectionItemProps) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <li css={styles.itemStyle}>
      <button
        css={styles.itemButtonStyle}
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <span css={styles.itemIconStyle}>{icon}</span>
        <span css={styles.itemTextStyle}>
          <span css={styles.itemNameStyle}>{name}</span>
          <span css={styles.captionStyle}>{description}</span>
        </span>
        {expanded ? <IconChevronUp /> : <IconChevronDown />}
      </button>
      <Collapsible orientation="vertical" isVisible={expanded}>
        <div css={styles.actionsStyle} inert={!expanded}>
          {children}
        </div>
      </Collapsible>
    </li>
  );
};
