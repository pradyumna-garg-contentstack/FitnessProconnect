import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ConsentModal, { useConsent } from './components/ConsentModal'
import HomePage from './pages/HomePage'
import FindTrainerPage from './pages/FindTrainerPage'
import TrainerProfilePage from './pages/TrainerProfilePage'
import FitnessContentPage from './pages/FitnessContentPage'
import FitnessArticlePage from './pages/FitnessArticlePage'

function App() {
  const { showModal, handleAccept, handleDecline } = useConsent()

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/find-trainer" element={<FindTrainerPage />} />
          <Route path="/trainer/:id" element={<TrainerProfilePage />} />
          <Route path="/fitness-content" element={<FitnessContentPage />} />
          <Route path="/fitness-content/:slug" element={<FitnessArticlePage />} />
          <Route path="/my-account" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">My Account - Coming Soon</h1></div>} />
          <Route path="/help" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">Help Center - Coming Soon</h1></div>} />
        </Routes>
      </Layout>
      
      {/* GDPR Consent Modal */}
      <ConsentModal
        isOpen={showModal}
        onAccept={handleAccept}
        onDecline={handleDecline}
      />
    </Router>
  )
}

export default App 