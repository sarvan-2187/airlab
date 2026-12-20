import { useEffect, useId, useRef, useState } from 'react';
import { labT, modelT, speedT, t } from '@airlab/content';
import { describeDevice, detectTier, suggestModel } from '@airlab/ai';
import type { DeviceInfo } from '@airlab/ai';
import type { Lang, StringKey, TierReport } from '@airlab/contracts';
import { resetTour } from '../components/Tour';
import { SpeedTest } from './SpeedTest';
import { THEME_PREFS, loadTheme, matchBrowserBars, saveTheme } from '../state/theme';
import type { ThemePref } from '../state/theme';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';
import { ProfessorVoices } from '../components/ProfessorVoices';
import { AI_PREFS, CHIP } from '../state/ai';
import type { AiPref } from '../state/ai';
import { LANGS } from '../state/settings';
import { DETAILS, loadDetail, saveDetail } from '../state/detail';
import type { Detail } from '../state/detail';
import { TOGGLES, setToggle, toggleOn } from '../state/toggles';
import type { Toggle } from '../state/toggles';

type Props = {
  lang: Lang;
  pref: AiPref;
  onChange(pref: AiPref): void;
  /** The language the app starts in: viva, voice and record. */
  onLang(lang: Lang): void;
  /** A recorded swing to analyse instead of the camera. */
  onVideo(file: File): void;
  onBack(): void;
  onWelcome(): void;
};

const PREF_LABEL: Record<AiPref, StringKey> = { auto: 'settings.aiAuto', lite: 'ai.chipLite', basic: 'ai.chipBasic' };

const MODEL_LABEL = { full: 'device.modelFull', lite: 'device.modelLite', none: 'device.modelNone' } as const;

