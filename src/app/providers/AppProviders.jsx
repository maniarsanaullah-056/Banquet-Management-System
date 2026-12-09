import { ThemeModeProvider } from '../../context/ThemeModeContext';
import { NotificationProvider } from '../../context/NotificationContext';
import { AuthProvider } from '../../context/AuthContext';
import { DataProvider } from '../../context/DataContext';

export default function AppProviders({ children }) {
  return (
    <ThemeModeProvider>
      <NotificationProvider>
        <AuthProvider>
          <DataProvider>{children}</DataProvider>
        </AuthProvider>
      </NotificationProvider>
    </ThemeModeProvider>
  );
}
