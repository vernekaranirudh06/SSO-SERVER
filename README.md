# SSO Server

A Single Sign-On (SSO) authentication server built from scratch with Node.js and Express. It implements OpenID Connect (OIDC) with RS256-signed JWTs, role-based access control and multi-tenant session management.

The admin console for this server lives in the companion repo: [SSO-UI](https://github.com/vernekaranirudh06/SSO-UI).

## Features

- OIDC-based authentication with RS256 JWT signing (using `jose`)
- Access and refresh token flow
- Role-based access control (RBAC)
- Multi-tenant session management
- Rate limiting on auth routes
- Security headers with Helmet
- Request validation with Joi
- Modular, NestJS-inspired folder structure

## Tech Stack

- Node.js, Express
- MongoDB (Atlas) with Mongoose
- jose (JWT signing and verification)
- Joi, Helmet, express-rate-limit

## Project Structure

```
SSO-SERVER/
├── src/          # application code (modules, routes, middleware)
├── app.js        # entry point
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- A MongoDB database (local or MongoDB Atlas)

### Setup

```bash
git clone https://github.com/vernekaranirudh06/SSO-SERVER.git
cd SSO-SERVER
npm install
```

Create a `.env` file in the project root:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
# add the other secrets / key settings your app reads
```

Run the server:

```bash
npm start
```

## Deployment

Deployed on Render. Set the same environment variables in the Render dashboard.

## Author

Anirudh D Vernekar
[LinkedIn](https://linkedin.com/in/anirudh-d-vernekar) | [GitHub](https://github.com/vernekaranirudh06)
