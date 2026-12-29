# Online Examination System

A web app for running exams online, with separate areas for students and admins.

**Live site:** https://onlineexam-fawn.vercel.app

## Features

- Create, schedule and take exams
- Results and reports
- Announcements and reading materials
- Student and admin accounts

## Built with

React, Redux Toolkit, Express, MongoDB (Mongoose), JSON Web Tokens

## Getting started

You need Node.js and MongoDB. In the `backend/` folder, set these variables in `.env`:

| Variable | What it is for |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing login tokens. Use your own long random value. |
| `PORT` | API port (default 7000) |

Start the API:

```bash
git clone https://github.com/zeruhabesha/onlineexam.git
cd onlineexam/backend
npm install
node index.js
```

Then start the client in a second terminal:

```bash
cd onlineexam/client
npm install
npm start
```

The client expects the API at `http://localhost:7000`.

## Project structure

| Path | Contents |
| --- | --- |
| `backend/controllers/` | Request handling |
| `backend/models/` | Database models |
| `backend/routes/` | API routes |
| `client/src/` | React client |

## Related

- [OnlineExamWthMERNstack](https://github.com/zeruhabesha/OnlineExamWthMERNstack): an earlier version
