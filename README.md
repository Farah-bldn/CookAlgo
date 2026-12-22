# CookAlgo

Full-stack recipe application with intelligent filtering — React, Node.js and MongoDB.

**Authors:** Farah Belaidouni & Mehdi Rabehi

## Features

- Advanced recipe search and intelligent filtering
- Public and private user profiles
- Likes and dynamic comments
- Admin interface

## Tech stack

- **Frontend:** React (JavaScript)
- **Backend:** Node.js
- **Database:** MongoDB

## Prerequisites

- Node.js and MongoDB must be installed.

## Installation

1. In the `backend` folder:

   ```bash
   npm install
   ```

2. In the `client` folder:

   ```bash
   npm install
   ```

## Configuration

Create `backend/.env` from the provided example (this file is **not** versioned, never commit it):

```bash
cp backend/.env.example backend/.env
```

| Variable    | Description                                                                                   |
|-------------|-----------------------------------------------------------------------------------------------|
| `PORT`      | Port of the API (default `5000`)                                                              |
| `MONGO_URI` | MongoDB connection string (local `mongodb://localhost:27017/cookalgo` or a MongoDB Atlas URI) |

## Running the project

1. Start the backend (in the `backend` folder):

   ```bash
   node server.js
   ```

2. Start the frontend (in the `client` folder):

   ```bash
   npm start
   ```
