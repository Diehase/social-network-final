import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';
import { WSProvider } from '../context/WSContext';
import { ToastProvider } from '../context/ToastContext';
import { LocaleProvider } from '../context/LocaleContext'; // Добавили импорт
import Layout from '../components/Layout';

export default function App({ Component, pageProps }) {
  return (
    // LocaleProvider должен быть здесь, чтобы t() работал во всем приложении
    <LocaleProvider>
      <AuthProvider>
        <WSProvider>
          <ToastProvider>
            <Layout>
              <Component {...pageProps} />
            </Layout>
          </ToastProvider>
        </WSProvider>
      </AuthProvider>
    </LocaleProvider>
  );
}