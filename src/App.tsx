import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Dashboard from './screens/Dashboard'
import TripPlanner from './screens/TripPlanner'
import ActiveTravel from './screens/ActiveTravel'
import Settings from './screens/Settings'
import PersonProfile from './screens/PersonProfile'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new-trip" element={<TripPlanner />} />
        <Route path="/travel" element={<ActiveTravel />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/person/:personId" element={<PersonProfile />} />
      </Routes>
    </Router>
  )
}

export default App
