import { useState } from 'react';
import { useUIStore, useAuthStore } from '../shared/stores';
import { Button } from '../shared/components/Button';

export function SettingsPage() {
  const { branding, setBranding, theme, setTheme } = useUIStore();
  const { user, tenant } = useAuthStore();
  const [form, setForm] = useState({ ...branding });
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setBranding(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-8 overflow-y-auto h-full">
      <h1 className="text-xl font-semibold text-gray-800">Settings</h1>

      {/* Profile */}
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Profile</h2>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
            {user?.name?.[0] ?? 'U'}
          </div>
          <div>
            <p className="font-medium text-gray-800">{user?.name ?? 'Demo User'}</p>
            <p className="text-sm text-gray-500">{user?.email ?? 'demo@quantixone.io'}</p>
            <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full capitalize">
              {user?.role ?? 'admin'}
            </span>
          </div>
        </div>
      </section>

      {/* White-label Branding */}
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-1">White-label Branding</h2>
        <p className="text-xs text-gray-400 mb-4">Tenant: {tenant?.name ?? 'Demo Corp'}</p>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="text-sm text-gray-600 w-32">Primary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="w-9 h-9 rounded cursor-pointer border border-gray-200"
              />
              <input
                type="text"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 w-28 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="text-sm text-gray-600 w-32">Secondary Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.secondaryColor}
                onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                className="w-9 h-9 rounded cursor-pointer border border-gray-200"
              />
              <input
                type="text"
                value={form.secondaryColor}
                onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 w-28 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="text-sm text-gray-600 w-32">Font Family</label>
            <select
              value={form.fontFamily}
              onChange={(e) => setForm({ ...form, fontFamily: e.target.value })}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {['Inter', 'Roboto', 'Poppins', 'DM Sans', 'Nunito'].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Button onClick={handleSave} size="sm">Save Branding</Button>
          {saved && <span className="text-sm text-green-600">✓ Saved!</span>}
        </div>
      </section>

      {/* Theme */}
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Appearance</h2>
        <div className="flex gap-3">
          {(['light', 'dark'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors capitalize ${
                theme === t ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t === 'light' ? '☀ Light' : '☽ Dark'}
            </button>
          ))}
        </div>
      </section>

      {/* API Keys section */}
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">API Keys</h2>
        <div className="flex gap-2">
          <input
            type="text"
            readOnly
            value="qx_live_••••••••••••••••••••••••"
            className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 text-gray-500"
          />
          <Button variant="secondary" size="sm">Regenerate</Button>
        </div>
        <p className="text-xs text-gray-400 mt-2">Use this key to call the Quantixone API</p>
      </section>
    </div>
  );
}
