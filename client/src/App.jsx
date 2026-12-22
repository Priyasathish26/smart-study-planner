
import { useEffect, useMemo, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate
} from 'react-router-dom'
import './App.css'

const API = 'http://localhost:5000/api'

const getDate = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const formatDate = (value) => {
  if (!value) return 'Date not set'

  // Add a midday time for date-only values to avoid timezone shifts.
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value
  )

  if (Number.isNaN(date.getTime())) return 'Date not set'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const emptyForm = {
  subject: '',
  topic: '',
  studyDate: '',
  duration: '',
  reminderTime: ''
}

async function readResponse(response) {
  try {
    return await response.json()
  } catch {
    return {}
  }
}

/* ================= PASSWORD FIELD ================= */

function PasswordField({ value, onChange, placeholder }) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="password-wrap">
      <input
        type={showPassword ? 'text' : 'password'}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
      />

      <button
        type="button"
        className="eye-btn"
        onClick={() => setShowPassword(previous => !previous)}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        title={showPassword ? 'Hide password' : 'Show password'}
      >
        {showPassword ? '🙈' : '👁'}
      </button>
    </div>
  )
}

/* ================= LOGIN ================= */

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (event) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await readResponse(response)

      if (!response.ok) {
        setMessage(data.message || 'Login failed. Please check your details.')
        return
      }

      if (!data.token) {
        setMessage('The server did not return a login token.')
        return
      }

      // Save login details for the dashboard.
      const user = data.user || data.data?.user || data.data || {}

      localStorage.setItem('token', data.token)
      localStorage.setItem(
        'profileName',
        user.name ||
        user.fullName ||
        data.name ||
        localStorage.getItem('profileName') ||
        email.split('@')[0]
      )
      localStorage.setItem('profileEmail', user.email || data.email || email)

      // ADDED: Save the latest successful login date.
      localStorage.setItem(
        'loginDate',
        new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        })
      )

      navigate('/dashboard', { replace: true })
    } catch {
      setMessage('Cannot connect to the server. Please check your backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/login" className="auth-brand">
          <span className="auth-logo">S</span>
          <span>StudyFlow</span>
        </Link>

        <div className="auth-heading">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Sign in to your account</h1>
          <p>Continue planning your learning journey.</p>
        </div>

        <form onSubmit={handleLogin}>
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={event => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">Password</label>
          <PasswordField
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="Enter your password"
          />

          {message && <p className="auth-error">{message}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create an account</Link>
        </p>

        <p className="auth-footnote">
          Your personal space to plan, focus and make progress.
        </p>
      </div>
    </div>
  )
}

/* ================= REGISTER ================= */

function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (event) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      })

      const data = await readResponse(response)

      if (!response.ok) {
        setMessage(data.message || 'Registration failed.')
        return
      }

      // Keep the name so it can be used if the login response omits it.
      localStorage.setItem('profileName', name)
      localStorage.setItem('profileEmail', email)

      navigate('/login', { replace: true })
    } catch {
      setMessage('Cannot connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/login" className="auth-brand">
          <span className="auth-logo">S</span>
          <span>StudyFlow</span>
        </Link>

        <div className="auth-heading">
          <span className="auth-eyebrow">GET STARTED</span>
          <h1>Create your account</h1>
          <p>Set up your personal study workspace.</p>
        </div>

        <form onSubmit={handleRegister}>
          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={event => setName(event.target.value)}
            autoComplete="name"
            required
          />

          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={event => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">Password</label>
          <PasswordField
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="Create a password"
          />

          {message && <p className="auth-error">{message}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

/* ================= DASHBOARD ================= */

function Dashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const profileName = localStorage.getItem('profileName') || 'Student'
  const profileEmail = localStorage.getItem('profileEmail') || ''

  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [editingId, setEditingId] = useState(null)
  const [activeMenu, setActiveMenu] = useState('overview')
  const [selectedDate, setSelectedDate] = useState(getDate())
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const [form, setForm] = useState(emptyForm)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('profileName')
    localStorage.removeItem('profileEmail')
    navigate('/login', { replace: true })
  }

  const loadSessions = async () => {
    try {
      const response = await fetch(`${API}/sessions`, { headers })
      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load study sessions.')
      }

      const items = Array.isArray(data)
        ? data
        : data.sessions || data.data || []

      setSessions(items)
    } catch (error) {
      setMessage(error.message)
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) loadSessions()
  }, [token])

  const completed = sessions.filter(
    session => session.status === 'Completed'
  ).length

  const pending = sessions.length - completed

  const totalMinutes = sessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  )

  const progress = sessions.length
    ? Math.round((completed / sessions.length) * 100)
    : 0

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  const notifications = useMemo(() => {
    const items = [{
      id: 'welcome',
      icon: '👋',
      title: `Welcome, ${profileName}`,
      description: 'Your StudyFlow workspace is ready.',
      date: 'Welcome'
    }]

    sessions.forEach(session => {
      items.push({
        id: session._id || session.id,
        icon: session.status === 'Completed' ? '✓' : '◷',
        title: session.status === 'Completed'
          ? 'Study session completed'
          : 'Study session pending',
        description: `${session.subject || 'Study'} — ${session.topic || ''}`,
        date: formatDate(session.studyDate)
      })
    })

    return items
  }, [sessions, profileName])

  const handleChange = (event) => {
    setForm(previous => ({
      ...previous,
      [event.target.name]: event.target.value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const url = editingId
        ? `${API}/sessions/${editingId}`
        : `${API}/sessions`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify({
          ...form,
          duration: Number(form.duration)
        })
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save study session.')
      }

      setMessage(
        editingId
          ? 'Study session updated successfully.'
          : 'Study session added successfully.'
      )
      setMessageType('success')
      setForm(emptyForm)
      setEditingId(null)
      await loadSessions()
    } catch (error) {
      setMessage(error.message)
      setMessageType('error')
    } finally {
      setSaving(false)
    }
  }

  const editSession = (session) => {
    setEditingId(session._id || session.id)
    setForm({
      subject: session.subject || '',
      topic: session.topic || '',
      studyDate: session.studyDate
        ? getDate(new Date(session.studyDate))
        : '',
      duration: session.duration || '',
      reminderTime: session.reminderTime || ''
    })
    setMessage('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const deleteSession = async (id) => {
    if (!window.confirm('Are you sure you want to delete this session?')) {
      return
    }

    try {
      const response = await fetch(`${API}/sessions/${id}`, {
        method: 'DELETE',
        headers
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete session.')
      }

      setMessage('Study session deleted successfully.')
      setMessageType('success')
      await loadSessions()
    } catch (error) {
      setMessage(error.message)
      setMessageType('error')
    }
  }

  const completeSession = async (id) => {
    try {
      const response = await fetch(`${API}/sessions/${id}/status`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: 'Completed' })
      })

      const data = await readResponse(response)

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update session status.')
      }

      setMessage('Great work! Your session is completed.')
      setMessageType('success')
      await loadSessions()
    } catch (error) {
      setMessage(error.message)
      setMessageType('error')
    }
  }

  const changeSection = (section) => {
    setActiveMenu(section)
    setMessage('')
  }

  // Calendar values
  const year = calendarMonth.getFullYear()
  const month = calendarMonth.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ]

  const dateHasSession = (day) => {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

    return sessions.some(session =>
      session.studyDate &&
      getDate(new Date(session.studyDate)) === date
    )
  }

  const selectedDateSessions = sessions.filter(session =>
    session.studyDate &&
    getDate(new Date(session.studyDate)) === selectedDate
  )

  if (!token) return <Navigate to="/login" replace />

  const navItems = [
    { id: 'overview', icon: '⌂', label: 'Overview' },
    { id: 'calendar', icon: '▦', label: 'Calendar' },
    { id: 'notifications', icon: '♧', label: 'Notifications' },
    { id: 'sessions', icon: '▤', label: 'My Study Sessions' }
  ]

  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>StudyFlow</h2>
            <span>STUDENT WORKSPACE</span>
          </div>
        </div>

        <p className="menu-title">MENU</p>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <button
              key={item.id}
              className={activeMenu === item.id ? 'active-menu' : ''}
              onClick={() => changeSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.id === 'notifications' && pending > 0 && (
                <span className="notification-count">{pending}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span>✦</span>
            <strong>Keep going!</strong>
            <p>Small steps every day lead to big achievements.</p>
          </div>

          <button className="sidebar-logout" onClick={logout}>
            ↪ <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="topbar-label">YOUR WORKSPACE</span>
            <h3>
              {activeMenu === 'profile'
                ? 'My Profile'
                : navItems.find(item => item.id === activeMenu)?.label}
            </h3>
          </div>

          <div className="topbar-right">
            <button
              className="topbar-bell"
              onClick={() => changeSection('notifications')}
              title="Notifications"
            >
              ♧
              {pending > 0 && <span className="bell-dot" />}
            </button>

            {/* ADDED: Clickable profile section */}
            <button
              type="button"
              className="profile-info"
              onClick={() => changeSection('profile')}
              title="View My Profile"
              aria-label="Open My Profile"
            >
              <div className="profile-avatar">
                {profileName.charAt(0).toUpperCase()}
              </div>
              <div className="profile-text">
                <strong>{profileName}</strong>
                <span>{profileEmail || 'My Account'}</span>
              </div>
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          {message && (
            <div className={`status-message ${messageType}`}>
              {message}
            </div>
          )}

          {/* OVERVIEW PAGE */}

          {activeMenu === 'overview' && (
            <section className="page-section">
              <div className="welcome-banner">
                <div>
                  <span>YOUR PERSONAL LEARNING SPACE</span>
                  <h1>Welcome back, {profileName}! 👋</h1>
                  <p>Make today count. Keep learning and moving forward.</p>
                </div>
                <div className="welcome-art">📚</div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>Your Overview</h2>
                  <p>A quick look at your learning activity.</p>
                </div>
                <span className="today-label">{formatDate(getDate())}</span>
              </div>

              <div className="stats-grid">
                <div className="stat-card purple">
                  <div className="stat-top">
                    <span>Total Study Time</span>
                    <span className="stat-icon">◷</span>
                  </div>
                  <h2>{hours}h {minutes}m</h2>
                  <p>Total planned study duration</p>
                </div>

                <div className="stat-card blue">
                  <div className="stat-top">
                    <span>Total Sessions</span>
                    <span className="stat-icon">▤</span>
                  </div>
                  <h2>{sessions.length}</h2>
                  <p>Your planned sessions</p>
                </div>

                <div className="stat-card green">
                  <div className="stat-top">
                    <span>Completed</span>
                    <span className="stat-icon">✓</span>
                  </div>
                  <h2>{completed}</h2>
                  <p>Successfully completed</p>
                </div>

                <div className="stat-card pink">
                  <div className="stat-top">
                    <span>Learning Progress</span>
                    <span className="stat-icon">↗</span>
                  </div>
                  <h2>{progress}%</h2>
                  <p>Session completion rate</p>
                </div>
              </div>

              <div className="dashboard-grid">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Learning Progress</h2>
                      <p>Your study achievements so far.</p>
                    </div>
                    <span className="panel-icon">↗</span>
                  </div>

                  <div className="progress-circle">
                    <div>
                      <strong>{progress}%</strong>
                      <span>Completed</span>
                    </div>
                  </div>

                  <div className="progress-details">
                    <div>
                      <span><i className="legend-dot completed-dot" /> Completed</span>
                      <strong>{completed}</strong>
                    </div>
                    <div>
                      <span><i className="legend-dot pending-dot" /> Pending</span>
                      <strong>{pending}</strong>
                    </div>
                  </div>
                </section>

                <section className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Quick Actions</h2>
                      <p>Go directly to what you need.</p>
                    </div>
                  </div>

                  <button
                    className="quick-action"
                    onClick={() => changeSection('sessions')}
                  >
                    <span>＋</span>
                    <div>
                      <strong>Manage study sessions</strong>
                      <small>Add or update your study plan</small>
                    </div>
                    <b>→</b>
                  </button>

                  <button
                    className="quick-action"
                    onClick={() => changeSection('calendar')}
                  >
                    <span>▦</span>
                    <div>
                      <strong>View study calendar</strong>
                      <small>Check your upcoming schedule</small>
                    </div>
                    <b>→</b>
                  </button>

                  <button
                    className="quick-action"
                    onClick={() => changeSection('notifications')}
                  >
                    <span>♧</span>
                    <div>
                      <strong>View notifications</strong>
                      <small>See your latest study updates</small>
                    </div>
                    <b>→</b>
                  </button>
                </section>
              </div>
            </section>
          )}

          {/* MY STUDY SESSIONS PAGE */}

          {activeMenu === 'sessions' && (
            <section className="page-section">
              <div className="section-heading page-heading">
                <div>
                  <h2>My Study Sessions</h2>
                  <p>Create and manage your personal study schedule.</p>
                </div>
                <span className="session-total">{sessions.length} sessions</span>
              </div>

              <div className="panel session-form-panel">
                <div className="panel-heading">
                  <div>
                    <h2>{editingId ? 'Edit Study Session' : 'Plan a Study Session'}</h2>
                    <p>Enter the details of your learning activity.</p>
                  </div>
                  <span className="panel-icon">✎</span>
                </div>

                <form className="session-form" onSubmit={handleSubmit}>
                  <label>Subject</label>
                  <input
                    name="subject"
                    placeholder="e.g. Mathematics"
                    value={form.subject}
                    onChange={handleChange}
                    required
                  />

                  <label>Topic</label>
                  <input
                    name="topic"
                    placeholder="Enter the topic"
                    value={form.topic}
                    onChange={handleChange}
                    required
                  />

                  <div className="form-row">
                    <div>
                      <label>Study Date</label>
                      <input
                        type="date"
                        name="studyDate"
                        value={form.studyDate}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div>
                      <label>Duration (minutes)</label>
                      <input
                        type="number"
                        name="duration"
                        min="1"
                        placeholder="45"
                        value={form.duration}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <label>Reminder Time</label>
                  <input
                    type="time"
                    name="reminderTime"
                    value={form.reminderTime}
                    onChange={handleChange}
                  />

                  <div className="form-actions">
                    <button className="start-btn" type="submit" disabled={saving}>
                      {saving
                        ? 'Saving...'
                        : editingId
                          ? 'Save Changes'
                          : '+ Add Study Session'}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        className="cancel-btn"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="panel sessions-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Scheduled Sessions</h2>
                    <p>Your saved study activities.</p>
                  </div>
                </div>

                {loading ? (
                  <div className="empty-state">Loading your sessions...</div>
                ) : sessions.length === 0 ? (
                  <div className="empty-state">
                    <span>📖</span>
                    <h3>No study sessions yet</h3>
                    <p>Add your first study session using the form above.</p>
                  </div>
                ) : (
                  <div className="session-list">
                    {sessions.map(session => {
                      const id = session._id || session.id

                      return (
                        <article className="session-item" key={id}>
                          <div className="subject-symbol">📘</div>

                          <div className="session-info">
                            <h3>{session.subject}</h3>
                            <p>{session.topic}</p>
                            <div className="session-meta">
                              <span>▦ {formatDate(session.studyDate)}</span>
                              <span>◷ {session.duration} minutes</span>
                              {session.reminderTime && (
                                <span>♧ {session.reminderTime}</span>
                              )}
                            </div>
                          </div>

                          <div className="session-actions">
                            <span className={
                              session.status === 'Completed'
                                ? 'completed-badge'
                                : 'pending-badge'
                            }>
                              {session.status || 'Pending'}
                            </span>

                            {session.status !== 'Completed' && (
                              <button
                                className="complete-btn"
                                onClick={() => completeSession(id)}
                              >
                                Complete
                              </button>
                            )}

                            <button
                              className="edit-btn"
                              onClick={() => editSession(session)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={() => deleteSession(id)}
                            >
                              Delete
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* CALENDAR PAGE */}

          {activeMenu === 'calendar' && (
            <section className="page-section">
              <div className="section-heading page-heading">
                <div>
                  <h2>Study Calendar</h2>
                  <p>View the dates you have planned for studying.</p>
                </div>
              </div>

              <div className="panel calendar-panel">
                <div className="calendar-layout">
                  <div className="calendar-box">
                    <div className="calendar-header">
                      <button
                        onClick={() => setCalendarMonth(
                          new Date(year, month - 1, 1)
                        )}
                        aria-label="Previous month"
                      >
                        ←
                      </button>

                      <h3>
                        {calendarMonth.toLocaleDateString('en-IN', {
                          month: 'long',
                          year: 'numeric'
                        })}
                      </h3>

                      <button
                        onClick={() => setCalendarMonth(
                          new Date(year, month + 1, 1)
                        )}
                        aria-label="Next month"
                      >
                        →
                      </button>
                    </div>

                    <div className="calendar-grid">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div className="calendar-weekday" key={day}>{day}</div>
                      ))}

                      {calendarCells.map((day, index) => {
                        if (!day) {
                          return <div key={`blank-${index}`} />
                        }

                        const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

                        return (
                          <button
                            key={date}
                            className={[
                              selectedDate === date ? 'selected-day' : '',
                              dateHasSession(day) ? 'has-study' : '',
                              date === getDate() ? 'today-day' : ''
                            ].join(' ')}
                            onClick={() => setSelectedDate(date)}
                          >
                            {day}
                            {dateHasSession(day) && <i />}
                          </button>
                        )
                      })}
                    </div>

                    <div className="calendar-legend">
                      <span><i className="legend-dot today-dot" /> Today</span>
                      <span><i className="legend-dot study-dot" /> Study scheduled</span>
                    </div>
                  </div>

                  <div className="selected-date-panel">
                    <span className="tag">SELECTED DATE</span>
                    <h3>{formatDate(selectedDate)}</h3>

                    {selectedDateSessions.length === 0 ? (
                      <div className="empty-state">
                        <span>🗓️</span>
                        <p>No sessions planned for this date.</p>
                      </div>
                    ) : (
                      selectedDateSessions.map(session => (
                        <div
                          className="calendar-session"
                          key={session._id || session.id}
                        >
                          <strong>{session.subject}</strong>
                          <p>{session.topic}</p>
                          <span>
                            {session.duration} minutes · {session.reminderTime || 'No reminder'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS PAGE */}

          {activeMenu === 'notifications' && (
            <section className="page-section">
              <div className="section-heading page-heading">
                <div>
                  <h2>Notifications</h2>
                  <p>Your study updates and recent activity.</p>
                </div>
                <span className="session-total">{notifications.length} updates</span>
              </div>

              <div className="panel">
                {notifications.length === 0 ? (
                  <div className="empty-state">No notifications yet.</div>
                ) : (
                  <div className="notification-list">
                    {notifications.map(item => (
                      <div className="notification-item" key={item.id}>
                        <div className="notification-icon">{item.icon}</div>
                        <div className="notification-text">
                          <h4>{item.title}</h4>
                          <p>{item.description}</p>
                          <span>{item.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* MY PROFILE PAGE */}

          {activeMenu === 'profile' && (
            <section className="page-section">
              <div className="section-heading page-heading">
                <div>
                  <h2>My Profile</h2>
                  <p>View your personal account information.</p>
                </div>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Personal Information</h2>
                    <p>Your StudyFlow account details.</p>
                  </div>
                </div>

                <div className="profile-details">
                  <div className="profile-avatar">
                    {profileName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <strong>{profileName}</strong>
                    <p>{profileEmail || 'Email not available'}</p>
                  </div>
                </div>

                <div className="profile-detail-row">
                  <span>Full Name</span>
                  <strong>{profileName}</strong>
                </div>
                <div className="profile-detail-row">
                  <span>Email Address</span>
                  <strong>{profileEmail || 'Not available'}</strong>
                </div>
                <div className="profile-detail-row">
                  <span>Joined Date</span>
                  <strong>
                    {localStorage.getItem('loginDate') || 'Not available'}
                  </strong>
                </div>
              </div>
            </section>
          )}

          <footer className="dashboard-footer">
            © 2026 StudyFlow · Designed for better learning.
          </footer>
        </main>
      </div>
    </div>
  )
}

/* ================= APP ROUTES ================= */

function App() {
  const token = localStorage.getItem('token')

  return (
    <BrowserRouter>
      <Routes>
        {/* Opening localhost:5173 takes the user to Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
