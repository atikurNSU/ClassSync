# ClassSync

> Plan a university timetable without double-booking an instructor or a room

ClassSync keeps courses, sections, instructors, rooms and timeslots in one place, and checks every class for conflicts before saving it. Student clubs can book rooms in the evening slots.

![The schedule page, with sample classes](docs/schedule.webp)

## Highlights

- Rejects a class if the instructor or the room is already taken in that timeslot
- Keeps lab courses in lab rooms and theory courses in theory rooms
- Shows the timetable by instructor, room or timeslot
- Scans the whole timetable for conflicts on one page
- Offers clubs only the slots after 5:50 PM

## Run it

You need [Node.js](https://nodejs.org) 18 or newer and [MongoDB](https://www.mongodb.com/try/download/community) running on your computer.

```sh
git clone https://github.com/atikurNSU/ClassSync.git
cd ClassSync
```

Start the backend:

```sh
cd backend
npm install
npm run seed
npm run dev
```

Start the frontend in a second terminal, from the `ClassSync` folder:

```sh
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000.

`npm run seed` adds the timeslots and a few sample instructors, clubs and courses. It **deletes** the existing timeslots, instructors and courses first, so run it only on a new database. Rooms and sections are not included, so add those in the app before you schedule a class.

## Settings

All of these are optional. Put the first two in `backend/.env` and the last one in `frontend/.env`.

| Name | Default |
| --- | --- |
| `MONGODB_URI` | `mongodb://localhost:27017/class-schedule` |
| `PORT` | `5000` |
| `VITE_API_URL` | `http://localhost:5000/api` |

## Timeslots

A timeslot code is a day pattern and a number, such as `MW3`.

| Pattern | Days |
| --- | --- |
| `ST` | Sunday and Tuesday |
| `MW` | Monday and Wednesday |
| `RA` | Thursday and Saturday |

Slots 1 to 6 run from 08:00 to 17:50. Slot 7, from 18:00 to 19:30, is for clubs.

## API

Each resource has the usual `GET`, `POST`, `PUT` and `DELETE` routes: `/api/courses`, `/api/sections`, `/api/instructors`, `/api/rooms`, `/api/timeslots` and `/api/schedule`.

If a class has a conflict, `POST /api/schedule` answers with status 400 and a list of the reasons.

## Limits

There is no sign-in yet, so anyone who can open the app can change the timetable. The evening-only rule for clubs is applied on the booking page, not by the API.

## Built with

React, Vite, Tailwind CSS and TanStack Query on the frontend. Node.js, Express and MongoDB with Mongoose on the backend.
