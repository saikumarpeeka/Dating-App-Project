import { useCallback, useEffect, useState } from 'react'
import TinderCard from 'react-tinder-card'
import ChatContainer from '../components/ChatContainer'
import { useCookies } from 'react-cookie'
import axios from 'axios'

const API_URL = 'https://dating-app-project-backend.onrender.com'

const Dashboard = () => {
    const [user, setUser] = useState(null)
    const [genderedUsers, setGenderedUsers] = useState([])
    const [lastDirection, setLastDirection] = useState(null)
    const [cookies] = useCookies(['UserId'])
    const userId = cookies.UserId

    const getUser = useCallback(async () => {
        if (!userId) return
        try {
            const { data } = await axios.get(`${API_URL}/user`, { params: { userId } })
            setUser(data)
        } catch (error) {
            console.error('Unable to load your profile:', error)
        }
    }, [userId])

    const getGenderedUsers = useCallback(async () => {
        if (!user?.gender_interest) return
        try {
            const { data } = await axios.get(`${API_URL}/gendered-users`, {
                params: { gender: user.gender_interest }
            })
            setGenderedUsers(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Unable to load suggested profiles:', error)
            setGenderedUsers([])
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
        if (direction === 'right') updateMatches(swipedUserId)
        setLastDirection(direction)
    }

    const matchedUserIds = (user?.matches ?? []).map(({ user_id }) => user_id)
    const filteredGenderedUsers = genderedUsers.filter(
        (genderedUser) => genderedUser.user_id !== userId && !matchedUserIds.includes(genderedUser.user_id)
    )

    if (!userId) {
        return <main className="home"><h2>Please log in to view your matches.</h2></main>
    }

    return (
        <div className="dashboard">
            {user && <ChatContainer user={user} />}
            <main className="swipe-container">
                <div className="card-container">
                    {filteredGenderedUsers.map((genderedUser) => (
                        <TinderCard
                            className="swipe"
                            key={genderedUser.user_id}
                            onSwipe={(direction) => swiped(direction, genderedUser.user_id)}
                        >
                            <article
                                className="card"
                                style={{ backgroundImage: `url("${genderedUser.url}")` }}
                                aria-label={`${genderedUser.first_name}'s profile`}
                            >
                                <h3>{genderedUser.first_name}</h3>
                            </article>
                        </TinderCard>
                    ))}
                    {filteredGenderedUsers.length === 0 && (
                        <p className="swipe-info">No new profiles right now. Please check back later.</p>
                    )}
                    {lastDirection && <p className="swipe-info">You swiped {lastDirection}.</p>}
                </div>
            </main>
        </div>
    )
}

export default Dashboard
