import { HashRouter as Router, Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Menu from '@/Components/Menu'
import './App.css'
import Chat from '@/Pages/Chat'
import Home from '@/Pages/Home'
import Tests from '@/Pages/Tests'
import CollectionsList from '@/Pages/Collections/List'
import CollectionsNew from '@/Pages/Collections/New'
import CollectionsQuery from '@/Pages/Collections/Query'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Config from '@/Pages/Config'

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="container">
          <Menu />
          <div className="content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/chat/:chatId" element={<Chat />} />
              <Route path="/tests" element={<Tests />} />
              <Route path="/collections" element={<CollectionsList />} />
              <Route path="/collections/new" element={<CollectionsNew />} />
              <Route path="/collections/:name/query" element={<CollectionsQuery />} />
              <Route path="/config" element={<Config />} />
            </Routes>
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="colored"
            />
          </div>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App