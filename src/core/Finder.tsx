import { useEffect, useLayoutEffect, useState, useRef, type KeyboardEvent } from 'react';
import { asset, resumeFile, useSite } from './nav';
import { Icon } from './icon';
import { lookup, type SearchHit } from '../content/finder';
import '../style/finder.css';

export function Finder({ initial }: { initial: string }) {
  const { openMedia, t, lang, to } = useSite();
  const box = useRef<HTMLDialogElement>(null),
    field = useRef<HTMLInputElement>(null);
  const [text, write] = useState(initial),
    [index, highlight] = useState(0);
  const { hits, answer } = lookup(text, lang);
  const start = !text.trim();
  const close = () => openMedia(null);
  useLayoutEffect(() => {
    const dialog = box.current!,
      returnTo = document.activeElement as HTMLElement;
    const prev = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    // Mobile keyboards can shrink the visual viewport without changing 100dvh.
    const viewport = window.visualViewport;
    function fit() {
      if (viewport) dialog.style.setProperty('--visible-height', viewport.height + 'px');
    }
    fit();
    viewport?.addEventListener('resize', fit);
    field.current?.focus({ preventScroll: true });
    return () => {
      viewport?.removeEventListener('resize', fit);
      dialog.close();
      document.documentElement.style.overflow = prev;
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    box.current?.querySelectorAll('.matches, .hits').forEach((el) => { el.scrollTop = 0; });
  }, [text]);
  function change(query: string) {
    write(query);
    highlight(0);
  }
  function choose(hit: SearchHit) {
    if (hit.question) {
      change(hit.title[lang]);
      field.current?.focus();
      field.current?.select();
      return;
    }
    if (hit.brochure) {
      openMedia({ brochure: true });
      return;
    }
    if (hit.film) {
      openMedia({ film: hit.film });
      return;
    }
    close();
    if (hit.pdf) {
      const a = document.createElement('a');
      Object.assign(a, resumeFile(lang));
      document.body.append(a);
      a.click();
      a.remove();
      return;
    }
    if (hit.destination) to(hit.destination);
  }
  function key(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && hits[index]) {
      e.preventDefault();
      choose(hits[index]);
    } else if (hits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      const next = (index + (e.key === 'ArrowUp' ? -1 : 1) + hits.length) % hits.length;
      highlight(next);
      document.getElementById('choice-' + next)?.scrollIntoView({ block: 'nearest' });
    }
  }
  return (
    <dialog
      className="finder"
      ref={box}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label={t('查找与问答', 'Search and questions')}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="finder-sheet">
        <div className="finder-bar">
          <Icon name="search" size={23} />
          <input
            ref={field}
            type="text"
            value={text}
            onChange={(e) => change(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls="query-hits"
            aria-autocomplete="list"
            aria-activedescendant={hits.length ? 'choice-' + index : undefined}
            onKeyDown={key}
            placeholder={t('搜项目、文章，或问个问题', 'Search or ask a question')}
            aria-label={t('输入问题或关键词', 'Type a question or keyword')}
          />
          {text && (
            <button
              className="clear"
              onClick={() => {
                change('');
                field.current?.focus();
              }}
            >
              {t('清空', 'Clear')}
            </button>
          )}
          <button className="finder-exit" onClick={close} aria-label={t('关闭', 'Close')}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="matches">
          <div aria-live="polite">
            {answer ? (
              <p className="response" key={answer}>
                {answer}
              </p>
            ) : (
              <p className="query-cap">
                {start
                  ? t('关于作品与合作', 'My work and how to reach me')
                  : hits.length
                    ? t(
                        '找到 ' + hits.length + ' 项',
                        hits.length + (hits.length === 1 ? ' result' : ' results')
                      )
                    : t('没有匹配的内容', 'No matches')}
              </p>
            )}
          </div>
          <div
            id="query-hits"
            className="hits"
            role="listbox"
            aria-label={t('搜索结果', 'Search results')}
          >
            {hits.map((hit, i) => (
              <div
                tabIndex={-1}
                role="option"
                aria-selected={index === i}
                data-target={hit.id}
                key={hit.id}
                id={'choice-' + i}
                className={'hit ' + (i === index ? 'current-hit' : '')}
                onMouseDown={(e) => e.preventDefault()}
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse') highlight(i);
                }}
                onClick={() => choose(hit)}
              >
                {hit.picture ? (
                  <img loading="lazy" src={asset(hit.picture)} alt="" />
                ) : (
                  <span className={'query-glyph ' + (hit.question ? 'interrogative' : '')}>
                    {hit.question ? (
                      '?'
                    ) : (
                      <Icon
                        name={hit.pdf ? 'download' : hit.id === 'about' ? 'eye' : 'list'}
                        size={17}
                      />
                    )}
                  </span>
                )}
                <strong>{hit.title[lang]}</strong>
                <small>
                  {hit.question ? '' : hit.pdf ? 'PDF' : hit.film ? hit.hint : hit.kind[lang]}
                </small>
                <Icon
                  name={
                    hit.question ? 'right' : hit.film ? 'play' : hit.brochure ? 'book' : hit.pdf ? 'download' : 'upRight'
                  }
                  size={15}
                />
              </div>
            ))}
          </div>
          {!hits.length && (
            <div className="try-again">
              <p>
                {t(
                  '试试「小满」「组队算法」或「谁做的游戏」。',
                  'Try “Danlu”, “Lingshu iHR” or “sound design”.'
                )}
              </p>
              <button
                className="quiet-link"
                onClick={() => {
                  change('');
                  field.current?.focus();
                }}
              >
                {t('回到常见问题', 'Return to questions')}
                <Icon name="replay" size={16} />
              </button>
            </div>
          )}
        </div>
        <div className="finder-bottom">
          <span>{t('站内查找与问答', 'Site search and Q&A')}</span>
          <span>{t('↑ ↓ 选择 · ↵ 打开 · Esc 关闭', '↑ ↓ Select · ↵ Open · Esc Close')}</span>
        </div>
      </div>
    </dialog>
  );
}
