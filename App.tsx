
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import SalesPipeline from './pages/SalesPipeline';
import Marketing from './pages/Marketing';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import AIAssistant from './pages/AIAssistant';
import SocialAutomation from './pages/SocialAutomation';
import Finance from './pages/Finance';
import Analytics from './pages/Analytics';
import { AnimatePresence, motion } from 'motion/react';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import Options from './pages/Options';
import Settings from './pages/Settings';
import { CustomerProvider } from './contexts/CustomerContext';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLanding, setShowLanding] = useState(true);

  // Check if user has already logged in in this session
  useEffect(() => {
    const loggedIn = sessionStorage.getItem('isLoggedIn');
    if (loggedIn === 'true') {
      setIsLoggedIn(true);
    }
    
    // Check if landing has been dismissed in this session
    const landingDismissed = sessionStorage.getItem('landingDismissed');
    if (landingDismissed === 'true') {
      setShowLanding(false);
    }
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setShowLanding(false);
    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('landingDismissed', 'true');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('landingDismissed');
    setIsLoggedIn(false);
    setShowLanding(true);
  };

  return (
    <CustomerProvider>
      <AnimatePresence mode="wait">
        {showLanding && !isLoggedIn ? (
          <LandingPage key="landing" onLogin={handleLogin} />
        ) : !isLoggedIn ? (
          <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
            <LoginPage onLogin={handleLogin} />
          </motion.div>
        ) : (
          <motion.div key="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
            <Router>
              <Layout onLogout={handleLogout}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/customers" element={<Customers />} />
                  <Route path="/customers/:id" element={<CustomerDetail />} />
                  <Route path="/sales" element={<SalesPipeline />} />
                  <Route path="/marketing" element={<Marketing />} />
                  <Route path="/social" element={<SocialAutomation />} />
                  <Route path="/finance" element={<Finance />} />
                  <Route path="/assistant" element={<AIAssistant />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/options" element={<Options />} />
                  <Route path="/settings" element={<Settings />} />
                </Routes>
              </Layout>
            </Router>
          </motion.div>
        )}
      </AnimatePresence>
    </CustomerProvider>
  );
};

export default App;
