import axios from 'axios'
import { useEffect, useState } from 'react'
import { useCookies } from 'react-cookie'

const API_URL = import.meta.env.VITE_API_URL || 'https://dating-app-project-backend.onrender.com'

const MatchesDisplay = ({ matches = [], setClickedUser }) => {
    const [matchedProfiles, setMatchedProfiles] = useState([])
    const [cookies] = useCookies(['UserId'])
    const matchedUserIds = matches.map(({ user_id }) => user_id).filter(Boolean)
    const userId = cookies.UserId

    useEffect(() => {
        let active = true
        const getMatches = async () => {
            if (!matchedUserIds.length) {
                setMatchedProfiles([])
                return
            }
            try {
                const { data } = await axios.get(`${API_URL}/users`, {
                    params: { userIds: JSON.stringify(matchedUserIds) }, timeout: 30000
                })
                if (active) setMatchedProfiles(Array.isArray(data) ? data : [])
            } catch (error) {
                console.error('Unable to load matches:', error)
                if (active) setMatchedProfiles([])
            }
        }
        getMatches()
        return () => { active = false }
    }, [matches])

    const mutualMatches = matchedProfiles.filter((profile) =>
        Array.isArray(profile.matches) && profile.matches.some((match) => match.user_id === userId)
    )

    return (
        <div className="matches-display">
            {mutualMatches.length > 0 ? mutualMatches.map((match) => (
                <button key={match.user_id} type="button" className="match-card"
                    onClick={() => setClickedUser(match)} aria-label={`Open chat with ${match.first_name}`}>
                    <div className="img-container">
                        <img src={match.url} alt="" />
                    </div>
                    <span className="match-card-copy">
                        <strong>{match.first_name}</strong>
                        <small>Say hello</small>
                    </span>
                    <span className="match-arrow" aria-hidden="true">↗</span>
                </button>
            )) : (
                <div className="matches-empty">
                    <span>♡</span>
                    <h3>Your connections will appear here</h3>
                    <p>When someone likes you back, you can start a conversation.</p>
                </div>
            )}
        </div>
    )
}

export default MatchesDisplay
