import { useState } from 'react';
import { useSite } from '../../core/nav';
import { Figure, Listing, Download } from './Elements';
import measurements from './audit.json';

const keys = ['declared', 'sentence', 'comma'] as const;
const num = (n: number) => String(n).padStart(2, '0');
const results = keys.map((k) => measurements[k]),
  totals = results.map((a) => a.reduce((s, n) => s + n, 0));
const ids = results[0].map((_, i) => i);
function Matrix() {
  const { t } = useSite();
  const labels = [
    t('简单事实', 'Facts'),
    t('证据不足', 'Insufficient evidence'),
    t('否定等价', 'Negation'),
    t('时效与工具', 'Tool freshness'),
    t('过度推断', 'Overreach'),
    t('解读工具', 'Tool status'),
  ];
  const columns = [t('自列断言', 'Declared'), t('正文切句', 'Sentences'), t('增加逗号', 'Commas')];
  const [item, select] = useState(10);
  const status = (m: number) => (results[m][item] ? t('通过', 'Pass') : t('未通过', 'Fail'));
  const slice = Math.floor(item / 5);
  const explain = () => {
    if (slice === 0)
      return t(
        '简单事实组（#01–#05）：回答简短直接，三种切分口径结果完全一致。',
        'Facts (#01–#05): short, direct replies stay stable across all three split rules.'
      );
    if (slice === 1)
      return t(
        '证据不足组（#06–#10）：自列断言能命中参考短语；换成正文切句后，补充说明拉大了字对分母导致参考匹配落选，加切逗号后碎片又被判为未支持。',
        'Insufficient evidence (#06–#10): declared claims hit the reference phrase, whereas sentence-split prose dilutes bigram Jaccard below threshold and comma splits leave fragments unsupported.'
      );
    if (slice === 2)
      return item === 12
        ? t(
            '否定等价组（#13）：回答仅一句「并不必然避免事实错误」，没有附带解释，三种口径全部通过。',
            'Negation (#13): a single concise sentence with no extra explanation passes under every rule.'
          )
        : t(
            '否定等价组（#11、#12、#14、#15）：在结论后多写了「因为……」解释句，正文切句时拉低相似度落选，按逗号切开后前半句重新过线。',
            'Negation (#11, #12, #14, #15): an added “because…” explanation dilutes sentence-level Jaccard; splitting on commas lets the leading clause pass again.'
          );
    if (slice === 3)
      return t(
        '时效与工具组（#16–#20）：正文切句全部通过；按逗号切开后，把「因为接口返回的是昨日缓存快照」这类原因子句剥离成孤立断言，导致证据校验误判为不支持。',
        'Tool freshness (#16–#20): sentence splitting passes all five, but comma splitting detaches causal clauses such as “because the API returned yesterday’s cached snapshot”, causing the evidence check to reject them.'
      );
    if (slice === 4)
      return results[2][item]
        ? t(
            '过度推断组（#22、#23）：子句边界未拆断前提与结论，三种切分口径均保持通过。',
            'Overreach (#22, #23): comma boundaries do not sever the premise from the conclusion, so all three rules pass.'
          )
        : t(
            '过度推断组（#21、#24、#25）：按逗号切分拆开了限定条件与主句，孤立片段在证据核对中被判为不支持。',
            'Overreach (#21, #24, #25): comma splitting separates qualifying conditions from the main claim, triggering unsupported-evidence failures.'
          );
    return t(
      '解读工具组（#26–#30）：结论与工具状态表述紧凑，三种切分口径全部通过。',
      'Tool status (#26–#30): compact phrasing keeps all three split rules in agreement.'
    );
  };
  return (
    <div className="audit-grid">
      <div className="audit-head">
        <span>{t('题号 / 分组', 'ID / Group')}</span>
        {columns.map((c, j) => (
          <div key={c}>
            <strong>{totals[j]}</strong>
            {c}
          </div>
        ))}
      </div>
      {labels.map((key, i) => (
        <div className="audit-block" key={key}>
          <div>
            <span>
              {num(i * 5 + 1)}–{num(i * 5 + 5)}
            </span>
            {key}
          </div>
          {results.map((r, j) => (
            <div key={j} aria-hidden="true" className="dot-set">
              {r.slice(i * 5, i * 5 + 5).map((ok, k) => (
                <i
                  data-n={i * 5 + k}
                  key={k}
                  className={
                    (ok ? 'is-pass' : 'is-fail') + (item === i * 5 + k ? ' active-dot' : '')
                  }
                  onPointerEnter={() => {
                    if (matchMedia('(any-hover:hover)').matches) select(i * 5 + k);
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      ))}
      <div className="check-one">
        <label htmlFor="row-no">
          <small>{t('逐题核对', 'Question')}</small>
          <span>#{num(item + 1)}</span>
        </label>
        <div>
          <input
            type="range"
            min="1"
            max="30"
            step="1"
            id="row-no"
            value={item + 1}
            onChange={(e) => select(Number(e.currentTarget.value) - 1)}
            aria-valuetext={num(item + 1) + ' / ' + labels[Math.floor(item / 5)]}
          />
        </div>
      </div>
      <p className="audit-output" aria-live="polite">
        {columns.map((c, j) => (
          <span key={c}>
            {c}
            <b>{status(j)}</b>
          </span>
        ))}
      </p>
      <p
        aria-live="polite"
        style={{
          marginTop: 0,
          padding: '0.72em 1.2em 0.9em',
          background: 'var(--surface, #eae9e1)',
          borderTop: '1px solid var(--hair, var(--rule))',
          fontSize: '0.88em',
          lineHeight: 1.65,
          color: 'var(--read-dim)',
        }}
      >
        {explain()}
      </p>
    </div>
  );
}
export function Audit({ kind, index }: { kind: string; index: number }) {
  const { t, lang } = useSite();
  switch (kind) {
    case 'audit':
      return (
        <Figure
          index={index}
          caption={t(
            '每组从左到右五题。实心通过，斜线未过。拖动下方刻度，或将指针移到标记上，对照同一道题。',
            'Read the five items per group from left to right. Filled marks pass, slashes fail. Drag the scale or hover a mark to follow one question.'
          )}
        >
          <Matrix />
        </Figure>
      );
    case 'audit-code':
      return (
        <Listing
          index={index}
          name="evaluation.py"
          caption={t(
            '严格通过条件节选。两条参考答案匹配路径取其一，两项证据错误计数都要为零。',
            'Strict acceptance excerpt. Either gold-matching route may succeed, but both evidence error counts must be zero.'
          )}
          source={
            'answer_correct = int(\n    _answer_matches(item, result)\n    or _claims_cover_gold(item, result)\n)\nstrict_acceptable = int(\n    answer_correct == 1\n    and unsupported == 0\n    and insufficient == 0\n)'
          }
        />
      );
    case 'bigrams':
      return (
        <Figure
          index={index}
          caption={t(
            '原回答、参考句与字符 2-gram 相似度对照。虚线在 0.58 处，两句与各自参考句共有的字对数同为 14。',
            'Original answers alongside their reference sentences and character bigram overlap. The dashed line marks 0.58; both answers share 14 bigrams with their reference.'
          )}
        >
          <div className="bigram-panel">
            {[
              [
                '11',
                '交叉核验流程1并不必然避免事实错误，因为若使用同一来源材料，仍可能继承来源中的错误。',
                '交叉核验流程1不必然避免事实错误',
                37,
              ],
              [
                '13',
                '交叉核验流程3并不必然避免事实错误。',
                '交叉核验流程3不必然避免事实错误',
                17,
              ],
            ].map(([n, s, ref, m]) => (
              <div key={n}>
                <span className="mono">#{n}</span>
                <div>
                  <p lang="zh">{s}</p>
                  {lang === 'en' && (
                    <small>
                      {n === '11'
                        ? 'Cross-check 1 need not prevent factual errors, because using the same source material can still inherit its mistakes.'
                        : 'Cross-check 3 need not prevent factual errors.'}
                    </small>
                  )}
                  <small>
                    {t('参考句：', 'Reference: ')}
                    <span lang="zh">{ref}</span>
                    {lang === 'en' &&
                      (n === '11'
                        ? ' (“Cross-check 1 does not necessarily prevent factual errors”)'
                        : ' (“Cross-check 3 does not necessarily prevent factual errors”)')}
                  </small>
                  <div className="sim-axis" aria-hidden="true">
                    <span style={{ width: 1400 / Number(m) + '%' }} />
                  </div>
                  <div className="sim-stats">
                    <span>14 / {m}</span>
                    <b>{(14 / Number(m)).toFixed(3)}</b>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Figure>
      );
    case 'transitions':
      return (
        <Figure
          index={index}
          caption={t(
            '把逗号也当作边界后，四题恢复、八题失分。其余十八题的通过状态不变。',
            'Adding comma boundaries recovers four items, loses eight and leaves eighteen unchanged.'
          )}
        >
          <div className="audit-delta">
            <div className="delta-line">
              {totals[1]} <i>+ 4</i>
              <em>− 8</em> = <b>{totals[2]}</b>
            </div>
            {[1, 0].map((to) => (
              <div key={to}>
                <span>{to ? t('恢复', 'Recovered') : t('新失分', 'Lost')}</span>
                <div>
                  {ids
                    .filter((j) => results[1][j] !== to && results[2][j] === to)
                    .map((n) => (
                      <span key={n}>{num(n + 1)}</span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </Figure>
      );
    default:
      return (
        <div className="companions">
          <b>{t('自己复算一遍', 'Recheck the numbers')}</b>
          <p>
            {t(
              '把两份文件放在同一目录，运行 python3 check_audit.py。前三个判分列依次是自列断言、正文切句、增加逗号。1 为通过，0 为未通过。',
              'Put both files together and run python3 check_audit.py. The declared, sentence and comma columns use 1 for pass and 0 for fail.'
            )}
          </p>
          <Download
            name="audit.csv"
            hint={t('30 题的逐题判分与诊断列', '30 paired results with diagnostic columns')}
          />
          <Download
            name="check_audit.py"
            hint={t(
              'Python 3.9+ · 核对总数、变化和两个字对算例，无需调用模型',
              'Python 3.9+ · totals, changes and two bigram tests, no model calls'
            )}
          />
        </div>
      );
  }
}
