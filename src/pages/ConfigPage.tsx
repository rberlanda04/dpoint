import React, { useState, useEffect } from 'react';
import { Save, Globe, Database, Shield, ShieldCheck, Languages } from 'lucide-react';
import { Card, Badge, Button, Toggle } from '../components/ui';
import { useToast } from '../components/ui/Toast';
import PageHeader from '../components/layouts/PageHeader';
import { dataService } from '../utils/gasClient';
import { useI18n, Language } from '../i18n';
import { SystemConfig } from '../types';
import { useAuth } from '../hooks/useAuth';

export default function ConfigPage() {
  const { t, lang, setLang } = useI18n();
  const toast = useToast();
  const { empresaAdmin } = useAuth();
  const [config, setConfig] = useState<SystemConfig>({
    id: 'app_config',
    use_geolocation: true,
    use_qr_code: true,
    use_camera_photo: false,
    use_online_api: true,
    mode: 'firebase',
    gas_web_app_url: '',
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataService.loadConfig(empresaAdmin?.empresa_id).then(c => {
      setConfig(c);
      setLoading(false);
    });
  }, [empresaAdmin?.empresa_id]);

  const handleSave = async () => {
    await dataService.saveConfig(config, empresaAdmin?.empresa_id);
    toast.success(t('config.saved'));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title={t('config.title')}
        subtitle={t('config.subtitle')}
        action={
          <Button icon={<Save className="w-4 h-4" />} onClick={handleSave} disabled={loading}>
            {saved ? t('config.saved') : t('config.saveChanges')}
          </Button>
        }
      />

      <div className="max-w-2xl space-y-6">
        {/* Language */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Languages className="w-4 h-4 text-emerald-500" />
            {t('config.language')}
          </h3>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-slate-700">{t('config.language')}</p>
              <p className="text-xs text-slate-400">{t('config.languageDesc')}</p>
            </div>
            <div className="flex bg-slate-100 rounded-xl p-1">
              {(['pt', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer border-0 transition-all ${
                    lang === l ? 'bg-white text-emerald-600 shadow-sm' : 'bg-transparent text-slate-500'
                  }`}
                >
                  {l === 'pt' ? 'Português' : 'English'}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Data Source */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-500" />
            {t('config.dataSource')}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-slate-50">
              <div>
                <p className="text-sm font-medium text-slate-700">{t('config.opMode')}</p>
                <p className="text-xs text-slate-400">{t('config.opModeDesc')}</p>
              </div>
              <Badge variant="success">{config.mode}</Badge>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-slate-700">{t('config.gasUrl')}</p>
                <p className="text-xs text-slate-400">{t('config.gasUrlDesc')}</p>
              </div>
              <input
                type="text"
                placeholder="https://script.google.com/macros/..."
                value={config.gas_web_app_url}
                onChange={(e) => setConfig({ ...config, gas_web_app_url: e.target.value })}
                className="w-72 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>
        </Card>

        {/* Check-in Methods */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            {t('config.methods')}
          </h3>
          <div className="space-y-4">
            {[
              { key: 'use_geolocation' as const, label: t('config.geolocation'), desc: t('config.geolocationDesc'), icon: '📍' },
              { key: 'use_qr_code' as const, label: t('config.qrCode'), desc: t('config.qrCodeDesc'), icon: '📷' },
              { key: 'use_camera_photo' as const, label: t('config.camera'), desc: t('config.cameraDesc'), icon: '📸' },
            ].map(({ key, label, desc, icon }) => (
              <div key={key} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{icon}</span>
                  <div>
                    <p className="text-sm font-medium text-slate-700">{label}</p>
                    <p className="text-xs text-slate-400">{desc}</p>
                  </div>
                </div>
                <Toggle
                  checked={config[key]}
                  onChange={(checked) => setConfig({ ...config, [key]: checked })}
                />
              </div>
            ))}
          </div>
        </Card>

        {/* System Info */}
        <Card>
          <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-sky-500" />
            {t('config.sysInfo')}
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-500">{t('config.version')}</span>
              <span className="font-mono text-slate-700">1.1.0</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-500">Firebase</span>
              <Badge variant="info">dpoint-d138c</Badge>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-500">{t('config.environment')}</span>
              <Badge variant="success">{t('config.production')}</Badge>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">{t('config.mode')}</span>
              <Badge variant="default">{config.mode}</Badge>
            </div>
          </div>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/30">
          <h3 className="text-sm font-semibold text-emerald-700 mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            {t('config.immutableTitle')}
          </h3>
          <p className="text-xs text-emerald-700/70">{t('config.immutableDesc')}</p>
        </Card>
      </div>
    </div>
  );
}
