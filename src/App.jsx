import { useEffect, useState } from 'react'
import './App.css'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import WorkloadAnalysis from './components/WorkloadAnalysis'
import Schedule from './components/Schedule'
import LoginPage from './components/LoginPage'
import { authStorage } from './services/auth'

function App() {
  const getInitialTheme = () => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  const getInitialSubjects = () => {
    const saved = localStorage.getItem('subjects')
    return saved ? JSON.parse(saved) : []
  }

  const getInitialCheckedItems = () => {
    const saved = localStorage.getItem('checkedItems')
    return saved ? JSON.parse(saved) : {}
  }

  const [subjects, setSubjects] = useState(getInitialSubjects)
  const [subjName, setSubjName] = useState('')
  const [subjChapters, setSubjChapters] = useState(1)
  const [subjDate, setSubjDate] = useState('')
  const [checkedItems, setCheckedItems] = useState(getInitialCheckedItems)
  const [showPlan, setShowPlan] = useState(false)
  const [theme, setTheme] = useState(getInitialTheme)
  const [authToken, setAuthToken] = useState(() => authStorage.getToken())
  const [authUser, setAuthUser] = useState(() => authStorage.getUser())

  const colors = ['#6366f1', '#f43f5e', '#f59e0b', '#10b981', '#8b5cf6']

  const addSubject = () => {
    if (!subjName.trim() || !subjDate) return

    const color = colors[subjects.length % colors.length]
    setSubjects([
      ...subjects,
      {
        id: Date.now(),
        name: subjName,
        chaps: parseInt(subjChapters),
        date: subjDate,
        color,
      },
    ])

    setSubjName('')
    setSubjChapters(1)
    setSubjDate('')
  }

  const generatePlan = () => {
    setShowPlan(true)
  }

  const handleCheckboxChange = (key) => {
    setCheckedItems({
      ...checkedItems,
      [key]: !checkedItems[key],
    })
  }

  const clearAll = () => {
    setCheckedItems({})
    setShowPlan(false)
    setSubjects([])
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('subjects', JSON.stringify(subjects))
  }, [subjects])

  useEffect(() => {
    localStorage.setItem('checkedItems', JSON.stringify(checkedItems))
  }, [checkedItems])

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'))
  }

  const deleteSubject = (subjId) => {
    setSubjects(subjects.filter((s) => s.id !== subjId))
    const newCheckedItems = {}
    Object.keys(checkedItems).forEach((key) => {
      if (!key.startsWith(`${subjId}-`)) {
        newCheckedItems[key] = checkedItems[key]
      }
    })
    setCheckedItems(newCheckedItems)
  }

  const deleteChapter = (subjId, chapter) => {
    const key = `${subjId}-${chapter}`
    const newCheckedItems = { ...checkedItems }
    delete newCheckedItems[key]
    setCheckedItems(newCheckedItems)
    
    setSubjects(
      subjects.map((s) => {
        if (s.id === subjId) {
          return { ...s, chaps: s.chaps - 1 }
        }
        return s
      })
    )
  }

  const handleAuthSuccess = (authData) => {
    authStorage.saveAuth(authData)
    setAuthToken(authData.token)
    setAuthUser(authData.user || null)
  }

  const handleLogout = () => {
    authStorage.clear()
    setAuthToken(null)
    setAuthUser(null)
  }

  if (!authToken) {
    return <LoginPage onAuthSuccess={handleAuthSuccess} />
  }

  if (showPlan) {
    return (
      <div className="app-container">
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => setShowPlan(false)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: 'var(--primary)',
              }}
            >
              ← Back
            </button>
            <div className="logo" style={{ margin: 0 }}>
              <span>⚡</span> Deadline Driven
            </div>
          </div>
          <div className="header-actions">
            <button className="theme-toggle" onClick={toggleTheme}>
              {theme === 'light' ? 'Night View' : 'Day View'}
            </button>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <div className="main-container">
          <main className="content" style={{ gridColumn: '1 / -1' }}>
            <WorkloadAnalysis
              subjects={subjects}
              checkedItems={checkedItems}
              onClearAll={clearAll}
              onDeleteSubject={deleteSubject}
            />
            <Schedule
              subjects={subjects}
              checkedItems={checkedItems}
              onCheckboxChange={handleCheckboxChange}
              onClearAll={clearAll}
              onDeleteChapter={deleteChapter}
            />
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <div className="logo">
            <span>⚡</span> Deadline Driven
          </div>
          <div className="user-greeting">Signed in as {authUser?.fullName || authUser?.email || 'User'}</div>
        </div>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'light' ? 'Night View' : 'Day View'}
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="main-container">
        <Sidebar
          subjName={subjName}
          setSubjName={setSubjName}
          subjChapters={subjChapters}
          setSubjChapters={setSubjChapters}
          subjDate={subjDate}
          setSubjDate={setSubjDate}
          onAddSubject={addSubject}
        />

        <main className="content">
          <Dashboard
            subjects={subjects}
            onGeneratePlan={generatePlan}
            onDeleteSubject={deleteSubject}
          />
        </main>
      </div>
    </div>
  )
}

export default App
