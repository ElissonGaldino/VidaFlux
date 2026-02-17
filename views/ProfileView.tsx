
import React from 'react';
import { UserProfile, Language, UserSex, Theme } from '../types';
import { translations } from '../translations';

interface Props {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (val: boolean) => void;
  onClose: () => void;
}

const ProfileView: React.FC<Props> = ({ 
  language, 
  setLanguage, 
  theme,
  setTheme,
  profile, 
  setProfile, 
  notificationsEnabled, 
  setNotificationsEnabled, 
  onClose 
}) => {
  const t = translations[language];

  const updateField = (field: keyof UserProfile, value: string | number) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const languages = [
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
  ];

  const themeOptions: { value: Theme, label: string, icon: string }[] = [
    { value: 'light', label: t.light, icon: 'fa-sun' },
    { value: 'dark', label: t.dark, icon: 'fa-moon' },
  ];

  const sexOptions: { value: UserSex, label: string }[] = [
    { value: 'male', label: t.male },
    { value: 'female', label: t.female },
    { value: 'trans', label: t.trans },
    { value: 'nopref', label: t.nopref },
  ];

  return (
    <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950 z-[100] animate-in slide-in-from-right duration-300 flex flex-col">
      <header className="bg-indigo-600 dark:bg-indigo-900 text-white p-4 flex justify-between items-center shadow-lg">
        <button onClick={onClose} className="p-2"><i className="fas fa-arrow-left"></i></button>
        <h2 className="font-bold text-lg">{t.profile} & {t.settings}</h2>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-12">
        {/* Personal Data Section */}
        <section className="space-y-4">
          <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t.profile}</h3>
          
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.fullName}</label>
              <input 
                type="text" 
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none font-bold focus:border-indigo-400"
                value={profile.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.height}</label>
                <input 
                  type="number" 
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none font-bold focus:border-indigo-400"
                  value={profile.heightCm}
                  onChange={(e) => updateField('heightCm', Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.age}</label>
                <input 
                  type="number" 
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none font-bold focus:border-indigo-400"
                  value={profile.age}
                  onChange={(e) => updateField('age', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.weight}</label>
                <input 
                  type="number" 
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none font-bold focus:border-indigo-400"
                  value={profile.weightKg}
                  onChange={(e) => updateField('weightKg', Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.targetWeight}</label>
                <input 
                  type="number" 
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none font-bold focus:border-indigo-400"
                  value={profile.targetWeightKg}
                  onChange={(e) => updateField('targetWeightKg', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.sex}</label>
              <div className="grid grid-cols-2 gap-2">
                {sexOptions.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => updateField('sex', opt.value)}
                    className={`p-2.5 rounded-xl text-[10px] font-black uppercase transition-all border-2 ${profile.sex === opt.value ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-slate-50 dark:bg-slate-800 border-slate-50 dark:border-slate-800 text-slate-400'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Preferences Section */}
        <section className="space-y-4">
          <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t.settings}</h3>
          
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${notificationsEnabled ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-400'}`}>
                  <i className={`fas ${notificationsEnabled ? 'fa-bell' : 'fa-bell-slash'}`}></i>
                </div>
                <div>
                  <p className="font-black text-slate-800 dark:text-slate-100 text-sm">{t.notifications}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">{t.enableNotifications}</p>
                </div>
              </div>
              <button 
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`w-12 h-6 rounded-full transition-colors relative ${notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notificationsEnabled ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>

            {/* Theme Toggle Button */}
            <div className="space-y-3 pt-2">
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.theme}</p>
              <div className="grid grid-cols-2 gap-2">
                {themeOptions.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={`flex items-center justify-center gap-3 p-3 rounded-2xl border-2 transition-all ${theme === opt.value ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'border-slate-50 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-500'}`}
                  >
                    <i className={`fas ${opt.icon} text-sm`}></i>
                    <span className="font-black text-xs uppercase tracking-widest">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">{t.language}</p>
              <div className="grid grid-cols-2 gap-2">
                {languages.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code as Language)}
                    className={`flex items-center justify-between p-3 rounded-2xl border-2 transition-all ${language === lang.code ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'border-slate-50 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-500'}`}
                  >
                    <span className="font-bold text-xs">{lang.label}</span>
                    <span>{lang.flag}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <button 
          onClick={onClose}
          className="w-full bg-slate-900 dark:bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-slate-200 dark:shadow-none active:scale-95 transition-all"
        >
          {t.save}
        </button>
      </div>
    </div>
  );
};

export default ProfileView;
