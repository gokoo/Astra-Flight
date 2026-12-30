import { useState, useRef, type CSSProperties } from 'react';
import { asset, Link, useSite, words as w } from '../../core/nav';
import { Icon } from '../../core/icon';
import { Figure, Listing } from './Elements';

const impressions = [
  {
    src: 'reading/press-color.webp',
    title: w('四色细网', 'Fine CMYK'),
    caption: w(
      '网距 7.5 px，青、品红、黄、黑分别旋转 15°、75°、0°、45°。',
      '7.5 px pitch. Cyan at 15°, magenta 75°, yellow 0°, black 45°. '
    ),
  },
  {
    src: 'reading/press-coarse.webp',
    title: w('四色粗网', 'Coarse CMYK'),
    caption: w('同一组墨色和角度，网距放大到 18 px。', 'Same inks and angles with an 18 px pitch.'),
  },
  {
    src: 'reading/press-mono.webp',
    title: w('单色', 'Monochrome'),
    caption: w('网距 7.5 px，黑墨 45°。', '7.5 px pitch, black at 45°. '),
  },
  {
    src: 'reading/press-continuous.webp',
    title: w('连续色调', 'Continuous'),
    caption: w('原始三维渲染叠橙色圆盘。', 'The original render over an orange disc.'),
  },
];
export function PrintCover() {
  const { lang, openMedia, t } = useSite();
  return (
    <button
      className="press-cover"
      onClick={() => openMedia({ gallery: impressions, index: 0 })}
      aria-label={t('放大查看机械鸟印样', 'Enlarge halftone bird proof')}
    >
      <img
        width={1820}
        height={1200}
        src={asset(impressions[0].src)}
        alt={impressions[0].title[lang]}
      />
      <span className="view-shot">
        <Icon name="expand" size={16} />
      </span>
    </button>
  );
}
function Compare() {
  const { lang, t, tick } = useSite(),
    [image, swap] = useState(0),
    [pct, change] = useState(41),
    [drag, grab] = useState(false);
  const ref = useRef(41);
  const set = (val: number, allowSnap = false) => {
    const next = allowSnap && Math.abs(val - 50) < 2.3 ? 50 : val;
    if (next === 50 && ref.current !== 50) tick('touch');
    ref.current = next;
    change(next);
  };
  return (
    <div className="ink-comparison" style={{ '--cut': pct + '%' } as CSSProperties}>
      <div className="proof-controls" role="group" aria-label={t('印样', 'Proof')}>
        {impressions.slice(0, 3).map((entry, i) => (
          <button
            key={entry.src}
            aria-pressed={image === i}
            onClick={() => {
              swap(i);
              tick('paper');
            }}
          >
            {entry.title[lang]}
          </button>
        ))}
      </div>
      <div className="proof-screen">
        <img
          width="1820"
          height="1200"
          src={asset(impressions[image].src)}
          alt={impressions[image].title[lang]}
        />
        <img
          width="1820"
          height="1200"
          src={asset(impressions[3].src)}
          alt={impressions[3].title[lang]}
        />
        <input
          aria-label={t('移动分界，左侧为原图', 'Compare original on the left with the proof')}
          type="range"
          min="0"
          max="100"
          step=".5"
          value={pct}
          aria-valuetext={t('原图 ', 'Original ') + pct + '%'}
          onChange={(e) => set(Number(e.target.value), drag)}
          onPointerDown={() => grab(true)}
          onPointerUp={() => grab(false)}
          onPointerCancel={() => grab(false)}
          onDoubleClick={() => set(50)}
        />
        <div className="cut" aria-hidden="true">
          <span>
            <Icon name="drag" size={22} />
          </span>
        </div>
      </div>
      <div className="screen-labels">
        <span>{t('原图', 'Original')}</span>
        <span>
          {image === 1 ? '18' : '7.5'} px &nbsp; / &nbsp; {image === 2 ? 'K' : 'CMYK'}
        </span>
      </div>
    </div>
  );
}

