import React from 'react';
import { useLocation } from 'react-router-dom';
import { Sun, Moon, Monitor, Check, Minus, Hammer } from 'lucide-react';
import { useAdminTheme, type ThemePref } from '../theme';
import { findNavItem } from '../nav';
import { PageHeader, Card, CardHeader, Badge, EmptyState, IconTile } from '../components/ui';

/* ───────────── Theme & Settings ───────────── */
const themeOptions: { id: ThemePref; label: string; icon: typeof Sun; preview: { bg: string; side: string; card: string; accent: string } }[] = [
  { id: 'light', label: 'Light', icon: Sun, preview: { bg: '#F5EFE4', side: '#EFE6D7', card: '#FFFDF9', accent: '#8F1D2C' } },
  { id: 'dark', label: 'Dark', icon: Moon, preview: { bg: '#121010', side: '#171413', card: '#1D1918', accent: '#A8243A' } },
];

export const SettingsPage: React.FC = () => {
  const { pref, setPref, resolved } = useAdminTheme();
  const brand = [
    { name: 'Burgundy', hex: '#8F1D2C' },
    { name: 'Deep wine', hex: '#651522' },
    { name: 'Cream', hex: '#FBF5E9' },
    { name: 'Beige', hex: '#F4E8D0' },
    { name: 'Sand', hex: '#E7D4B5' },
    { name: 'Chocolate', hex: '#291B17' },
    { name: 'Charcoal', hex: '#1D1917' },
    { name: 'Mustard', hex: '#FBCA1F' },
  ];
  return (
    <div className="ad-enter space-y-5">
      <PageHeader title="Theme & Settings" subtitle="Appearance of this admin workspace and the brand tokens." />

      <Card>
        <CardHeader
          title="Appearance"
          subtitle={`Saved on this device. Currently showing ${resolved} mode.`}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {themeOptions.map((t) => {
            const active = pref === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setPref(t.id)}
                className="text-left"
                aria-pressed={active}
              >
                <div
                  className="r-lg overflow-hidden border-2 p-2.5 h-[116px] flex gap-2"
                  style={{ background: t.preview.bg, borderColor: active ? 'var(--ad-primary)' : 'var(--ad-border)' }}
                >
                  {t.id !== 'system' ? (
                    <>
                      <div className="r-xs w-[28%]" style={{ background: t.preview.side }} />
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="r-xs h-[46%]" style={{ background: t.preview.accent }} />
                        <div className="flex gap-2 flex-1">
                          <div className="r-xs flex-1" style={{ background: t.preview.card }} />
                          <div className="r-xs flex-1" style={{ background: t.preview.card }} />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center">
                      <Monitor className="w-8 h-8" style={{ color: '#8F1D2C' }} />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-2.5 px-1">
                  <span
                    className="r-full flex items-center justify-center"
                    style={{
                      width: 18,
                      height: 18,
                      border: `2px solid ${active ? 'var(--ad-primary)' : 'var(--ad-border-strong)'}`,
                      background: active ? 'var(--ad-primary)' : 'transparent',
                    }}
                  >
                    {active && <Check className="w-3 h-3" style={{ color: 'var(--ad-on-primary)' }} strokeWidth={3} />}
                  </span>
                  <span className="text-[13.5px] font-bold">{t.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <CardHeader title="Brand colours" subtitle="Tokens used by the public website (read-only until theme editing ships)" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {brand.map((b) => (
            <div key={b.hex}>
              <div className="r-md h-16 border" style={{ background: b.hex, borderColor: 'var(--ad-border)' }} />
              <div className="text-[12.5px] font-bold mt-2">{b.name}</div>
              <div className="text-[11.5px] ad-muted font-mono">{b.hex}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

/* ───────────── Users & Roles ───────────── */
const roles = ['Super Admin', 'Content Manager', 'SEO Manager', 'Editor'] as const;
const perms: { label: string; allow: boolean[] }[] = [
  { label: 'Edit page content & menu', allow: [true, true, false, true] },
  { label: 'Upload & replace images', allow: [true, true, false, true] },
  { label: 'Publish changes', allow: [true, true, false, false] },
  { label: 'SEO, sitemap & redirects', allow: [true, false, true, false] },
  { label: 'Theme & global settings', allow: [true, false, false, false] },
  { label: 'Manage users & roles', allow: [true, false, false, false] },
];

export const UsersPage: React.FC = () => (
  <div className="ad-enter space-y-5">
    <PageHeader
      title="Users & Roles"
      subtitle="Planned roles and what each can do. Every permission will be enforced by the server, not just hidden here."
    />
    <Card padded={false}>
      <div className="overflow-x-auto">
        <table className="ad-table">
          <thead>
            <tr>
              <th>Permission</th>
              {roles.map((r) => (
                <th key={r} className="text-center">
                  {r}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {perms.map((p) => (
              <tr key={p.label} style={{ cursor: 'default' }}>
                <td className="font-semibold whitespace-nowrap">{p.label}</td>
                {p.allow.map((a, i) => (
                  <td key={i} className="text-center">
                    {a ? (
                      <Check className="w-4 h-4 inline" style={{ color: 'var(--ad-green)' }} strokeWidth={3} />
                    ) : (
                      <Minus className="w-4 h-4 inline ad-muted" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
    <Card>
      <CardHeader title="Team members" action={<Badge tone="yellow">Needs backend</Badge>} />
      <EmptyState
        icon={Hammer}
        title="No accounts yet"
        body="Admin sign-in, invitations and roles are created on the server. They appear here once the backend is connected."
      />
    </Card>
  </div>
);

/* ───────────── Generic "next phase" page ───────────── */
export const ComingNext: React.FC = () => {
  const { pathname } = useLocation();
  const item = findNavItem(pathname);
  return (
    <div className="ad-enter">
      <PageHeader title={item?.label ?? 'Coming soon'} subtitle={item?.hint} />
      <Card>
        <div className="flex flex-col items-center text-center py-10">
          {item && <IconTile icon={item.icon} color={item.tile} size={56} />}
          <h3 className="text-[17px] font-bold mt-5">Arrives with the CMS backend</h3>
          <p className="ad-muted text-[13.5px] mt-2 max-w-md leading-relaxed">
            This editor needs saved content, revisions and sign-in, so it will be built in the next phase together with
            the database and API.
          </p>
        </div>
      </Card>
    </div>
  );
};
