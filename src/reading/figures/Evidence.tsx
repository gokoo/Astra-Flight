import { useSite } from '../../core/nav';
import { Figure, Listing, Grid, Download } from './Elements';
import outcomes from './outcomes.json';
import replay from './replay.json';

export function Evidence({ kind, index }: { kind: string; index: number }) {
  const { t } = useSite();
  switch (kind) {
    case 'read-counts': {
      const name = t(
        '同一条外层记录，内部结果可能为 skipped、ok 或 failed。每行后三列相加等于该批完成数。',
        'Adapter results for completed steps. The last three columns in each row add up to its total.'
      );
      return (
        <Figure index={index} caption={name}>
          <Grid
            name={name}
            columns={[
              t('批次', 'Batch'),
              t('完成', 'Total'),
              t('跳过', 'Skip'),
              t('成功', 'OK'),
              t('失败', 'Fail'),
            ]}
            rows={(['original', 'added'] as const).map((key, i) => {
              const row = outcomes[key];
              return [i + 1, replay[key].reads, row.skipped, <b>{row.ok}</b>, row.failed];
            })}
          />
        </Figure>
      );
    }
    case 'caps': {
      const { delta_by_step: d, delta_ms: saved } = replay.original;
      return (
        <Figure
          index={index}
          caption={t(
            '第一批，按步骤设预算的离线重放。耗时取自整步记录，差额不等于整批报告提前交付的时间。',
            'First batch, budgets applied to whole step durations offline. The gap cannot be read as a delivery time reduction.'
          )}
        >
          <div className="clip-proportions">
            <strong>
              {((d.load_project_markdown / saved) * 100).toFixed(2)}
              <small>%</small>
            </strong>
            <span>{t('差额来自读取项目材料', 'of the gap comes from project lookup')}</span>
            <div aria-hidden="true">
              <span style={{ width: (d.load_project_markdown / saved) * 100 + '%' }} />
            </div>
          </div>
          <Grid
            name={t('重放的时长差额', 'Clipped durations')}
            columns={[t('步骤', 'Step'), t('预算', 'Budget'), t('差额（秒）', 'Gap in s')]}
            rows={[
              [
                t('项目读取', 'Project lookup'),
                '30 s',
                <b>{(d.load_project_markdown / 1000).toFixed(3)}</b>,
              ],
              [t('分块评分', 'Chunk scoring'), '120 s', (d.score_chunks / 1000).toFixed(3)],
              [t('校准', 'Calibration'), '60 s', (d.calibrate_scores / 1000).toFixed(3)],
              [
                t('其余三步合计', 'Other three steps'),
                '15–90 s',
                (
                  (d.summarize + d.export_match_pdf + d.derive_interview_updates) /
                  1000
                ).toFixed(3),
              ],
            ]}
          />
        </Figure>
      );
    }
    case 'adapter':
      return (
        <Listing
          index={index}
          name="project_data.py + runner.py"
          caption={t(
            '两层状态的示意代码，省略配置关闭、取消和异常上抛等分支。',
            'Pseudocode for two levels of state. Disabled, cancelled and uncaught exceptions are omitted.'
          )}
          source={
            'def lookup():\n    if should_skip():\n        return {"status": "skipped"}\n    try:\n        return {"status": "ok", "data": request()}\n    except Exception:\n        return {"status": "failed"}\n\noutput = lookup()\nsave(output)\nstep.status = "completed"'
          }
        />
      );
    case 'outcome':
      return (
        <Figure
          index={index}
          caption={t(
            '每个标记代表一条超过 30 秒的已完成步骤。上下两组按记录顺序划分，统计单位是步骤，不对应人数。',
            'Each mark is one completed step over 30 seconds. The groups follow record order. They count steps, not people.'
          )}
        >
          <div className="tailmarks">
            {[
              [t('前 933 次', 'First 933'), outcomes.original.tail_ok, t('成功', 'succeeded')],
              [t('后 500 次', 'Next 500'), outcomes.added.tail_failed, t('失败', 'failed')],
            ].map(([label, n, status]) => (
              <div key={label}>
                <div>
                  <span>{label}</span>
                  <b>
                    {n} {status}
                  </b>
                </div>
                <div aria-hidden="true">
                  {Array.from({ length: Number(n) }, (_, k) => (
                    <i key={k} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <Grid
            name={t('按实际返回状态核对', 'Adapter outcomes')}
            columns={[
              t('批次', 'Batch'),
              t('完成', 'Total'),
              t('跳过', 'Skip'),
              t('成功', 'OK'),
              t('失败', 'Fail'),
              'P95',
            ]}
            rows={[
              [
                t('第一批', 'Batch 1'),
                replay.original.reads,
                outcomes.original.skipped,
                <b>{outcomes.original.ok}</b>,
                outcomes.original.failed,
                replay.original.p95 + ' s',
              ],
              [
                t('第二批', 'Batch 2'),
                replay.added.reads,
                outcomes.added.skipped,
                outcomes.added.ok,
                <b>{outcomes.added.failed}</b>,
                replay.added.p95 + ' s',
              ],
            ]}
          />
        </Figure>
      );
    case 'decimal':
      return (
        <Figure
          index={index}
          caption={t(
            '构造的三位评委。表头是维度权重，最后一列保留所有小数。',
            'Invented panel of three. Column headers give dimension weights. Subtotals keep their full precision.'
          )}
        >
          <Grid
            name={t('四项加权', 'Weighted subtotals')}
            columns={[t('评委', 'Judge'), '30%', '25%', '25%', '20%', t('小计', 'Subtotal')]}
            rows={[
              ['A', 80, 80, 80, 80, 80],
              ['B', 80, 80, 80, 80, 80],
              ['C', '80.1', '80.5', 84, 80, <b>81.155</b>],
            ]}
          />
        </Figure>
      );
    case 'rounding':
      return (
        <Figure
          index={index}
          caption={t(
            '同一条舍入边界的两侧。打印 20 位有效数字。脚本用整数分数作独立参照。',
            'Opposite sides of the tie, shown to 20 significant digits. An integer fraction is the independent check.'
          )}
        >
          <div className="two-values">
            {[
              [t('旧版从分项计算', 'Computed with Number'), '80.384999999999990905', '80.38'],
              [t('直接写入 80.385', 'Literal 80.385'), '80.385000000000005116', '80.39'],
            ].map(([label, n, r]) => (
              <div key={n}>
                <div>
                  <span>{label}</span>
                  <code>
                    {n.slice(0, 5)}
                    <b>{n.slice(5, 6)}</b>
                    {n.slice(6)}
                  </code>
                </div>
                <strong>{r}</strong>
              </div>
            ))}
          </div>
          <Download
            name="rounding.mjs"
            hint={t(
              'Node.js · 对照字面量、旧计算和整数基准',
              'Node.js · literal, old calculation and integer reference'
            )}
          />
        </Figure>
      );
    case 'score-code':
      return (
        <Listing
          index={index}
          name="scoring.service.ts"
          caption={t(
            '看板汇总的最后一步。十进制累计，保留两位，恰好在中点时向上舍入。',
            'Final dashboard calculation on decimal sums. Round to two places with half-up ties.'
          )}
          source={
            'return weightSum.isZero()\n  ? 0\n  : total.div(weightSum)\n      .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP)\n      .toNumber()'
          }
        />
      );
    default:
      return (
        <Figure
          index={index}
          caption={t(
            '三位评委共评第 1 行。只改评委 A 的一句评语后，总分仍是 80.39，但三位共评人的核对单 SHA-256 摘要全部失效，必须重新确认才能再次正式导出；未参与该行的评委 D 不受影响。',
            'Three judges share row 1. Editing one remark from Judge A leaves the total at 80.39, yet invalidates all three co-reviewers’ SHA-256 approval digests until they re-confirm. Judge D, assigned to a different row, is unaffected.'
          )}
        >
          <Grid
            name={t('更正评语后的确认影响范围', 'Approval blast radius after a remark edit')}
            columns={[
              t('评委', 'Judge'),
              t('负责行', 'Row'),
              t('更正后总分', 'Score'),
              t('旧确认状态', 'Prior approval'),
            ]}
            rows={[
              [
                t('评委 A（修改评语）', 'Judge A (edited remark)'),
                t('第 1 行', 'Row 1'),
                '80.39',
                <b>{t('失效，需重签', 'Invalidated')}</b>,
              ],
              [
                t('评委 B（共同评审）', 'Judge B (co-reviewer)'),
                t('第 1 行', 'Row 1'),
                '80.39',
                <b>{t('失效，需重签', 'Invalidated')}</b>,
              ],
              [
                t('评委 C（共同评审）', 'Judge C (co-reviewer)'),
                t('第 1 行', 'Row 1'),
                '80.39',
                <b>{t('失效，需重签', 'Invalidated')}</b>,
              ],
              [
                t('评委 D（未评此行）', 'Judge D (other row)'),
                t('第 2 行', 'Row 2'),
                '—',
                t('保持有效', 'Still valid'),
              ],
            ]}
          />
        </Figure>
      );
  }
}
