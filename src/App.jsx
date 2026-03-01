import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import MatchSetup from './pages/MatchSetup';
import ScoringDashboard from './pages/ScoringDashboard';
import PublicView from './pages/PublicView';
import TournamentSetup from './pages/TournamentSetup';
import TournamentDashboard from './pages/TournamentDashboard';
import TournamentRegister from './pages/TournamentRegister';
import TournamentPublic from './pages/TournamentPublic';
import './App.css';

const App = () => {
  return (
    <BrowserRouter>
      <div className="app">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />

            {/* Match routes */}
            <Route path="/setup" element={<MatchSetup />} />
            <Route path="/match/:id" element={<ScoringDashboard />} />
            <Route path="/live/:shareCode" element={<PublicView />} />

            {/* Tournament routes */}
            <Route path="/tournament/create" element={<TournamentSetup />} />
            <Route path="/tournament/:id" element={<TournamentDashboard />} />
            <Route path="/tournament/register/:code" element={<TournamentRegister />} />
            <Route path="/tournament/public/:code" element={<TournamentPublic />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
