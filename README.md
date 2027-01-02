# DesiSoulmate — Dating and Matchmaking Application

DesiSoulmate is a dating application project built around user onboarding, profile discovery, and helping people explore potential connections. The repository contains a React/Vite frontend and a Node.js/Express backend.

**Live application:** https://dating-app-project-two.vercel.app/

## Project Overview

The application combines a swipe-oriented discovery experience with account and profile workflows. The frontend handles navigation and user interaction, while the backend provides API endpoints, authentication, and database access.

## Features

- Account registration and login.
- User profiles and profile onboarding.
- Swipe-style discovery interface using `react-tinder-card`.
- Client-side navigation with React Router.
- API communication through Axios.
- JWT-based authentication.
- Password hashing with bcrypt.
- Cookie-based session handling.
- Responsive dashboard and discovery interface.
- Local profile-photo selection and upload support, with a 5 MB upload limit documented in the December 2026 development work.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Axios |
| UI | Tailwind CSS and project-specific components |
| Interaction | react-tinder-card |
| Backend | Node.js, Express |
| Database | MongoDB |
| Authentication | JWT, bcrypt |
| Configuration | dotenv |
| Other backend packages | CORS, UUID |

## Repository Structure

```text
Dating-App-Project/
├── frontend/       # React + Vite application
├── backend/        # Express API and server logic
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB connection
- Environment values required by the backend

### Clone the repository

```bash
git clone https://github.com/saikumarpeeka/Dating-App-Project.git
cd Dating-App-Project
```

### Start the frontend

```bash
cd frontend
npm install
npm run dev
```

### Start the backend

In a second terminal:

```bash
cd backend
npm install
npm run start
```

Configure MongoDB and authentication settings using the environment-variable names expected by the backend source. Do not commit secrets.

## Development Timeline

The project has continued to evolve beyond its initial MERN-style application structure. Notable recorded work includes:

- **December 30, 2026:** Improved the login and signup flow.
- **December 30, 2026:** Added local profile-photo upload during onboarding, with a documented 5 MB limit, and refined the upload preview.
- **December 30, 2026:** Updated the dashboard discovery layout and loading states.
- **December 30, 2026:** Improved the matches list, empty state, and connections sidebar.
- **December 30, 2026:** Added responsive styling and merged the dashboard refresh.

These notes summarize the recorded commits and merged pull requests; they are not a substitute for checking the current deployed build.

## Future Work

Potential enhancements include profile verification, richer matching signals, real-time chat, and additional accessibility and test coverage.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Commit with a clear message.
5. Open a pull request describing the update.

## License

See the repository's license file for the applicable terms.
