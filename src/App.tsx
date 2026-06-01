import { GameScreen } from "./components/GameScreen";
import { SettingsScreen } from "./components/SettingsScreen";
import { TournamentProvider, useTournament } from "./context/TournamentContext";
import { I18nProvider } from "./i18n/I18nContext";
import { ThemeProvider } from "./context/ThemeContext";

function AppContent() {
  const { view } = useTournament();
  return view === "game" ? <GameScreen /> : <SettingsScreen />;
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <TournamentProvider>
          <AppContent />
        </TournamentProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
