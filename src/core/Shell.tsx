import { useRef, useEffect, useState } from 'react';
import { useSite, Link, resumeFile } from './nav';
import { track } from './pulse';
import { Icon, Magnet } from './icon';

import { findStory } from '../content/issue';
export const navigation = [
  ['capabilities', '能力与合作', 'How I help'],
  ['works', '作品', 'Work'],
  ['writing', '笔记与实验', 'Notes & Lab'],
  ['contact', '联系', 'Contact'],
] as const;

export function Mark() {
  return (
    <svg aria-hidden="true" className="mark" viewBox="0 0 50 40" fill="currentColor">
      <path d="M1 1h13l13 18-7 8L1 1Z" />
      <path d="M18 1h12l5 7-6 8-11-15Z" />
      <path d="M38 2h11L21 39H7L28 16 38 2Z" />
    </svg>
  );
}
export function Resume({ className = '' }: { className?: string }) {
  const { t, lang, tick } = useSite();
  return (
    <a
      className={'download-cv ' + className}
      {...resumeFile(lang)}
      hrefLang={lang === 'zh' ? 'zh-CN' : 'en'}
      title={t('下载中文简历（PDF）', 'Download English CV (PDF)')}
      onClick={() => {
        tick('paper');
        track('resume_download', lang === 'zh' ? 'cv_zh' : 'cv_en', lang === 'zh' ? '下载中文简历 PDF' : '下载英文简历 PDF');
      }}
    >
      <Magnet amt={3}>
        {t('下载简历', 'CV')}
        <Icon name="download" size={15} />
      </Magnet>
    </a>
  );
}
export function ToggleMotion() {
  const { t, motion, setMotion } = useSite();
  return (
    <button
      className="motion-switch"
      role="switch"
      aria-checked={motion}
      aria-label={t('页面动效', 'Site motion')}
      onClick={() => setMotion(!motion)}
    >
      <i />
      {t('动效', 'Motion')}
      {motion ? t('开', ' on') : t('关', ' off')}
    </button>
  );
}

export function Sound({ showLabel = false }: { showLabel?: boolean }) {
  const { sound, toggleSound, t } = useSite();
  const labelText = t('音效', 'Sound') + (sound ? t('开', ' on') : t('关', ' off'));
  return (
    <button
      className="top-sound"
      aria-label={
        showLabel
          ? labelText +
            ' · ' +
            (sound
              ? t('关闭界面交互音效', 'Mute interface sounds')
              : t('开启界面交互音效', 'Enable interface sounds'))
          : sound
            ? t('关闭界面交互音效', 'Mute interface sounds')
            : t('开启界面交互音效（默认关闭）', 'Enable interface sounds (off by default)')
      }
      aria-pressed={sound}
      onClick={toggleSound}
      title={
        sound
          ? t('界面音效：已开启（点击静音）', 'Interface sounds: on (click to mute)')
          : t('界面音效：已关闭（点击开启）', 'Interface sounds: off (click to enable)')
      }
    >
      <Magnet amt={4}>
        <span aria-hidden="true" className="spectrum">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        {showLabel && <span>{labelText}</span>}
      </Magnet>
    </button>
  );
}

