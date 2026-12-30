import { useRef, type ComponentProps, type ReactNode, type PointerEvent } from 'react';
import { useSite } from './nav';

export type IconName =
  | 'upRight'
  | 'down'
  | 'right'
  | 'left'
  | 'back'
  | 'play'
  | 'download'
  | 'plus'
  | 'minus'
  | 'close'
  | 'pause'
  | 'replay'
  | 'drag'
  | 'expand'
  | 'search'
  | 'structure'
  | 'check'
  | 'book'
  | 'list'
  | 'sound'
  | 'screen'
  | 'share'
  | 'copy'
  | 'return'
  | 'more'
  | 'eye'
  | 'send'
  | 'resize';
const forms: Record<IconName, ReactNode> = {
  upRight: <path d="M4 20 20 4M5 4h15v15" />,
  down: <path d="M12 2v19m-8-8 8 8 8-8" />,
  right: <path d="M2 12h19m-8-8 8 8-8 8" />,
  left: <path d="M22 12H3m8-8-8 8 8 8" />,
  back: <path d="M21 12H3m8-8-8 8 8 8" />,
  play: <path fill="currentColor" stroke="none" d="m5.8 3 15 9-15 9z" />,
  download: <path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6" />,
  plus: <path d="M12 3v18M3 12h18" />,
  minus: <path d="M3 12h18" />,
  close: <path d="M4 4l16 16M20 4 4 20" />,
  pause: <path strokeWidth="4" d="M7.5 4v16M16.5 4v16" />,
  replay: <path d="M3 9a9 9 0 1 1 1 9M3 3v6h6" />,
  drag: <path d="M1 12h22M6 7l-5 5 5 5m12-10 5 5-5 5" />,
  expand: <path d="M14 3h7v7m0-7-7 7M3 14v7h7m-7 0 7-7" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  structure: <path d="m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5" />,
  check: <path d="m3 13 6 6L21 5" />,
  book: <path d="M12 6C9 4 5 3.5 2 4.5v14c3-1 7-.5 10 1.5 3-2 7-2.5 10-1.5v-14C19 3.5 15 4 12 6Zm0 0v14" />,
  list: <path d="M2 6h20M2 12h20M2 18h20" />,
  sound: <path d="M3 10v4m4-9v14m5-17v20m5-15v10m4-7v4" />,
  screen: <path d="M2 4h20v14H2zM9 21h6" />,
  share: <path d="M6 6H3v15h18V6h-3M12 2v13M7 7l5-5 5 5" />,
  copy: <path d="M8.5 8.5H21V21H8.5zM5.5 15.5H3V3h12.5v2.5" />,
  return: <path d="M21 5v10H4l6-6m-6 6 6 6" />,
  more: <path strokeWidth="3" d="M4 12h1m7 0h1m6 0h1" />,
  eye: (
    <>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  send: <path d="M12 21V3m-8 8 8-8 8 8" />,
  resize: <path d="M9 3v6H3m12 12v-6h6M9 9 3 3m12 12 6 6" />,
};
export function Icon({
  name,
  size = 18,
  weight = 1.65,
  ...rest
}: { name: IconName; size?: number; weight?: number } & ComponentProps<'svg'>) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinejoin="round"
      {...rest}
    >
      {forms[name]}
    </svg>
  );
}
export function Magnet({
  children,
  amt = 7,
  className = '',
}: {
  children: ReactNode;
  amt?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { motion } = useSite();
  function move(e: PointerEvent<HTMLSpanElement>) {
    if (!motion || e.pointerType !== 'mouse') return;
    const b = e.currentTarget.getBoundingClientRect();
    ref.current!.style.transform =
      'translate(' +
      ((e.clientX - b.left) / b.width - 0.5) * amt * 2 +
      'px,' +
      ((e.clientY - b.top) / b.height - 0.5) * amt * 2 +
      'px)';
  }
  return (
    <span
      className={'magnet ' + className}
      onPointerMove={move}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = '';
      }}
    >
      <span ref={ref}>{children}</span>
    </span>
  );
}
