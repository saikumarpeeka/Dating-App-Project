import ChatHeader from './ChatHeader'
import MatchesDisplay from './MatchesDisplay'
import ChatDisplay from './ChatDisplay'
import { useState } from 'react'

const ChatContainer = ({ user }) => {
    const [clickedUser, setClickedUser] = useState(null)
    const matches = Array.isArray(user?.matches) ? user.matches : []

    return (
        <aside className="chat-container dashboard-sidebar">
            <ChatHeader user={user} />
            <div className="sidebar-content">
                <div className="sidebar-heading">
                    <div>
                        <span className="dashboard-eyebrow">YOUR PEOPLE</span>
                        <h2>Connections</h2>
                    </div>
                    <span className="connection-count">{matches.length}</span>
                </div>
                <div className="chat-tabs" role="tablist" aria-label="Connections">
                    <button className={`option ${!clickedUser ? 'is-active' : ''}`} role="tab"
                        aria-selected={!clickedUser} onClick={() => setClickedUser(null)}>Matches</button>
                    <button className={`option ${clickedUser ? 'is-active' : ''}`} role="tab"
                        aria-selected={Boolean(clickedUser)} disabled={!clickedUser}
                        onClick={() => clickedUser && setClickedUser(clickedUser)}>Chat</button>
                </div>
                <div className="sidebar-panel">
                    {!clickedUser && <MatchesDisplay matches={matches} setClickedUser={setClickedUser} />}
                    {clickedUser && <ChatDisplay user={user} clickedUser={clickedUser} />}
                </div>
            </div>
        </aside>
    )
}

export default ChatContainer
