import { useCallback, useEffect, useMemo, useState } from 'react'
import TinderCard from 'react-tinder-card'
import ChatContainer from '../components/ChatContainer'
import { useCookies } from 'react-cookie'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'https://dating-app-project-backend.onrender.com'

const getAge = (day, month, year) => {
    if (!day || !month || !year) return null
    const birthDate = new Date(Number(year), Number(month) - 1, Number(day))
    if (Number.isNaN(birthDate.getTime())) return null
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const beforeBirthday = today.getMonth() < birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())
    if (beforeBirthday) age -= 1
    return age > 0 && age < 120 ? age : null
}

const Dashboard = () => {
    const [user, setUser] = useState(null)
    const [genderedUsers, setGenderedUsers] = useState([])
    const [lastDirection, setLastDirection] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [cookies] = useCookies(['UserId'])
    const userId = cookies.UserId

    const getUser = useCallback(async () => {
        if (!userId) {
            setIsLoading(false)
            return
        }
        try {
            const { data } = await axios.get(`${API_URL}/user`, { params: { userId }, timeout: 30000 })
            setUser(data)
            setLoadError('')
        } catch (error) {
            console.error('Unable to load your profile:', error)
            setLoadError('We could not load your profile. Please refresh and try again.')
        } finally {
            setIsLoading(false)
        }
    }, [userId])

    const getGenderedUsers = useCallback(async () => {
        if (!user?.gender_interest) return
        try {
            const { data } = await axios.get(`${API_URL}/gendered-users`, {
                params: { gender: user.gender_interest }, timeout: 30000
            })
            setGenderedUsers(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Unable to load suggested profiles:', error)
            setLoadError('We could not load profiles right now. Please try again.')
        }
    }, [user?.gender_interest])

    useEffect(() => { getUser() }, [getUser])
    useEffect(() => { getGenderedUsers() }, [getGenderedUsers])

    const updateMatches = async (matchedUserId) => {
        try {
            await axios.put(`${API_URL}/addmatch`, { userId, matchedUserId })
            await getUser()
        } catch (error) {
            console.error('Unable to save match:', error)
        }
    }

    const swiped = (direction, swipedUserId) => {
        setLastDirection(direction)
        if (direction === 'right') updateMatches(swipedUserId)
    }

    const matchedUserIds = useMemo(() => (user?.matches ?? []).map(({ user_id }) => user_id), [user?.matches])
    const filteredGenderedUsers = useMemo(() => genderedUsers.filter(
        (candidate) => candidate.user_id !== userId && !matchedUserIds.includes(candidate.user_id)
    ), [genderedUsers, userId, matchedUserIds])

    if (!userId) {
        return (
            <main className="dashboard-gate">
                <div className="dashboard-gate-card">
                    <span className="dashboard-eyebrow">DESISOULMATE</span>
                    <h1>Your next connection starts here.</h1>
                    <p>Please log in to discover people and see your matches.</p>
                </div>
            </main>
        )
    }

    if (isLoading) {
        return (
            <main className="dashboard-loading" aria-live="polite">
                <span className="dashboard-spinner" />
                <p>Getting your space ready…</p>
            </main>
        )
    }

    return (
        <div className="dashboard dashboard-refresh">
            {user && <ChatContainer user={user} />}
            <main className="swipe-container">
                <header className="discover-header">
                    <div>
                        <span className="dashboard-eyebrow">A LITTLE SPARK, A NEW STORY</span>
                        <h1>Discover</h1>
                        <p>Thoughtful connections begin with a hello.</p>
                    </div>
                    <div className="discover-count" aria-label={`${filteredGenderedUsers.length} profiles available`}>
                        <strong>{filteredGenderedUsers.length}</strong>
                        <span>profiles</span>
                    </div>
                </header>

                {loadError && <p className="dashboard-alert" role="alert">{loadError}</p>}

                <section className="discovery-stage" aria-label="Discover profiles">
                    <div className="card-container">
                        {filteredGenderedUsers.map((candidate) => {
                            const age = getAge(candidate.dob_day, candidate.dob_month, candidate.dob_year)
                            return (
                                <TinderCard
                                    className="swipe"
                                    key={candidate.user_id}
                                    onSwipe={(direction) => swiped(direction, candidate.user_id)}
                                    preventSwipe={['up', 'down']}
                                >
                                    <article
                                        className="card discovery-card"
                                        style={{ backgroundImage: `linear-gradient(180deg, rgba(20,13,17,.02) 30%, rgba(20,13,17,.82) 100%), url("${candidate.url}")` }}
                                        aria-label={`${candidate.first_name}'s profile`}
                                    >
                                        <div className="card-topline"><span>✦</span> Someone worth knowing</div>
                                        <div className="card-profile-copy">
                                            <h2>{candidate.first_name}{age ? <span>, {age}</span> : null}</h2>
                                            {candidate.about && <p>{candidate.about}</p>}
                                        </div>
                                    </article>
                                </TinderCard>
                            )
                        })}
                        {!loadError && filteredGenderedUsers.length === 0 && (
                            <div className="discovery-empty">
                                <span className="empty-sparkle">✧</span>
                                <h2>That’s everyone for now.</h2>
                                <p>New profiles may appear here soon. Come back a little later.</p>
                            </div>
                        )}
                    </div>
                    {filteredGenderedUsers.length > 0 && (
                        <div className="swipe-hint">
                            <span>← Pass</span>
                            <span>Swipe to explore</span>
                            <span>Like →</span>
                        </div>
                    )}
                    {lastDirection && <p className="last-swipe" aria-live="polite">Last action: {lastDirection === 'right' ? 'Liked' : 'Passed'}</p>}
                </section>
            </main>
        </div>
    )
}

export default Dashboard
