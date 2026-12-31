import { featuredGames } from '../content/catalogue';
import { playUrl } from '../content/experience';
import { products, pad } from '../content/screens';
import { Icon } from '../core/icon';
import { asset, useSite } from '../core/nav';
import { track } from '../core/pulse';
import '../style/games.css';

export function GamePair() {
  const { lang, t, tick, openMedia } = useSite();
  return (
    <div className="game-pair" id="games">
      {featuredGames.map((game, i) => {
        const { id, frames, sample, shortcut } = game;
        const { shots } = products[id];
        const url = playUrl(game.launch);
        const name = game.name[lang];
        const view = (index: number) => openMedia({ product: id, index });
        return (
          <article key={id} id={'record-' + id} className="game-feature" aria-labelledby={id + '-name'} tabIndex={-1}>
            <div className="game-heading">
              <span className="mono">{pad(i + 1)}</span>
              <h3 id={id + '-name'}>{name}</h3>
              <span>{game.kind[lang]}</span>
            </div>
            <div className="game-strip">
              {frames.map((index) => {
                const shot = shots[index];
                return (
                  <button type="button" key={shot.src} onClick={() => view(index)}
                    aria-label={name + ' · ' + t('放大查看', 'Enlarge ') + shot.label[lang]}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') tick('touch'); }}>
                    <img src={asset(shot.thumb)} loading="lazy" decoding="async"
                      width={shot.width} height={shot.height} alt={shot.label[lang]} />
                  </button>
                );
              })}
            </div>
            <p>{game.brief[lang]}</p>
            <div className="game-links">
              <a className="play-entry" href={url} target="_blank" rel="noopener noreferrer"
                aria-label={name + ' · ' + t('开始游戏', 'Play in Chinese')}
                onClick={() => track('demo_action', id, '启动独立游戏 · ' + game.name.zh)}>
                <Icon name="play" size={15} />{t('开始游戏', 'Play (ZH)')}
              </a>
              <a className="work-read" href={url + shortcut} target="_blank" rel="noopener noreferrer"
                onClick={() => track('demo_action', id, '试玩独立游戏片段 · ' + game.name.zh)}>
                {sample[lang]} <Icon name="upRight" size={15} />
              </a>
              <button type="button" className="work-read game-album" onClick={() => view(0)}
                aria-label={name + ' · ' + t(shots.length + ' 张实拍', shots.length + ' screens')}>
                <Icon name="expand" size={15} />{t(shots.length + ' 张实拍', shots.length + ' screens')}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
