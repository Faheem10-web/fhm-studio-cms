import React, { useEffect, useState } from 'react';

/**
 * Compact clock + battery pill for the admin top bar.
 * Battery uses the Battery Status API (Chrome, Edge, Opera); where a browser
 * doesn't expose it, the battery part is simply not shown.
 */

const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    // tick on each new second
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(new Date());
      t = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    t = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    return () => clearTimeout(t);
  }, []);
  return now;
};

interface BatteryLike extends EventTarget {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

interface BatteryState {
  level: number;
  charging: boolean;
  minutesLeft: number | null;
}

const useBattery = (): BatteryState | null => {
  const [state, setState] = useState<BatteryState | null>(null);
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryLike> };
    if (!nav.getBattery) return;
    let battery: BatteryLike | null = null;
    const update = () => {
      if (!battery) return;
      const secs = battery.charging ? battery.chargingTime : battery.dischargingTime;
      setState({
        level: Math.round(battery.level * 100),
        charging: battery.charging,
        minutesLeft: Number.isFinite(secs) && secs > 0 ? Math.round(secs / 60) : null,
      });
    };
    const events = ['levelchange', 'chargingchange', 'chargingtimechange', 'dischargingtimechange'];
    nav
      .getBattery()
      .then((b) => {
        battery = b;
        update();
        events.forEach((e) => b.addEventListener(e, update));
      })
      .catch(() => setState(null));
    return () => {
      if (battery) events.forEach((e) => battery!.removeEventListener(e, update));
    };
  }, []);
  return state;
};

const BatteryIcon: React.FC<{ level: number; charging: boolean }> = ({ level, charging }) => {
  const fill = charging ? 'var(--ad-green)' : level <= 20 ? 'var(--ad-red)' : 'currentColor';
  return (
    <svg width="24" height="13" viewBox="0 0 24 13" aria-hidden="true" className="shrink-0">
      <rect x="0.75" y="0.75" width="19.5" height="11.5" rx="3.2" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.3" />
      <rect x="21.3" y="4.2" width="1.9" height="4.6" rx="0.9" fill="currentColor" fillOpacity="0.45" />
      <rect x="2.6" y="2.6" width={Math.max(1.2, (15.8 * level) / 100)} height="7.8" rx="1.8" fill={fill} style={{ transition: 'width .6s ease' }} />
      {charging && <path d="M11.4 1.6 7.6 7h2.9l-1 4.4 4-5.6h-2.9z" fill="var(--ad-surface)" />}
    </svg>
  );
};

const fmtLeft = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);

export const TopbarClock: React.FC = () => {
  const now = useNow();
  const battery = useBattery();

  const h24 = now.getHours();
  const h12 = h24 % 12 || 12;
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const ampm = h24 < 12 ? 'AM' : 'PM';
  const date = now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

  const batteryText = battery
    ? battery.charging
      ? battery.level >= 100
        ? 'Fully charged'
        : `Charging${battery.minutesLeft ? `, full in ${fmtLeft(battery.minutesLeft)}` : ''}`
      : `On battery${battery.minutesLeft ? `, ${fmtLeft(battery.minutesLeft)} left` : ''}`
    : '';

  return (
    <div
      className="ad-tb-clock"
      role="group"
      aria-label={`${h12}:${mm} ${ampm}, ${date}${battery ? `, battery ${battery.level}%, ${batteryText}` : ''}`}
    >
      <span className="ad-tb-live" aria-hidden="true" />
      <span className="flex items-baseline gap-1" aria-hidden="true">
        <span className="ad-tb-time">
          {h12}
          <span className="ad-tb-colon">:</span>
          {mm}
        </span>
        <span className="ad-tb-sec">{ss}</span>
        <span className="ad-tb-ampm">{ampm}</span>
      </span>
      <span className="ad-tb-sep ad-tb-date-part" aria-hidden="true" />
      <span className="ad-tb-date ad-tb-date-part" aria-hidden="true">{date}</span>
      {battery ? (
        <>
        <span className="ad-tb-sep" aria-hidden="true" />
        <span className="ad-tb-batt-chip" title={`Battery ${battery.level}% · ${batteryText}`} aria-hidden="true">
          <span className="ad-tb-batt tabular-nums" style={battery.charging ? { color: 'var(--ad-green)' } : undefined}>
            {battery.level}%
          </span>
          <BatteryIcon level={battery.level} charging={battery.charging} />
        </span>
        </>
      ) : (
        <span style={{ width: 10 }} aria-hidden="true" />
      )}
    </div>
  );
};
