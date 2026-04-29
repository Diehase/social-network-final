import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const locales = ['en', 'ru', 'kk'];
const localeLabels = { en: 'EN', ru: 'RU', kk: 'KK' };

const translations = {
  en: {
    appName: 'EduNet',
    connectWithPeople: 'Connect with people around you',
    home: 'Home',
    groups: 'Groups',
    chat: 'Chat',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No notifications',
    searchPeople: 'Search people…',
    toggleTheme: 'Toggle theme',
    switchLanguage: 'Switch language',
    accept: 'Accept',
    decline: 'Decline',
    followRequestAccepted: 'Follow request accepted',
    failed: 'Failed',
    email: 'Email',
    password: 'Password',
    welcomeBack: 'Welcome back',
    signIn: 'Sign In',
    signingIn: 'Signing in…',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    createOne: 'Create one',
    joinEduNet: 'Join EduNet',
    createYourAccount: 'Create your account',
    creatingAccount: 'Creating account…',
    createAccount: 'Create Account',
    firstName: 'First Name',
    lastName: 'Last Name',
    dateOfBirth: 'Date of Birth',
    nickname: 'Nickname',
    aboutMe: 'About Me',
    profilePhoto: 'Profile Photo',
    optional: 'Optional',
    uploadPhoto: 'Upload photo',
    changePhoto: 'Change photo',
    registrationFailed: 'Registration failed',
    invalidEmailOrPassword: 'Invalid email or password',
    firstNamePlaceholder: 'John',
    lastNamePlaceholder: 'Doe',
    emailPlaceholder: 'you@example.com',
    passwordPlaceholder: 'Min 6 characters',
    nicknamePlaceholder: '@username',
    aboutMePlaceholder: 'Tell us about yourself…',
  },
  ru: {
    appName: 'EduNet',
    connectWithPeople: 'Общайтесь с людьми рядом',
    home: 'Главная',
    groups: 'Группы',
    chat: 'Чат',
    notifications: 'Уведомления',
    markAllRead: 'Отметить все как прочитанные',
    noNotifications: 'Нет уведомлений',
    searchPeople: 'Найти людей…',
    toggleTheme: 'Сменить тему',
    switchLanguage: 'Сменить язык',
    accept: 'Принять',
    decline: 'Отклонить',
    followRequestAccepted: 'Запрос принят',
    failed: 'Не удалось',
    email: 'Email',
    password: 'Пароль',
    welcomeBack: 'С возвращением',
    signIn: 'Войти',
    signingIn: 'Вход…',
    dontHaveAccount: 'Нет аккаунта?',
    alreadyHaveAccount: 'Уже есть аккаунт?',
    createOne: 'Создать',
    joinEduNet: 'Присоединяйтесь к EduNet',
    createYourAccount: 'Создайте аккаунт',
    creatingAccount: 'Создание аккаунта…',
    createAccount: 'Создать аккаунт',
    firstName: 'Имя',
    lastName: 'Фамилия',
    dateOfBirth: 'Дата рождения',
    nickname: 'Псевдоним',
    aboutMe: 'О себе',
    profilePhoto: 'Фото профиля',
    optional: 'Необязательно',
    uploadPhoto: 'Загрузить фото',
    changePhoto: 'Изменить фото',
    registrationFailed: 'Не удалось зарегистрироваться',
    invalidEmailOrPassword: 'Неверный email или пароль',
    firstNamePlaceholder: 'Иван',
    lastNamePlaceholder: 'Иванов',
    emailPlaceholder: 'you@example.com',
    passwordPlaceholder: 'Минимум 6 символов',
    nicknamePlaceholder: '@никнейм',
    aboutMePlaceholder: 'Расскажите о себе…',
  },
  kk: {
    appName: 'EduNet',
    connectWithPeople: 'Өзіңізге жақын адамдармен байланысыңыз',
    home: 'Басты бет',
    groups: 'Топтар',
    chat: 'Чат',
    notifications: 'Хабарландырулар',
    markAllRead: 'Барлығын оқыған ретінде белгілеу',
    noNotifications: 'Хабарландыру жоқ',
    searchPeople: 'Адамдарды іздеу…',
    toggleTheme: 'Тақырыпты ауыстыру',
    switchLanguage: 'Тілді ауыстыру',
    accept: 'Қабылдау',
    decline: 'Бас тарту',
    followRequestAccepted: 'Сұраныс қабылданды',
    failed: 'Сәтсіз',
    email: 'Электрондық пошта',
    password: 'Құпия сөз',
    welcomeBack: 'Қош келдіңіз',
    signIn: 'Кіру',
    signingIn: 'Кіру…',
    dontHaveAccount: 'Есептік жазбаңыз жоқ па?',
    alreadyHaveAccount: 'Есептік жазбаңыз бар ма?',
    createOne: 'Тіркелу',
    joinEduNet: 'EduNet-ке қосылыңыз',
    createYourAccount: 'Есептік жазба жасаңыз',
    creatingAccount: 'Есептік жазба жасалуда…',
    createAccount: 'Аккаунт жасау',
    firstName: 'Аты',
    lastName: 'Тегі',
    dateOfBirth: 'Туу күні',
    nickname: 'Логин',
    aboutMe: 'Өзіңіз туралы',
    profilePhoto: 'Профиль фото',
    optional: 'Қосымша',
    uploadPhoto: 'Фото жүктеу',
    changePhoto: 'Фотоны өзгерту',
    registrationFailed: 'Тіркелу сәтсіз аяқталды',
    invalidEmailOrPassword: 'Email немесе құпия сөз қате',
    firstNamePlaceholder: 'Аян',
    lastNamePlaceholder: 'Әбдіқадыр',
    emailPlaceholder: 'you@example.com',
    passwordPlaceholder: 'Минималды 6 таңба',
    nicknamePlaceholder: '@тег',
    aboutMePlaceholder: 'Өзіңіз туралы қысқаша жазыңыз…',
  },
};

const LocaleContext = createContext(null);

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState('en');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('locale');
    if (stored && locales.includes(stored)) {
      setLocaleState(stored);
      return;
    }
    const browserLocale = navigator.language?.slice(0, 2);
    if (browserLocale && locales.includes(browserLocale)) {
      setLocaleState(browserLocale);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.documentElement.lang = locale;
    localStorage.setItem('locale', locale);
  }, [locale]);

  const setLocale = newLocale => {
    if (!locales.includes(newLocale)) return;
    setLocaleState(newLocale);
  };

  const t = key => translations[locale]?.[key] ?? translations.en[key] ?? key;

  const value = useMemo(() => ({ locale, setLocale, locales, localeLabels, t }), [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
