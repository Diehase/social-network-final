import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';

export default function Login() {
  const { login } = useAuth();
  
  // ЗАЩИТА: Если контекст вернул null, создаем заглушку t, чтобы не было ошибки
  const localeContext = useLocale();
  const t = localeContext ? localeContext.t : (key) => key;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      // Если сервер вернул 401, выводим ошибку
      setError(err.response?.data?.error || t('invalidEmailOrPassword'));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] flex items-center justify-center px-4 transition-colors duration-300">
      <div className="w-full max-w-md anim-fade">
        
        {/* Логотип в новом стиле */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-zinc-900 dark:bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
            <span className="text-2xl font-black text-white dark:text-zinc-900">E</span>
          </div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tighter">EduNet</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-2 text-sm font-medium">{t('connectWithPeople')}</p>
        </div>

        {/* Карточка формы */}
        <div className="card p-8 shadow-2xl shadow-zinc-200/50 dark:shadow-none">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">{t('welcomeBack')}</h2>

          {error && (
            <div className="flex items-center gap-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl mb-6 text-sm font-semibold">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="label">{t('email')}</label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                className="input" 
                placeholder="name@example.com" 
                required 
              />
            </div>

            <div>
              <label className="label">{t('password')}</label>
              <div className="relative">
                <input 
                  type={showPass ? 'text' : 'password'} 
                  value={password} 
                  onChange={e => setPassword(e.target.value)}
                  className="input pr-12" 
                  placeholder="••••••••" 
                  required 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn btn-primary w-full py-3 mt-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : t('signIn')}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800 text-center">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
              {t('dontHaveAccount')}{' '}
              <Link href="/register" className="text-zinc-900 dark:text-white font-bold hover:underline underline-offset-4">
                {t('createOne')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}