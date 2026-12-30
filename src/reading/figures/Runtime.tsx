import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useSite } from '../../core/nav';
import { Icon } from '../../core/icon';
import { Figure, Listing, Grid } from './Elements';

function Sequence() {
  const { t } = useSite();
  const messages = [
    [0, 1, t('创建或找回同一次任务', 'Create or recover the run')],
    [2, 1, t('认领任务与代数', 'Claim run and generation')],
    [2, 2, t('执行模型与工具调用', 'Call model and tools')],
    [2, 1, t('持久化检查点', 'Commit checkpoint')],
    [1, 0, t('向在线读者发送更新', 'Publish a live update')],
    [0, 1, t('重新打开，读取进度', 'Reconnect and read progress')],
  ] as const;
  return (
    <div className="run-sheet">
      <div className="lane-key">
        {[
          ['01', t('浏览器', 'Browser')],
          ['02', 'PostgreSQL'],
          ['03', 'Worker'],
        ].map(([n, name]) => (
          <div key={n}>
            <span>{n}</span>
            {name}
          </div>
        ))}
      </div>
      <div className="threads">
        {messages.map(([from, to, caption], i) => (
          <div
            key={i}
            className={
              'dispatch ' +
              (i === 3 ? 'commit ' : '') +
              (from === to
                ? 'local-action'
                : from === 0 || to === 0
                  ? 'client-action'
                  : 'agent-action')
            }
            style={{ '--dispatch': i } as CSSProperties}
          >
            <span>{caption}</span>
            {from !== to ? (
              <div className={'arrow-trace ' + (to < from ? 'reverse' : '')} aria-hidden="true">
                <i />
                <Icon name="right" size={16} />
              </div>
            ) : (
              <i className="cycle-mark" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>
      <div className="lane-end" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

function Lease() {
  const { t, motion } = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const [phase, step] = useState(motion ? 0 : 3),
    [active, play] = useState(false);
  const started = useRef(false);
  const phases = [
    {
      at: '00',
      id: 'A · 07',
      title: t('A 拿到第 7 代', 'A holds generation 7'),
      body: t(
        '从这里开始，假设 A 停顿，错过后续心跳。',
        'Suppose A stalls here and misses all subsequent heartbeats.'
      ),
    },
    {
      at: '44',
      id: 'A · 07',
      title: t('最后一秒仍有效', 'One second remains'),
      body: t(
        'A 和第 7 代都对，过期时间仍大于当前时刻。',
        'A and generation 7 match. The expiry is still in the future.'
      ),
    },
    {
      at: '45',
      id: '—',
      title: t('恰好到点，写入被拒', 'The boundary is exclusive'),
      body: t(
        '第 45 秒，严格大于不再成立。此时还没有新的认领者。',
        'At 45 seconds the strict comparison fails, even before a new claim.'
      ),
    },
    {
      at: '46',
      id: 'B · 08',
      title: t('B 接手，迟到的 A 不能写', 'B takes over, A is fenced out'),
      body: t(
        '此时只有 B 带第 8 代能通过身份核对。B 拿第 7 代也不行。',
        'Only B with generation 8 passes the identity check. Even B with 7 fails.'
      ),
    },
  ];
  useEffect(() => {
    if (!motion) {
      play(false);
      step(3);
      return;
    }
    if (started.current) return;
    const io = new IntersectionObserver(
      ([item]) => {
        if (item.isIntersecting && !started.current) {
          started.current = true;
          play(true);
          io.disconnect();
        }
      },
      { threshold: 0.45 }
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [motion]);
  useEffect(() => {
    if (!active) return;
    if (phase === 3) {
      play(false);
      return;
    }
    const timer = setTimeout(() => step(phase + 1), phase === 0 ? 1750 : 1560);
    return () => clearTimeout(timer);
  }, [active, phase]);
  const choose = (n: number) => {
    started.current = true;
    step(n);
    play(false);
  };
  const action = active
    ? t('暂停', 'Pause')
    : phase === 3
      ? t('重放', 'Replay')
      : t('继续', 'Play');
  const now = phases[phase];
  return (
    <div ref={ref} className="lease-sequence">
      <div className="lease-page" data-phase={phase} style={{ '--choice': phase } as CSSProperties}>
        <div className="lease-display">
          <div>
            <small>{t('时间', 'Time')}</small>
            <strong>
              {now.at} <sup>s</sup>
            </strong>
          </div>
          <div>
            <small>{t('有效身份 / 代数', 'Valid worker / generation')}</small>
            <strong>{now.id}</strong>
          </div>
          <button
            className="lease-play"
            onClick={() => {
              started.current = true;
              if (phase === 3) step(0);
              play(!active);
            }}
          >
            <Icon name={active ? 'pause' : phase === 3 ? 'replay' : 'play'} size={16} />
            {action}
          </button>
        </div>
        <div className="lease-bar">
          <i aria-hidden="true" />
          {phases.map((p, i) => (
            <button key={p.at} aria-pressed={phase === i} onClick={() => choose(i)}>
              <span />
              {p.at} s
            </button>
          ))}
        </div>
        <div className="lease-legend" aria-live={active ? 'off' : 'polite'}>
          <b>{now.title}</b>
          <p>{now.body}</p>
        </div>
      </div>
      <details className="six-checks">
        <summary>{t('查看原函数的六次身份检查', 'See all six identity checks')}</summary>
        <Grid
          name={t('六次租约身份检查', 'Six lease identity cases')}
          columns={[
            t('时间', 'Time'),
            t('当前记录', 'Record'),
            t('写入身份', 'Caller'),
            t('通过', 'Valid'),
          ]}
          rows={[
            [44, 'A / 7', 'A / 7', true],
            [45, 'A / 7', 'A / 7', false],
            [46, 'B / 8', 'A / 7', false],
            [46, 'B / 8', 'A / 8', false],
            [46, 'B / 8', 'B / 7', false],
            [46, 'B / 8', 'B / 8', true],
          ].map(([at, record, by, ok]) => [
            at + ' s',
            record,
            by,
            ok ? <b>{t('是', 'Yes')}</b> : t('否', 'No'),
          ])}
        />
      </details>
    </div>
  );
}
export function Runtime({ kind, index }: { kind: string; index: number }) {
  const { t } = useSite();
  if (kind === 'retry-code')
    return (
      <Listing
        name="durable_repository.py"
        index={index}
        caption={t(
          '自动重试条件之一。usage_snapshot 缺字段时也会走到默认值。',
          'One retry check. A missing counter in usage_snapshot also gets the default.'
        )}
        source={
          'def _automatic_retry_is_safe(run: Run) -> bool:\n    usage = run.usage_snapshot if isinstance(run.usage_snapshot, dict) else {}\n    return int(usage.get("model_requests") or 0) == 0 and int(\n        usage.get("tool_calls") or 0\n    ) == 0'
        }
      />
    );
  if (kind === 'run-map')
    return (
      <Figure
        index={index}
        caption={t(
          '一次运行的读写顺序。图中省略了中间的 API 和协调器。SSE 用于推送已落盘的变化。',
          'Read and write order with the API and coordinator elided. SSE conveys changes after persistence.'
        )}
      >
        <Sequence />
      </Figure>
    );
  if (kind === 'lease')
    return (
      <Figure
        index={index}
        caption={t(
          '四个时间点，间距为示意。点时间可逐步看。假定 A 尚未调用模型或工具，其余重试条件均满足。',
          'Four instants, not to scale. Select a time to inspect it. No model or tool call has started and other retry conditions are met.'
        )}
      >
        <Lease />
      </Figure>
    );
  return (
    <Listing
      name="durable_repository.py"
      index={index}
      caption={t(
        '租约身份核对的完整条件。等于过期时间也会失败。',
        'The lease identity test in full. Equality with the deadline fails.'
      )}
      source={
        'return bool(\n    run is not None\n    and run.worker_id == worker_id\n    and run.lease_generation == lease_generation\n    and run.lease_expires_at is not None\n    and _aware(run.lease_expires_at) > now\n)'
      }
    />
  );
}