/** What the phone reports (RAM, cores, GPU) and the AI model that suggests. */
/** Simple or Detailed: how much every screen shows, with the list of what changes. */
function DetailCard({ lang, detail, onDetail }: { lang: Lang; detail: Detail; onDetail(d: Detail): void }) {
  const list = t(detail === 'simple' ? 'settings.simpleList' : 'settings.detailedList', lang).split('\n');
  return (
    <section className="scard detail-card" aria-labelledby="set-detail">
      <h2 id="set-detail" className="section-title">
        {t('settings.detailLabel', lang)}
      </h2>
      <div className="seg seg-paper" role="group" aria-labelledby="set-detail">
        {DETAILS.map((d) => (
          <button key={d} type="button" aria-pressed={detail === d} onClick={() => onDetail(d)}>
            {t(d === 'simple' ? 'settings.detailSimple' : 'settings.detailFull', lang)}
          </button>
        ))}
      </div>
      <p className="text-muted">{t('settings.detailHint', lang)}</p>
      <ul className="detail-list">
        {list.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

function YourPhone({ lang }: { lang: Lang }) {
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  useEffect(() => {
    let alive = true;
    describeDevice()
      .then((d) => alive && setDevice(d))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (!device) return null;
  const suggestion = suggestModel(device);
  const unknown = t('device.unknown', lang);
  return (
    <section className="scard">
      <h2 className="section-title">{t('device.title', lang)}</h2>
      <table className="obs">
        <tbody>
          <tr>
            <th scope="row">{t('device.ram', lang)}</th>
            <td>
              {device.ramGb === null ? unknown : `${device.ramGb} GB${device.ramGb >= 8 ? ` ${t('device.orMore', lang)}` : ''}`}
            </td>
          </tr>
          <tr>
            <th scope="row">{t('device.cores', lang)}</th>
            <td>{device.cores ?? unknown}</td>
          </tr>
          <tr>
            <th scope="row">{t('device.gpu', lang)}</th>
            <td className="wrap">{device.webgpu ? (device.gpu ?? unknown) : t('device.noGpu', lang)}</td>
          </tr>
          <tr>
            <th scope="row">{t('device.suggested', lang)}</th>
            <td>{suggestion.model === 'mini' ? modelT('mini.label') : t(MODEL_LABEL[suggestion.model], lang)}</td>
          </tr>
        </tbody>
      </table>
      <p className="note">{t('device.note', lang)}</p>
      <p className="diag-line">{suggestion.reason}</p>
    </section>
  );
}

/** Settings: the AI level. Automatic uses what the phone check found; the student can force Lite or Basic. */
export function Settings({ lang, pref, onChange, onLang, onVideo, onBack, onWelcome }: Props) {
  const [report, setReport] = useState<TierReport | null>(null);
  const videoHintId = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  // Shows what the phone check found. It was started at launch and is cached, so this rarely waits.
  useEffect(() => {
    let alive = true;
    detectTier()
      .then((r) => alive && setReport(r))
      .catch(() => alive && setReport({ tier: 'basic', reason: 'check failed' }));
    return () => {
      alive = false;
    };
  }, []);

  const [detail, setDetail] = useState<Detail>(loadDetail);
  const pickDetail = (d: Detail) => {
    saveDetail(d);
    setDetail(d);
  };
  const [speedOpen, setSpeedOpen] = useState(false);

  if (speedOpen) return <SpeedTest lang={lang} onBack={() => setSpeedOpen(false)} onResult={setReport} />;

  return (
    <main className="screen" lang={lang}>
      <Band heightPx={220} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={t('common.back', lang)}>
          <Icon name="back" className="" />
        </button>
      </header>
      <h1 className="screen-title">{t('settings.title', lang)}</h1>

      <Choices lang={lang} onLang={onLang} pref={pref} onChange={onChange} report={report} />

      <button type="button" className="btn btn-secondary btn-block" onClick={() => setSpeedOpen(true)}>
        {speedT('speed.open')}
      </button>

      <button type="button" className="btn btn-secondary btn-block" onClick={onWelcome}>
        {labT('welcome.replay')}
      </button>

      <DetailCard lang={lang} detail={detail} onDetail={pickDetail} />

      <Toggles lang={lang} />
      <ProfessorVoices />

      {detail === 'detailed' && <YourPhone lang={lang} />}

      <section className="scard">
        <input
          ref={fileRef}
          type="file"
          accept="video/mp4"
          hidden
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (file) onVideo(file);
          }}
        />
        <button type="button" className="btn btn-secondary btn-block" aria-describedby={videoHintId} onClick={() => fileRef.current?.click()}>
          {t('settings.video', lang)}
        </button>
        <p id={videoHintId} className="field-hint">
          {t('settings.videoHint', lang)}
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={() => {
            resetTour();
            onBack();
          }}
        >
          {labT('welcome.pendulum')}
        </button>
      </section>
    </main>
  );
}

const THEME_LABEL: Record<ThemePref, StringKey> = {
  auto: 'settings.themeAuto',
  light: 'settings.themeLight',
  dark: 'settings.themeDark',
};

/** Language, AI and look: each a drop-down, so the list stays short on a phone. */
function Choices(p: { lang: Lang; onLang(l: Lang): void; pref: AiPref; onChange(p: AiPref): void; report: TierReport | null }) {
  const { lang } = p;
  const [theme, setTheme] = useState<ThemePref>(loadTheme);
  const langId = useId();
  const aiId = useId();
  const themeId = useId();
  const autoNow = p.report ? t(CHIP[p.report.tier], lang) : t('common.loading', lang);
  return (
    <section className="scard set-list">
      <div className="set-row set-pick">
        <label htmlFor={langId}>
          {t('settings.langLabel', lang)}
          <small>{t('settings.langHint', lang)}</small>
        </label>
        <select id={langId} className="set-select" value={lang} onChange={(e) => p.onLang(e.target.value as Lang)}>
          {LANGS.map((l) => (
            <option key={l} value={l} lang={l}>
              {t(`lang.${l}`, l)}
            </option>
          ))}
        </select>
      </div>
      <div className="set-row set-pick">
        <label htmlFor={aiId}>
          {t('settings.aiLabel', lang)}
          <small>{t('settings.aiHint', lang)}</small>
        </label>
        <select id={aiId} className="set-select" value={p.pref} onChange={(e) => p.onChange(e.target.value as AiPref)}>
          {AI_PREFS.map((x) => (
            <option key={x} value={x}>
              {t(PREF_LABEL[x], lang)}
              {x === 'auto' ? ` (${autoNow})` : ''}
            </option>
          ))}
        </select>
      </div>
      {p.report?.tokensPerSec !== undefined && <p className="diag-line">{p.report.reason}</p>}
      <div className="set-row set-pick">
        <label htmlFor={themeId}>{t('settings.themeLabel', lang)}</label>
        <select
          id={themeId}
          className="set-select"
          value={theme}
          onChange={(e) => {
            const v = e.target.value as ThemePref;
            saveTheme(v);
            matchBrowserBars();
            setTheme(v);
          }}
        >
          {THEME_PREFS.map((x) => (
            <option key={x} value={x}>
              {t(THEME_LABEL[x], lang)}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

const TOGGLE_LABEL: Record<Toggle, StringKey> = {
  tickSound: 'settings.tickSound',
  tickBuzz: 'settings.tickBuzz',
  coachVoice: 'settings.coachVoice',
  pushCheck: 'settings.pushCheck',
};
const TOGGLE_HINT: Partial<Record<Toggle, StringKey>> = { pushCheck: 'settings.pushCheckHint' };

/** On/off switches: native checkboxes with role="switch", so screen readers say on and off. */
function Toggles({ lang }: { lang: Lang }) {
  const [on, setOn] = useState(() => Object.fromEntries(TOGGLES.map((k) => [k, toggleOn(k)])) as Record<Toggle, boolean>);
  return (
    <section className="scard set-list" aria-labelledby="set-toggles">
      <h2 id="set-toggles" className="section-title">
        {t('settings.togglesTitle', lang)}
      </h2>
      {TOGGLES.map((k) => (
        <label key={k} className="set-row set-toggle">
          <span>
            {t(TOGGLE_LABEL[k], lang)}
            {TOGGLE_HINT[k] && <small className="set-hint text-muted">{t(TOGGLE_HINT[k], lang)}</small>}
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={on[k]}
            onChange={(e) => {
              setToggle(k, e.target.checked);
              setOn((o) => ({ ...o, [k]: e.target.checked }));
            }}
          />
        </label>
      ))}
    </section>
  );
}