export function Press({ index, kind }: { index: number; kind: string }) {
  const { t, lang, openMedia } = useSite();
  if (kind === 'print-compare')
    return (
      <Figure
        index={index}
        wide
        caption={t(
          '拖动分界线，或用方向键对照原图与三种印样。来自 paperprint-fx 的 WebGL 实际输出，网距按渲染时的 CSS 像素标注。',
          'Drag the divider or use arrow keys to compare three proofs with the original. Actual WebGL output from paperprint-fx. Pitch is in CSS pixels at render time.'
        )}
      >
        <Compare />
      </Figure>
    );
  if (kind === 'dot-area')
    return (
      <Figure
        index={index}
        caption={t(
          '理想圆点的相对面积。上方以最深的点为 100%，下方是它对应的半径倍数。',
          'Relative area of ideal dots above, radius as a multiple of the darkest dot’s radius below.'
        )}
      >
        <div className="area-paper graphic-paper">
          {[0.0625, 0.25, 0.5, 0.75, 1].map((n) => (
            <div key={n}>
              <span>{n * 100}%</span>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r={45 * Math.sqrt(n)} />
                <path d={'M50 50h' + 45 * Math.sqrt(n)} strokeWidth="2.5" stroke="#ff5828" />
              </svg>
              <span>{Math.sqrt(n).toFixed(3)}R</span>
            </div>
          ))}
        </div>
      </Figure>
    );
  if (kind === 'ink-code')
    return (
      <Listing
        index={index}
        name="halftone-fragment.js · GLSL"
        caption={t(
          'channelDot 节选。根号把目标覆盖率换算成圆点半径，uInkBleed 与 uSoftness 控制渗墨和边缘柔化，smoothstep 完成抗锯齿；静态图版关闭了指针扰动 lively。',
          'Excerpt from channelDot. A square root maps target coverage to dot radius, uInkBleed and uSoftness control spread and edge feathering, and smoothstep anti-aliases the rim. Pointer sway (lively) was turned off for these still proofs.'
        )}
        source={
          'float radius = sqrt(clamp(coverage, 0.0, 1.0))\n  * (0.47 + uInkBleed * 0.16 + lively * 0.08);\nfloat edge = max(0.006,\n  uSoftness * 0.12 + uInkBleed * 0.035);\nfloat distToCenter = length(local - center);\nreturn 1.0 - smoothstep(\n  radius - edge, radius + edge, distToCenter\n);'
        }
      />
    );
  if (kind === 'print-gallery')
    return (
      <Figure
        index={index}
        caption={t(
          '同一构图下的连续色调、7.5 px 四色细网与 18 px 四色粗网。重点对照纸色暖调、网点颗粒以及鸟眼金属环的细节保留；点击任一幅可放大检视整张印样。',
          'Continuous tone, 7.5 px fine CMYK and 18 px coarse CMYK on the same frame. Compare paper warmth, ink grain and how much of the eye ring survives; select any plate to inspect it full size.'
        )}
      >
        <div className="triptych">
          {[3, 0, 1].map((i) => (
            <button key={i} onClick={() => openMedia({ gallery: impressions, index: i })}>
              <div>
                <img
                  width="1820"
                  height="1200"
                  src={asset(impressions[i].src)}
                  alt=""
                  loading="lazy"
                />
              </div>
              <span>
                {impressions[i].title[lang]}
                <Icon name="expand" size={14} />
              </span>
            </button>
          ))}
        </div>
      </Figure>
    );
  return (
    <Link note="flight" className="tip-note">
      <div>
        <span>{t('三维拆解', '3D study')}</span>
        <b>{t('回到这只鸟的关节和羽片', 'Explore the joints and feathers')}</b>
      </div>
      <Icon name="upRight" size={22} />
    </Link>
  );
}
