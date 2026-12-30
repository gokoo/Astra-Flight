import { useSite } from '../../core/nav';
import { Icon } from '../../core/icon';
import { Figure, Listing, Grid, Journey, Download } from './Elements';

function Layers() {
  const { t } = useSite();
  const entries = [
    [
      t('采集', 'Ingest'),
      t('花名册、工时、评聘', 'Roster, work logs, assessments'),
      t('来源与批次', 'Source & batch'),
    ],
    [
      t('标准', 'Normalise'),
      t('人、组织、项目经历', 'People, units, project history'),
      t('可核对的事实', 'Verifiable facts'),
    ],
    [
      t('智能', 'Infer'),
      t('技能标签、依据、画像', 'Skills, evidence, profiles'),
      t('带版本的推断', 'Versioned inference'),
    ],
    [
      t('应用', 'Present'),
      t('忙闲雷达、分析、组队', 'Workload radar, analysis, staffing'),
      t('供人判断', 'For review'),
    ],
  ];
  return (
    <div className="layer-print graphic-paper">
      <div className="diagram-heading">
        <span>iHR &nbsp; / &nbsp; DATA MODEL</span>
        <b>{t('两条读取路径', 'Two read paths')}</b>
      </div>
      <ol>
        {entries.map(([title, body, tag], i) => (
          <li key={title}>
            <div className="wire-track" aria-hidden="true">
              <i />
              {i === 1 && (
                <span className="bypass">
                  <Icon name="right" size={14} />
                </span>
              )}
            </div>
            <div className="layer-label">
              <small className="mono">0{i + 1}</small>
              <b>{title}</b>
            </div>
            <div className="layer-detail">
              <strong>{body}</strong>
              <span>{tag}</span>
            </div>
          </li>
        ))}
      </ol>
      <div className="key-legend">
        <span>{t('标准记录直读', 'Direct from records')}</span>
        <span>{t('经画像推断', 'With an inference')}</span>
      </div>
    </div>
  );
}
function Ruler() {
  const { t } = useSite();
  return (
    <div className="signal-plate graphic-paper">
      <div className="diagram-heading">
        <span>01 &nbsp; / &nbsp; 03 MONTHS</span>
        <b>{t('同一个人，两个分母', 'One person, two denominators')}</b>
      </div>
      {[
        [t('项目组队', 'Allocation'), t('12 人天 ÷ 60 出勤日', '12 days ÷ 60 attended'), '20'],
        [
          t('工时填报', 'Time logged'),
          t('384 小时 ÷ 480 应填小时', '384 hours ÷ 480 expected'),
          '80',
        ],
      ].map(([heading, eq, percent]) => (
        <div className="ruler-row" key={heading}>
          <div className="ruler-text">
            <div>
              <b>{heading}</b>
              <span>{eq}</span>
            </div>
            <strong>
              {percent}
              <sup>%</sup>
            </strong>
          </div>
          <div className="strip-scale" aria-hidden="true">
            <span style={{ width: percent + '%' }} />
          </div>
        </div>
      ))}
      <div className="before-after">
        <span>
          <small>{t('接入前', 'Before')}</small>
          <b>{t('不饱和', 'Underallocated')}</b>
        </span>
        <Icon name="right" size={22} />
        <span>
          <small>{t('接入后', 'After')}</small>
          <b>{t('填报饱和', 'Sufficient hours logged')}</b>
        </span>
      </div>
    </div>
  );
}

