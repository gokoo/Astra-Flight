import { useSite } from '../../core/nav';
import { Figure, Listing, Grid, Zoom } from './Elements';

export function Practice({ kind, index }: { kind: string; index: number }) {
  const { t } = useSite();
  switch (kind) {
    case 'orders':
      return (
        <Figure
          index={index}
          caption={t(
            '二次开发都花 8 万元。订单金额翻倍，成本占比减半。图长对应订单额。',
            'Both customisations cost ¥80,000. Doubling the price halves the ratio. Length encodes total order value.'
          )}
        >
          <div className="order-sheet graphic-paper">
            <div className="diagram-heading">
              <span>{t('订单金额', 'Order value')}</span>
              <b>{t('二次开发成本占比', 'Customisation cost share')}</b>
            </div>
            {[
              ['80', '10%', 50],
              ['160', '5%', 100],
            ].map(([total, pct, wide]) => (
              <div key={total} className="order-line">
                <div>
                  <b>{t(total + ' 万元', '¥' + Number(total) / 100 + 'm')}</b>
                  <strong>{pct}</strong>
                </div>
                <div>
                  <span style={{ width: wide + '%' }} />
                  <i />
                </div>
              </div>
            ))}
            <div className="key-legend">
              <span>{t('二次开发 8 万元', '¥80k customisation')}</span>
              <span>{t('订单其余金额', 'Remainder')}</span>
            </div>
          </div>
        </Figure>
      );
    case 'weights':
      return (
        <Figure
          index={index}
          caption={t(
            '第一项固定为 90 分，权重 60%。表内保留中间值与是否能给出最终得分的区别。',
            'Item one stays at 90 with weight 60%. A subtotal can exist before a final mark is available.'
          )}
        >
          <Grid
            name={t('第二项的四种状态', 'Four states of the second item')}
            columns={[
              t('第二项', 'Item 2'),
              t('有效权重', 'Weight'),
              t('加权和', 'Sum'),
              t('最终分', 'Final'),
            ]}
            rows={[
              [t('待输入', 'Pending'), '100%', 54, <b>{t('留空', 'Blank')}</b>],
              [t('已评 0 分', 'Scored 0'), '100%', 54, <b>54</b>],
              [t('得 100 分', 'Scored 100'), '100%', 94, 94],
              [t('明确剔除', 'Excluded'), '60%', 54, 90],
            ]}
          />
        </Figure>
      );
    case 'formula-inputs':
      return (
        <Figure
          index={index}
          caption={t(
            '第一项固定贡献 54 分。第二项占 40%，零目标按 100 分计，完成率得分最高 120 分。',
            'Item one contributes 54. Item two weighs 40%, earns 100 for a zero target and caps completion at 120 points.'
          )}
        >
          <Grid
            name={t('目标和完成值对评分的影响', 'How target and actual values affect scoring')}
            columns={[
              t('目标', 'Target'),
              t('完成值', 'Actual'),
              t('第二项', 'Item 2'),
              t('最终分', 'Final'),
            ]}
            rows={[
              [t('未填', 'Blank'), t('未填', 'Blank'), t('待输入', 'Pending'), '—'],
              [0, t('未填', 'Blank'), 100, <b>94</b>],
              [100, t('未填', 'Blank'), t('待输入', 'Pending'), '—'],
              [100, 130, 120, 102],
            ]}
          />
        </Figure>
      );
    case 'perf-code':
      return (
        <Listing
          name="scoring_engine.py · _weighted"
          index={index}
          caption={t(
            '原函数节选，调整了换行。权重看有效项，分子只用已得分的项。是否完成由上层单独判断。',
            'Excerpt with line breaks adjusted. All active items count in the denominator, only scored ones in the numerator. Completion is checked separately.'
          )}
          source={
            'weight = sum(\n    (decimal(line["weight"]) for line in lines\n     if line["active"]), Decimal(0)\n)\nscored = [line for line in lines\n          if line["active"] and line["score"] is not None]\ntotal = sum(\n    (decimal(line["score"]) * decimal(line["weight"])\n     for line in scored), Decimal(0)\n)'
          }
        />
      );
    case 'lesson-plan':
      return (
        <Figure
          index={index}
          caption={t(
            '从课程第三问里抽出的带教安排。每一步都能看见，什么时候该轮到新人自己开口。',
            'The mentoring plan drawn from the third answer. You can see exactly when the new hire takes the lead.'
          )}
        >
          <div className="course-sample">
            <div>
              <span className="mono">03 / 05</span>
              <h3>
                {t('结束时，新人能独立做什么？', 'What should a new hire be able to do alone?')}
              </h3>
              <ol>
                {[
                  [
                    t('第 5–8 周', 'Weeks 5–8'),
                    t('自己主持一次，带教人陪同', 'Lead a meeting with a mentor present'),
                  ],
                  [
                    t('第 9–12 周', 'Weeks 9–12'),
                    t('独立主持需求沟通会', 'Run a client requirements meeting alone'),
                  ],
                  [
                    t('验收', 'Review'),
                    t(
                      '交会议记录，由带教人或负责人确认',
                      'Submit minutes for the mentor or lead to review'
                    ),
                  ],
                ].map(([week, todo]) => (
                  <li key={week}>
                    <span>{week}</span>
                    <b>{todo}</b>
                  </li>
                ))}
              </ol>
            </div>
            <Zoom id="lesson" />
          </div>
        </Figure>
      );
    default:
      return (
        <Figure
          index={index}
          caption={t(
            '原课节选。右侧高亮来自关键词命中，可以点开看原图。字符数是留存的两次完整输出长度。',
            'The course highlights keyword hits. Open the image to inspect them. Counts use both saved answers in full.'
          )}
        >
          <div className="trace-sample">
            <div className="trace-readout">
              <span className="mono">03.03 &nbsp; / &nbsp; {t('同一份任务', 'Same task')}</span>
              {[
                [t('直接起草', 'Direct draft'), '1,997', '0'],
                [t('先答五问', 'After five questions'), '1,709', '35'],
              ].map(([title, n, hits]) => (
                <div key={n}>
                  <b>{title}</b>
                  <p>
                    {n}
                    <small>{t('字符', 'chars')}</small>
                  </p>
                  <span>
                    {t('规则命中 ', 'Rule hits ')}
                    {hits}
                  </span>
                </div>
              ))}
            </div>
            <Zoom id="trace" />
          </div>
        </Figure>
      );
  }
}
