# Personal Diary Web App

A full-stack diary website. Anyone can read the entries, but only the admin can log in to add, edit, or delete them. I designed and built both the frontend and the backend.

In the code, a diary entry is called a "nikki" (日記, Japanese for diary).

## Features

- Browse entries as cards, with search, tag filter, sorting, and pagination
- Read an entry on its own page, with previous/next navigation
- Write entries in Markdown with a preview tab
- Add images by file picker, paste, or drag-and-drop
- Unused image files are deleted when an entry is edited or removed
- Admin login using a JWT stored in an httpOnly cookie

## Tech Stack

| Part | Tools |
| --- | --- |
| Frontend | HTML, CSS, JavaScript, marked, Lucide icons |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Auth & validation | JSON Web Token, bcrypt, Joi |
| File upload | Multer |

## Architecture

Entry requests go through these layers:

```
Route → Controller → Service → Model → PostgreSQL
```

- **Route:** matches the URL and runs the login and validation checks
- **Controller:** reads the request and sends the response
- **Service:** holds the business rules, such as image cleanup
- **Model:** runs parameterized SQL queries

```
backend/
  index.js          App entry point
  src/
    config/         Database connection
    routes/
    controllers/
    services/
    models/
    middleware/     Auth, validation, upload, error handling
    utils/          JWT helper and Joi schemas
frontend/
  pages/nikki/      Diary list and entry pages
  js/
  css/
  assets/
```

## Getting Started

Requirements: Node.js 20+ and PostgreSQL.

**1. Clone and install**

```bash
git clone https://github.com/ernst52/ernstcave.git
cd ernstcave/backend
npm install
```

**2. Create the tables** in a new PostgreSQL database

```sql
CREATE TABLE admin (
    admin_id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);

CREATE TABLE nikki (
    nikki_id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    create_date DATE NOT NULL,
    preview TEXT NOT NULL,
    tags TEXT[] NOT NULL,
    nikki_content TEXT NOT NULL
);
```

**3. Set up the environment**

Copy `backend/.env.example` to `backend/.env`, then fill in your database details and a long random `JWT_SECRET`. Keep `PORT=5000`, because the frontend calls that port.

**4. Create the image folder** `backend/uploads/images/nikki`

**5. Create an admin**

Run this in `backend/` to hash a password:

```bash
node -e "import('bcrypt').then(async b => console.log(await b.default.hash('your-password', 10)))"
```

Then save the result in the database:

```sql
INSERT INTO admin (username, password) VALUES ('your-username', 'the-hash');
```

**6. Start the app** from `backend/`

```bash
npm start
```

Open http://localhost:5000/pages/nikki/nikki.html

## API

| Method | Endpoint | Description | Login |
| --- | --- | --- | --- |
| GET | `/api/nikki` | Get all entries | No |
| GET | `/api/nikki/maxslug` | Get the latest entry number | No |
| GET | `/api/nikki/:slug` | Get one entry | No |
| POST | `/api/nikki` | Create an entry | Yes |
| PUT | `/api/nikki/:slug` | Update title, preview, and tags | Yes |
| PATCH | `/api/nikki/:slug` | Update the content | Yes |
| DELETE | `/api/nikki/:slug` | Delete an entry and its images | Yes |
| POST | `/api/upload/nikki` | Upload an image | Yes |
| DELETE | `/api/upload/nikki/:filename` | Delete an image | Yes |
| POST | `/api/admin` | Log in | No |
| GET | `/api/admin/verify` | Check login status | Yes |
| POST | `/api/admin/logout` | Log out | No |

## Future Plans

- Add more features beyond the diary