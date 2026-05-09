import { useState, useEffect } from 'react';
import './App.css';
import WelcomePage from './components/WelcomePage';
import MainPage from './components/MainPage';
import LoginModal from './components/LoginModal';

function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
      setIsLoggedIn(true);
    }
  }, []);

  const handleEnter = () => {
    setShowWelcome(false);
  };

  const handleLogin = (newToken) => {
    setToken(newToken);
    setIsLoggedIn(true);
    localStorage.setItem('token', newToken);
    setShowLogin(false);
  };

  const handleLogout = () => {
    setToken(null);
    setIsLoggedIn(false);
    localStorage.removeItem('token');
  };

  return (
    <div className="App">
      {showWelcome ? (
        <WelcomePage onEnter={handleEnter} />
      ) : (
        <MainPage
          isLoggedIn={isLoggedIn}
          token={token}
          onLoginClick={() => setShowLogin(true)}
          onLogout={handleLogout}
        />
      )}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLogin={handleLogin}
        />
      )}
    </div>
  );
}

export default App;
