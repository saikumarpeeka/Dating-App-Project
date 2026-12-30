import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useCookies } from 'react-cookie'

const API_URL = import.meta.env.VITE_API_URL || 'https://dating-app-project-backend.onrender.com'

const AuthModal = ({ setShowModal, isSignUp }) => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [, setCookie] = useCookies(['AuthToken', 'UserId'])
    const navigate = useNavigate()

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (isSubmitting) return

        const normalizedEmail = email.trim().toLowerCase()
        if (isSignUp && password !== confirmPassword) {
            setError('Passwords do not match.')
            return
        }
        if (isSignUp && password.length < 8) {
            setError('Password must be at least 8 characters.')
            return
        }

        setError('')
        setIsSubmitting(true)
        try {
            const response = await axios.post(
                API_URL + (isSignUp ? '/signup' : '/login'),
                { email: normalizedEmail, password },
                { timeout: 60000, headers: { 'Content-Type': 'application/json' } }
            )

            const { token, userId } = response.data
            if (!token || !userId) throw new Error('The server returned an incomplete login response.')

            const cookieOptions = { path: '/', maxAge: 60 * 60 * 24, sameSite: 'lax', secure: window.location.protocol === 'https:' }
            setCookie('AuthToken', token, cookieOptions)
            setCookie('UserId', userId, cookieOptions)

            setShowModal(false)
            navigate(isSignUp ? '/onboarding' : '/dashboard')
        } catch (requestError) {
            const status = requestError.response?.status
            if (status === 409) setError('An account with this email already exists. Please log in.')
            else if (status === 400 || status === 401) setError('Incorrect email or password.')
            else if (requestError.code === 'ECONNABORTED') setError('The server is taking too long to respond. Please try again.')
            else if (!requestError.response) setError('Unable to reach the server. It may be starting up; please try again shortly.')
            else setError(requestError.response.data?.message || 'Authentication failed. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="auth-modal">
            <button type="button" className="close-icon" onClick={() => setShowModal(false)} aria-label="Close">ⓧ</button>
            <h2>{isSignUp ? 'CREATE ACCOUNT' : 'LOG IN'}</h2>
            <p>
                By clicking {isSignUp ? 'Sign Up' : 'Log In'}, you agree to our terms. Learn how we process your data
                in our Privacy Policy and Cookie Policy.
            </p>

            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
                <input
                    type="password"
                    id="password"
                    name="password"
                    placeholder="Password"
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    minLength={isSignUp ? 8 : undefined}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
                {isSignUp && (
                    <input
                        type="password"
                        id="password-check"
                        name="password-check"
                        placeholder="Confirm Password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                )}
                <button className="secondary-button" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (isSignUp ? 'Creating account…' : 'Logging in…') : (isSignUp ? 'Sign Up' : 'Log In')}
                </button>
                {error && <p className="error-message" role="alert">{error}</p>}
            </form>

            <hr />
            <h2>GET THE APP</h2>
        </div>
    )
}

export default AuthModal