export function Zhiqing({ kind, index }: { kind: string; index: number }) {
  const { t } = useSite();
  switch (kind) {
    case 'ihr-map':
      return (
        <Figure
          index={index}
          caption={t(
            '事实和推断分开保存。沿红线走，应用可以直接读标准记录。',
            'Facts and inferences have different lifetimes. The red route takes a view directly to the standard records.'
          )}
        >
          <Layers />
        </Figure>
      );
    case 'signal-check':
      return (
        <Figure
          index={index}
          style="threshold"
          caption={t(
            '同一人在项目组队单元，日均出勤 8.2 小时。只改工时填报量，状态就变了。',
            'Same person in a project unit, averaging 8.2 hours of attendance a day. Only the hours logged change.'
          )}
        >
          <Grid
            name={t('固定组队饱和度，改变工时填报量', 'Changing logged hours at fixed allocation')}
            columns={[
              t('组队饱和度', 'Allocation'),
              t('填报小时', 'Hours logged'),
              t('判定', 'Status'),
            ]}
            rows={[
              [
                '0.2',
                '320 / 480',
                <span className="under-hours">{t('不饱和', 'Underallocated')}</span>,
              ],
              [
                '0.2',
                '384 / 480',
                <span className="enough-hours">{t('填报饱和', 'Sufficient hours logged')}</span>,
              ],
            ]}
          />
        </Figure>
      );
    case 'workload-periods':
      return (
        <Figure
          index={index}
          caption={t(
            '按 12 月 2 日推演。12 月考勤已导入，之前各月的工时记录连续。',
            'As of 2 December, with December attendance loaded and complete logs for the prior months.'
          )}
        >
          <Grid
            name={t('三种工作量指标各取哪些月份', 'Months used by each workload measure')}
            columns={[t('指标', 'Measure'), t('取数规则', 'Rule'), t('月份', 'Months')]}
            rows={[
              [
                t('组队饱和度', 'Allocation'),
                t('最近 3 个考勤月', 'Latest 3 attendance months'),
                t('10–12 月', 'Oct–Dec'),
              ],
              [
                t('工时填报率', 'Time logged'),
                t('最近 3 个已结束的填报月', 'Last 3 closed months with logs'),
                t('9–11 月', 'Sep–Nov'),
              ],
              [
                t('计划人天', 'Planned days'),
                t('从下月起算 3 个月', 'Next 3 calendar months'),
                t('次年 1–3 月', 'Jan–Mar next year'),
              ],
            ]}
          />
        </Figure>
      );
    case 'signal-diff':
      return (
        <Figure
          index={index}
          caption={t(
            '窗口对齐的样例。60 个出勤日和 60 个应出勤日恰好相等，不能一般化。',
            'An aligned window. The 60 days attended and 60 expected happen to match in this example.'
          )}
        >
          <Ruler />
        </Figure>
      );
    case 'hours-threshold': {
      const name = t(
        '应填 480 小时。按原视图的舍入和判断顺序计算。',
        '480 expected hours. Rounded and classified in the same order as the original views.'
      );
      return (
        <Figure index={index} caption={name} style="threshold">
          <Grid
            name={name}
            columns={[t('填报小时', 'Hours'), t('保留三位', 'Rounded'), t('状态', 'Status')]}
            rows={[
              [
                335.75,
                '0.699',
                <span className="under-hours">{t('不饱和', 'Underallocated')}</span>,
              ],
              [
                '335.80',
                '0.700',
                <span className="enough-hours">{t('填报饱和', 'Sufficient hours')}</span>,
              ],
            ]}
          />
        </Figure>
      );
    }
    case 'signal-code':
      return (
        <Listing
          scrollable
          index={index}
          name="views.sql · CASE"
          caption={t(
            '摘自 v_workload_radar 的状态判定。CASE 按顺序命中，超负荷优先于填报饱和。',
            'From v_workload_radar. CASE takes the first match, so overload takes priority over sufficient logged hours.'
          )}
          source={
            "WHEN b.att_days = 0 AND b.team_days = 0 THEN '无考勤无组队'\nWHEN b.daily_hours >= 11 OR b.saturation >= 1.2 THEN '超负荷'\n-- 省略非组队单元与缺考勤分支\nWHEN (b.team_days = 0 OR b.saturation < 0.5)\n     AND b.wl_saturation_3m >= 0.7\nTHEN '填报饱和'"
          }
        />
      );
    case 'team-skills':
      return (
        <Figure
          index={index}
          caption={t(
            '两人都能接手接口迁移，只有岑一做过新旧账核对。两岗各需一人，不能兼任。',
            'Both can migrate the API. Only Cen has reconciled ledgers. Each role needs a different person.'
          )}
        >
          <Grid
            name={t('组队算例的两份技能档案', 'Skills in the two staffing profiles')}
            columns={[
              t('候选人', 'Person'),
              t('接口开发', 'API'),
              t('数据库', 'Database'),
              t('新旧账核对', 'Reconciliation'),
            ]}
            rows={[
              [
                t('岑一', 'Cen Yi'),
                t('熟练', 'Skilled'),
                t('熟练', 'Skilled'),
                t('熟练', 'Skilled'),
              ],
              [t('方禾', 'Fang He'), t('熟练', 'Skilled'), t('有经验', 'Some experience'), '—'],
            ]}
          />
        </Figure>
      );
    case 'team-path':
      return (
        <Figure
          index={index}
          caption={t(
            '模型把话听明白，服务先检查资格，再算匹配分。',
            'A model clarifies the request. The service checks eligibility before ranking.'
          )}
        >
          <Journey
            label={t('组队流程', 'Staffing flow')}
            items={[
              [
                t('拆出角色', 'Parse roles'),
                t('后端开发 × 1，对账验证 × 1', 'One API developer, one reconciler'),
              ],
              [
                t('确认优先级', 'Clarify priority'),
                t('已有任务的人，能否协调？', 'May we reassign someone already booked?'),
              ],
              [
                t('限定范围', 'Check eligibility'),
                t('可见范围、职级、排除项', 'Scope, grade, exclusions'),
              ],
              [
                t('排序和选人', 'Rank and fill'),
                t('每排完一个岗位，带走一个人选', 'Every filled slot takes someone off the list'),
              ],
            ]}
          />
        </Figure>
      );
    case 'ranking':
      return (
        <Figure
          index={index}
          caption={t(
            '后端岗位。高优先级三项权重分别为 65%、15%、20%，中优先级为 50%、30%、20%。',
            'Backend scores. Weights move from 65/15/20 at high priority to 50/30/20 at medium.'
          )}
        >
          <Grid
            name={t('不同优先级的匹配分', 'Scores by priority')}
            columns={[
              t('候选人', 'Person'),
              t('技能', 'Skill'),
              t('忙闲', 'Free'),
              t('贡献', 'Impact'),
              t('高', 'High'),
              t('中', 'Mid'),
            ]}
            rows={[
              [t('岑一 A', 'Cen A'), '1.00', '0.30', '0.80', <b>86</b>, 75],
              [t('方禾 B', 'Fang B'), '0.75', '0.95', '0.65', 76, <b>79</b>],
            ]}
          />
        </Figure>
      );
    case 'team-code':
      return (
        <Listing
          index={index}
          name="team.py · suggest_team"
          caption={t(
            '按原函数保留选人顺序的伪代码。省略资格筛选细节和指定人员优先的处理。',
            'Pseudocode preserving selection order. Eligibility filters and named preferences are omitted.'
          )}
          source={
            'taken = set()\nfor r in brief["roles"]:\n    scored = rank_eligible(r, excluding=taken)\n    picks = scored[:r["count"]]\n    taken.update(p["employee_id"] for p in picks)'
          }
        />
      );
    case 'assignment':
      return (
        <Figure
          index={index}
          caption={t(
            '把两条线交叉过来，两岗都有人。用 assignment.py 可以对照两种顺序与穷举结果。',
            'Cross the assignments to fill both roles. The script compares each order with exhaustive enumeration.'
          )}
        >
          <div className="pairing graphic-paper">
            {[false, true].map((solved, k) => (
              <div key={k}>
                <h3>
                  {solved ? t('先对账', 'Reconciliation first') : t('先后端', 'API first')}
                  <b>{k + 1}/2</b>
                </h3>
                <div className="graph-pair">
                  <div>
                    <span>{t('岑一', 'Cen')}</span>
                    <span>{t('方禾', 'Fang')}</span>
                  </div>
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      className="edge-open"
                      d={solved ? 'M0 25H100' : 'M0 75L100 25M0 25L100 75'}
                    />
                    <path
                      className="edge-used"
                      pathLength={1}
                      d={solved ? 'M0 75L100 25M0 25L100 75' : 'M0 25H100'}
                    />
                  </svg>
                  <div>
                    <span>{t('后端', 'API')}</span>
                    <span className={solved ? '' : 'vacant'}>{t('对账', 'Recon.')}</span>
                  </div>
                </div>
                <p>
                  {solved
                    ? t('总分 162', '162 points')
                    : t('总分 86，缺 1 人', '86 points, one vacancy')}
                </p>
              </div>
            ))}
          </div>
        </Figure>
      );
    case 'scarcity':
      return (
        <Figure
          index={index}
          caption={t(
            '按最初的候选人数排序，顺序从 1、2、3、4 变成 1、2、4、3。同分按 A 到 D 选。',
            'A one-time sort by eligible count changes 1, 2, 3, 4 to 1, 2, 4, 3. Break ties alphabetically.'
          )}
        >
          <div className="slot-matrix">
            <Grid
              name={t('四个岗位的资格与分数', 'Eligibility and score for the four roles')}
              columns={[t('岗位', 'Slot'), 'A', 'B', 'C', 'D', t('初始人数', 'Eligible')]}
              rows={[
                [1, '—', '—', '—', 2, 1],
                [2, '—', '—', 2, '—', 1],
                [3, <b>2</b>, '—', 1, 1, 3],
                [4, <b>2</b>, 1, '—', '—', 2],
              ]}
            />
          </div>
        </Figure>
      );
    case 'reroute':
      return (
        <Figure
          index={index}
          caption={t(
            '从空缺的第三岗出发的增广路：让 A 腾出第四岗改接第三岗，再由空闲的 B 补位第四岗。负值代表新增指派的得分，正值代表撤回原指派的扣分，总计多填 1 岗、总分净增 1 分。',
            'An augmenting path starting from vacant slot 3: A leaves slot 4 to cover slot 3 while free candidate B takes slot 4. Negative weights credit a new assignment and positive weights reverse an earlier one, yielding +1 filled slot and +1 total score.'
          )}
        >
          <div className="augment graphic-paper">
            <div className="diagram-heading">
              <span>+1 &nbsp;/&nbsp; {t('已填岗位', 'FILLED')}</span>
              <b>{t('调整前 3 人，调整后 4 人', 'From 3 people to 4')}</b>
            </div>
            <div className="aug-path">
              <b>{t('第三岗', 'Slot 3')}</b>
              <span>
                <small>{t('指派 −2', 'assign −2')}</small>
              </span>
              <b>A</b>
              <span>
                <small>{t('让出 +2', 'release +2')}</small>
              </span>
              <b>{t('第四岗', 'Slot 4')}</b>
              <span>
                <small>{t('指派 −1', 'assign −1')}</small>
              </span>
              <b>B</b>
            </div>
          </div>
        </Figure>
      );
    case 'reroute-code':
      return (
        <Listing
          index={index}
          name="matching.py · residual edges"
          caption={t(
            '复盘原型节选。r 是岗位编号，m 是岗位数，m + p 给候选人一个与岗位不重复的节点编号。',
            'Prototype excerpt. Slot r and person p use disjoint node IDs. Here m is the slot count.'
          )}
          source={
            'if score is None:\n    continue\nif picks[r] == p:\n    edges.append((m + p, r, score))\nelse:\n    edges.append((r, m + p, -score))'
          }
        />
      );
    case 'match-results':
      return (
        <Figure
          index={index}
          caption={t(
            '每行共 19,683 张表。人数相同才比较总分。同分先选编号小的人，候选数相同保留原岗序。没有预先指定人选。',
            'Each row covers 19,683 matrices. Fit is compared only at equal coverage. Ties use person ID or the original slot order. No preassigned people.'
          )}
        >
          <div className="match-report">
            <div className="match-key" aria-hidden="true">
              {[
                t('少填岗位', 'Fewer filled'),
                t('仅总分偏低', 'Lower fit only'),
                t('两项最优', 'Both optimal'),
              ].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            {[
              [t('原始顺序', 'Request order'), 4600, 2148, 12935],
              [t('人选少的先排', 'Scarcest first'), 672, 2594, 16417],
              [t('每选一人就重排', 'Recount each turn'), 192, 2616, 16875],
              [t('最小费用最大流', 'Min-cost max-flow'), 0, 0, 19683],
            ].map(([name, ...v]) => (
              <div className="match-line" key={name}>
                <div>
                  <b>{name}</b>
                  {v.map((n, i) => (
                    <span key={i}>
                      <span className="sr-only">
                        {t(
                          ['少填岗位', '仅总分偏低', '两项最优'][i],
                          ['Fewer filled', 'Lower fit only', 'Both optimal'][i]
                        )}{' '}
                      </span>
                      {Number(n).toLocaleString('en-US')}
                    </span>
                  ))}
                </div>
                <div className="match-bar" aria-hidden="true">
                  {v.map((n, i) => (
                    <i key={i} style={{ width: (100 * Number(n)) / 19683 + '%' }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Figure>
      );
    case 'match-files':
      return (
        <>
          <Download
            name="assignment.py"
            hint={t(
              '两人两岗的 5 种合法安排 · Python 3.8+，无依赖',
              'The five legal arrangements · Python 3.8+, no dependencies'
            )}
          />
          <Download
            name="matching.py"
            hint={t(
              '运行四人反例和全部 19,683 张表 · Python 3.8+，无依赖',
              'Run the four-person case and all 19,683 tables · Python 3.8+, no dependencies'
            )}
          />
        </>
      );
    case 'fusion':
      return (
        <Figure
          index={index}
          caption={t(
            '只展示三个片段，未列全两张榜。单路第一的 A 与 C 都排在 B 后面。',
            'Three selected passages from two longer lists. Both single-list leaders finish behind B.'
          )}
        >
          <div className="fusion-plate graphic-paper">
            <div className="diagram-heading">
              <span>RRF &nbsp; / &nbsp; K = 60</span>
              <b>{t('按融合分排序', 'Sorted by fused score')}</b>
            </div>
            <div className="fusion-legend">
              <span>{t('关键词', 'Keyword')}</span>
              <span>{t('向量', 'Vector')}</span>
            </div>
            {(
              [
                ['B', 2, 3],
                ['A', 1, 0],
                ['C', 0, 1],
              ] as const
            ).map(([id, k, v]) => (
              <div key={id} className="rrf-item">
                <b>{id}</b>
                <div>
                  {[k, v].map((rank, j) =>
                    rank > 0 ? (
                      <span
                        key={j}
                        className={j === 1 ? 'second-source' : ''}
                        style={{ width: 100 / (60 + rank) / 0.0321 + '%' }}
                      >
                        1/{60 + rank}
                      </span>
                    ) : null
                  )}
                </div>
                <span>{((k ? 1 / (60 + k) : 0) + (v ? 1 / (60 + v) : 0)).toFixed(4)}</span>
              </div>
            ))}
          </div>
        </Figure>
      );
    case 'retrieval':
      return (
        <Figure
          index={index}
          caption={t(
            '按检验条件重排的回归样例。五条命中里，只有一条属于当前允许引用的原文。',
            'A regression fixture grouped by reason. One of the five hits is admissible against the current source.'
          )}
        >
          <div className="retrieval-map">
            <div>
              {[
                [t('需要', 'Requested'), 4],
                [t('远端上限', 'Remote limit'), 12],
                [t('实际收到', 'Received'), 5],
                [t('可用', 'Kept'), 1],
              ].map(([label, n]) => (
                <div key={label}>
                  <small>{label}</small>
                  <b>{n}</b>
                </div>
              ))}
            </div>
            <Grid
              name={t('筛选过程', 'Reasons per hit')}
              columns={[t('检查项', 'Check'), t('核对结果', 'Local result'), t('去留', 'Decision')]}
              rows={[
                [t('知识空间', 'Space'), t('其他空间', 'Outside the space'), t('跳过', 'Skip')],
                [t('正文', 'Text'), t('片段已删', 'Passage deleted'), t('跳过', 'Skip')],
                [t('版本', 'Version'), t('已被替代', 'Superseded'), t('跳过', 'Skip')],
                [t('启用状态', 'Enabled'), t('已停用', 'Disabled'), t('跳过', 'Skip')],
                [t('当前文件', 'Current'), t('片段仍在', 'Text found'), <b>{t('保留', 'Keep')}</b>],
              ]}
            />
          </div>
        </Figure>
      );
    case 'substring': {
      const name = t(
        '四次测试都让检索服务返回旧句「需提交纸质清单。」。只换本地正文。',
        'In all four runs the service returns the old Chinese sentence, “Submit a paper list.” Only the local text changes.'
      );
      return (
        <Figure index={index} style="compare-strings" caption={name}>
          <Grid
            name={name}
            columns={[t('本地正文', 'Current text'), t('旧句能通过吗', 'Old text kept?')]}
            rows={[
              [<span lang="zh">需提交纸质清单。</span>, t('通过', 'Yes')],
              [
                <span lang="zh">
                  <em>无</em>需提交纸质清单。
                </span>,
                t('通过', 'Yes'),
              ],
              [<span lang="zh">改为线上申报。</span>, t('丢弃', 'No')],
              [
                <span lang="zh">
                  需提交纸质清单<em>！</em>
                </span>,
                t('丢弃', 'No'),
              ],
            ]}
          />
        </Figure>
      );
    }
    case 'retrieval-code':
      return (
        <Listing
          name="knowledge.py · _infra_hits"
          index={index}
          caption={t(
            '取自 _infra_hits。status 表示现行或已替代，同一份现行文档也可能被修改。',
            'Local verification excerpt. Check status before looking for the exact passage.'
          )}
          source={
            'if not doc or hit.get("status", doc.status) != doc.status or not snippet:\n    continue\nif snippet not in doc.content_md.replace("\\r\\n", "\\n"):\n    continue'
          }
        />
      );
  }
  return null;
}
