import { useState } from 'react';
import { email } from '../content/profile';
import { Link, useSite } from '../core/nav';
import { isOptedOut, setOptOut, track } from '../core/pulse';
import { Resume, Sound, ToggleMotion } from '../core/Shell';
import { Icon, Magnet } from '../core/icon';
import { Copy } from '../reading/Copy';
import { Flock } from './Flock';
import '../style/about.css';

function Contact() {
  const { t } = useSite();
  return (
    <section
      id="contact"
      className="frame contact"
      aria-labelledby="contact-title"
      data-reading-anchor
    >
      <h2 id="contact-title">
        {t('有件事，', 'Want to talk ')}
        <br />
        {t('想找个人聊聊', 'it through')}
        <span>{t('？', '?')}</span>
      </h2>
      <div className="contact-copy">
        <p>
          {t(
            '工作里有没有哪一步，明明很简单，每次却要花上半天？或者你有个产品想法，想找人一起琢磨一下？',
            'Is there a simple task that somehow eats up half your day? Or a product idea you’d like to think through together?'
          )}
        </p>
        <p>
          {t(
            '想聊聊 AI 怎么用、一起做个项目，或者只是好奇这只鸟是怎么飞起来的，都欢迎给我写信。',
            'I’d love to hear from you, whether you’re exploring AI at work, thinking about a collaboration or just curious how the bird flies.'
          )}
        </p>
        <a
          className="contact-address"
          href={'mailto:' + email}
          aria-label={t('写邮件给 ', 'Send an email to ') + email}
          onClick={() => track('contact_intent', 'email_mailto', '点击邮箱直接发信')}
        >
          <span>{email}</span>
          <Icon name="upRight" size={20} weight={1.45} />
        </a>
        <div className="contact-actions">
          <Copy
            value={email}
            label={t('复制邮箱', 'Copy email')}
            onCopy={() => track('contact_intent', 'email_copy', '复制联系邮箱')}
          />
          <Resume />
        </div>
      </div>
    </section>
  );
}

export function About() {
  const { t, motion } = useSite();
  const [paused, setPaused] = useState(isOptedOut);
  return (
    <>
      <Contact />
      <footer className="flight-end">
        <div className="frame bottom-inner">
          <div className="foot-rule">
            <span>© 2026 Yifei Zhang</span>
            <button
              type="button"
              className="privacy-toggle"
              aria-pressed={paused}
              title={t(
                '本站仅使用无指纹匿名访问统计，不记录明文 IP；点击可暂停或恢复本机记录',
                'Privacy-friendly anonymous analytics without fingerprinting or raw IPs; click to pause or resume on this browser'
              )}
              onClick={() => {
                const next = !paused;
                setOptOut(next);
                setPaused(next);
              }}
            >
              {paused ? t('已暂停本机统计', 'Analytics paused') : t('匿名统计 · 暂停', 'Privacy · Pause')}
            </button>
            {motion && (
              <span className="flock-tip">
                {t('点一下签名，放飞它', 'Tap the signature to let it fly')}
              </span>
            )}
            <Sound showLabel />
            <ToggleMotion />
            <Link className="return-top">
              <Magnet amt={4}>
                {t('回到开头', 'Back to top')}
                <Icon name="send" size={17} />
              </Magnet>
            </Link>
          </div>
          <Flock />
        </div>
      </footer>
    </>
  );
}
