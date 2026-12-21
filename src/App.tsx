import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Works from './pages/Works'
import WorkEdit from './pages/WorkEdit'
import QuestionsNew from './pages/QuestionsNew'
import Questions from './pages/Questions'
import Practice from './pages/Practice'
import LibraryPage from './pages/Library'
import SettingsPage from './pages/SettingsPage'
import PrintSession from './pages/PrintSession'
import PracticeSet from './pages/PracticeSet'

export default function App() {
  return (
    <Routes>
      <Route path="/print/:sessionId" element={<PrintSession />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/works" element={<Works />} />
        <Route path="/works/:id" element={<WorkEdit />} />
        <Route path="/questions/new" element={<QuestionsNew />} />
        <Route path="/questions/:sessionId" element={<Questions />} />
        <Route path="/questions" element={<Questions />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/set/:setId" element={<PracticeSet />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
