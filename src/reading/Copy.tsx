import { useState, useEffect, useRef } from 'react';
import { useSite } from '../core/nav';
import { copyText } from '../core/io';
import { Icon } from '../core/icon';

type CopyProps = { value: string; short?: boolean; label?: string; onCopy?: () => void };

export function Copy({ value, short = false, label, onCopy }: CopyProps) {
  const { t } = useSite(),
    [state, set] = useState<'idle' | 'copied' | 'error'>('idle');
  const clear = useRef<number>(0);
  useEffect(() => () => clearTimeout(clear.current), []);
  const action = label ?? (short ? t('复制代码', 'Copy code') : t('复制链接', 'Copy link'));
  return (
    <button
      className="clip"
      onClick={async () => {
        const ok = await copyText(value);
        set(ok ? 'copied' : 'error');
        if (ok) onCopy?.();
        clearTimeout(clear.current);
        clear.current = window.setTimeout(() => set('idle'), 2400);
      }}
    >
      <Icon name={state === 'copied' ? 'check' : label ? 'copy' : 'share'} size={16} />
      <span data-status={state} aria-live="polite">
        {state === 'idle'
          ? action
          : state === 'copied'
            ? t('已复制', 'Copied')
            : t('复制失败', 'Copy failed')}
      </span>
    </button>
  );
}
