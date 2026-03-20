import { useMemo, useState } from 'react'

const initialRegisterForm = {
  fullName: '',
  email: '',
  password: '',
}

const initialLoginForm = {
  email: '',
  password: '',
}

function LoginPage({ onAuthSuccess }) {
  const [isLoginMode, setIsLoginMode] = useState(true)
  const [loginForm, setLoginForm] = useState(initialLoginForm)
  const [registerForm, setRegisterForm] = useState(initialRegisterForm)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const activeForm = useMemo(
    () => (isLoginMode ? loginForm : registerForm),
    [isLoginMode, loginForm, registerForm]
  )

  const setField = (field, value) => {
    setError('')
    if (isLoginMode) {
      setLoginForm((prev) => ({ ...prev, [field]: value }))
      return
    }
    setRegisterForm((prev) => ({ ...prev, [field]: value }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register'
      const body = isLoginMode
        ? { email: loginForm.email, password: loginForm.password }
        : {
            fullName: registerForm.fullName,
            email: registerForm.email,
            password: registerForm.password,
          }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.message || 'Authentication failed. Please try again.')
      }

      onAuthSuccess(data)
      setLoginForm(initialLoginForm)
      setRegisterForm(initialRegisterForm)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-bg-orb login-bg-orb-left" />
      <div className="login-bg-orb login-bg-orb-mid" />
      <div className="login-bg-orb login-bg-orb-right" />

      <section className="login-card" aria-live="polite">
        <div className="login-brand">Deadline Driven</div>
        <h1>{isLoginMode ? 'Welcome Back' : 'Create Account'}</h1>
        <p>
          {isLoginMode
            ? 'Sign in to continue planning your study schedule.'
            : 'Register to save your deadlines and workload securely.'}
        </p>

        <div className="login-mode-toggle">
          <button
            type="button"
            onClick={() => {
              setError('')
              setIsLoginMode(true)
            }}
            className={isLoginMode ? 'active' : ''}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setError('')
              setIsLoginMode(false)
            }}
            className={!isLoginMode ? 'active' : ''}
          >
            Register
          </button>
        </div>

        <form onSubmit={submit} className={`login-form ${isLoginMode ? 'login-mode-signin' : 'login-mode-register'}`}>
          {!isLoginMode && (
            <div className="auth-field auth-field-1">
              <label htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Your name"
                required
                value={registerForm.fullName}
                onChange={(e) => setField('fullName', e.target.value)}
              />
            </div>
          )}

          <div className={`auth-field ${isLoginMode ? 'auth-field-1' : 'auth-field-2'}`}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              required
              value={activeForm.email}
              onChange={(e) => setField('email', e.target.value)}
            />
          </div>

          <div className={`auth-field ${isLoginMode ? 'auth-field-2' : 'auth-field-3'}`}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="At least 6 characters"
              minLength={6}
              required
              value={activeForm.password}
              onChange={(e) => setField('password', e.target.value)}
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="auth-loading-wrap">
                <span className="auth-loading-dot" />
                Please wait...
              </span>
            ) : isLoginMode ? 'Sign in' : 'Create account'}
          </button>

          <div className="auth-helper-text">
            {isLoginMode
              ? 'New here? Switch to Register and create your account in seconds.'
              : 'Already have an account? Switch to Login and continue your plan.'}
          </div>
        </form>
      </section>
    </div>
  )
}

export default LoginPage