export function Header() {
  const { t, lang, setLang, route, tick, openMedia } = useSite();
  const [menu, showMenu] = useState(false),
    [section, current] = useState('');
  const top = useRef<HTMLElement>(null),
    menuButton = useRef<HTMLButtonElement>(null);
  const sub = !!(route.work || route.note);
  useEffect(() => {
    const saved = window.scrollY;
    let last = saved,
      change = saved,
      sign = 0;
    const node = top.current!;
    // A case opened from a gallery that slid the bar away gets its own start.
    node.classList.remove('away');
    let initial = true;
    let navNodes = navigation.map(([id]) => document.getElementById(id));
    function track() {
      let y = window.scrollY,
        h = innerHeight;
      if (initial) {
        last = change = y;
        initial = false;
      }
      const direction = Math.sign(y - last);
      if (sign !== direction) {
        change = last;
        sign = direction;
      }
      if (!menu) {
        node.classList.toggle('over', y > 30);
        if (findStory(route) || y <= 125 || y < change - 9) {
          node.classList.remove('away');
        } else if (y > change + 26 && y > 150) {
          node.classList.add('away');
        }
      }
      last = y;
      if (!sub) {
        const section = navNodes
          .filter((item) => item && item.getBoundingClientRect().top < h * 0.36)
          .pop();
        current(y + h >= document.documentElement.scrollHeight - 5 ? 'contact' : section?.id || '');
      }
    }
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    const frame = requestAnimationFrame(track);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, [menu, route, sub]);
  useEffect(() => {
    if (!menu) return;
    const body = document.body,
      prev = body.style.overflow;
    body.style.overflow = 'hidden';
    document.querySelector('main')!.inert = true;
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        showMenu(false);
        menuButton.current?.focus();
      }
    }
    function fit() {
      if (innerWidth > 920) showMenu(false);
    }
    window.addEventListener('keydown', close);
    window.addEventListener('resize', fit);
    return () => {
      body.style.overflow = prev;
      document.querySelector('main')!.inert = false;
      window.removeEventListener('keydown', close);
      window.removeEventListener('resize', fit);
    };
  }, [menu]);
  useEffect(() => showMenu(false), [route.work, route.section, route.note]);
  function close() {
    showMenu(false);
  }
  return (
    <header className={'top ' + (menu ? 'menu-on' : '')} ref={top}>
      <a className="skip" href="#main">
        {t('跳到正文', 'Skip to content')}
      </a>
      <div className="topline frame">
        <Link
          className="brand"
          aria-label={t('Yifei Zhang，张翼飞首页', 'Yifei Zhang, home')}
          onClick={close}
        >
          <Mark />
          <span>Yifei Zhang</span>
        </Link>
        <nav id="main-nav" className="navigation" aria-label={t('主导航', 'Main')}>
          {navigation.map(([id, zh, en]) => (
            <Link
              section={id}
              key={id}
              onClick={close}
              onPointerEnter={() => tick('touch')}
              aria-current={
                sub
                  ? (() => {
                      const s = findStory(route)?.section;
                      const mapped =
                        route.note === 'flight' || s === 'studio' ? 'writing' : (s ?? 'works');
                      return mapped === id ? 'page' : undefined;
                    })()
                  : section === id
                    ? 'location'
                    : undefined
              }
            >
              <Magnet amt={3}>
                {t(zh, en)}
                <Icon name="upRight" size={25} />
              </Magnet>
            </Link>
          ))}
          <div className="menu-footer">
            <Resume />
            <ToggleMotion />
          </div>
        </nav>
        <div className="utilities">
          <button
            className="find-control"
            aria-label={t('站内查找与问答 ⌘K', 'Search and Q&A ⌘K')}
            title={t('站内查找与问答 (⌘K)', 'Search & Q&A (⌘K)')}
            aria-keyshortcuts="Meta+K Control+K /"
            onClick={() => {
              close();
              tick('paper');
              openMedia({ query: '' });
            }}
          >
            <Magnet amt={4}>
              <Icon name="search" size={18} weight={1.9} />
              <kbd className="finder-kbd" aria-hidden="true">
                ⌘K
              </kbd>
            </Magnet>
          </button>
          <button
            className="language"
            aria-label={t('EN · View in English', '中 · 切换到中文')}
            onClick={() => {
              setLang(lang === 'zh' ? 'en' : 'zh');
              tick();
            }}
          >
            <Magnet amt={3}>{t('EN', '中')}</Magnet>
          </button>
          <Resume />
          <button
            className="menu-toggle"
            ref={menuButton}
            aria-expanded={menu}
            aria-controls="main-nav"
            aria-label={menu ? t('收起菜单', 'Close menu') : t('打开菜单', 'Show menu')}
            onClick={() => {
              showMenu(!menu);
              tick('paper');
            }}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
    </header>
  );
}
