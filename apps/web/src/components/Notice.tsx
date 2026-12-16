import type { ReactNode } from 'react';
import { Icon } from './Icon';

type Props = { kind: 'info' | 'warn' | 'error'; children: ReactNode; live?: 'polite' | 'assertive' };

/** One inline message for every error or missing capability (camera, bob, model, voice). */
export function Notice({ kind, children, live }: Props) {
  const role = live === 'assertive' ? 'alert' : live === 'polite' ? 'status' : undefined;
  return (
    <div className={`notice notice-${kind}`} role={role}>
      <Icon name={kind === 'info' ? 'info' : 'alert'} />
      <div>{children}</div>
    </div>
  );
}
