import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth, API } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';

export default function Home() {
  const { user } = useAuth();
  const { t } = useLocale();

  // ЗАЩИТА ОТ КРАША: Если данные пользователя еще не подгрузились, показываем красивый лоадер
  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen bg-zinc-50 dark:bg-[#09090b]">
        <div className="w-10 h-10 border-4 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 flex gap-6 anim-fade">
      
      {/* ЛЕНТА (СЛЕВА) */}
      <div className="flex-1 space-y-6">
        <div className="card p-4">
          <div className="flex gap-4">
            <img src={user.avatar ? `${API}${user.avatar}` : '/default-avatar.png'} className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white" alt="avatar" />
            <textarea 
              className="flex-1 bg-transparent border-0 outline-none resize-none py-2 text-lg placeholder-zinc-400 dark:text-zinc-100"
              placeholder={t('whatsOnYourMind')}
            />
          </div>
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex gap-2">
               <button className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 font-bold text-sm flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all">
                 🖼️ Photo
               </button>
               <button className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 font-bold text-sm flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all">
                 🌍 Public
               </button>
            </div>
            {/* Кнопка публикации (Industrial Black) */}
            <button className="btn btn-primary px-8">{t('post')}</button>
          </div>
        </div>

        {/* Пустая лента */}
        <div className="card p-20 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center text-zinc-400 mb-4 text-3xl">📁</div>
          <p className="font-bold text-zinc-900 dark:text-white">{t('noPostsYet')}</p>
          <p className="text-zinc-400 text-sm mt-1">{t('followToSeePosts') || 'Подпишитесь на людей, чтобы видеть посты'}</p>
        </div>
      </div>

      {/* САЙДБАР (СПРАВА) */}
      <div className="w-80 hidden lg:block space-y-6">
        <div className="card overflow-hidden">
          {/* Шапка карточки профиля (графитовый цвет вместо синего) */}
          <div className="h-20 bg-zinc-900 dark:bg-zinc-800" />
          <div className="px-6 pb-6 -mt-10 text-center">
            <img src={user.avatar ? `${API}${user.avatar}` : '/default-avatar.png'} 
                 className="w-20 h-20 rounded-2xl mx-auto border-4 border-white dark:border-[#18181b] bg-white shadow-lg object-cover" alt="avatar" />
            <h3 className="text-lg font-black mt-3 text-zinc-900 dark:text-white">{user.first_name} {user.last_name}</h3>
            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">@{user.nickname || 'user'}</p>
            
            <Link href={`/profile/${user.id}`} className="btn btn-secondary w-full mt-5 py-2 text-xs uppercase tracking-widest">
              {t('viewProfile') || 'View Profile'}
            </Link>
          </div>
        </div>

        <div className="card p-6">
          <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">{t('quickLinks') || 'Quick Links'}</h4>
          <nav className="space-y-4">
            <Link href="/groups" className="flex items-center gap-3 text-sm font-bold text-zinc-700 dark:text-zinc-300 hover:text-zinc-400 transition-colors">
              <span className="text-lg">👥</span> {t('groups') || 'Groups'}
            </Link>
            <Link href="/chat" className="flex items-center gap-3 text-sm font-bold text-zinc-700 dark:text-zinc-300 hover:text-zinc-400 transition-colors">
              <span className="text-lg">💬</span> {t('messages') || 'Messages'}
            </Link>
            <Link href={`/profile/${user.id}`} className="flex items-center gap-3 text-sm font-bold text-zinc-700 dark:text-zinc-300 hover:text-zinc-400 transition-colors">
              <span className="text-lg">👤</span> {t('myProfile') || 'My Profile'}
            </Link>
          </nav>
        </div>
      </div>

    </div>
  );
}