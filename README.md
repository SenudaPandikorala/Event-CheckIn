# Event Check-In System

A simple ticketing + QR check-in app: register attendees, generate a QR ticket for each,
and scan them at the door from any phone.

## What's in this folder
- `server.js` — the backend (Express API)
- `public/index.html` — the frontend (Register / Tickets / Scan)
- `package.json` — list of dependencies the server needs
- `.env.example` — shows what secret value you need to set (your database connection string)

## Deploying (no coding required)

### 1. Create a MongoDB Atlas database (free)
1. Go to https://www.mongodb.com/cloud/atlas/register and sign up.
2. Create a free **M0 cluster** (any provider/region is fine — pick one close to you).
3. Under **Database Access**, create a database user with a username and password (save these).
4. Under **Network Access**, click **Add IP Address** → **Allow access from anywhere** (0.0.0.0/0). This is fine for a small event system.
5. Click **Connect** on your cluster → **Drivers** → copy the connection string. It looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Replace `<username>` and `<password>` with the ones you created, and add a database name before the `?`, e.g.:
   `mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/eventcheckin?retryWrites=true&w=majority`
   Save this full string somewhere — you'll paste it into Render in step 3.

### 2. Upload this code to GitHub
1. Go to https://github.com/new and create a new repository (e.g. `event-checkin`). Keep it Private if you prefer.
2. On the new repo page, click **uploading an existing file**.
3. Drag in every file from this folder (keep the `public` folder structure intact).
4. Commit the files.

### 3. Deploy on Render (free)
1. Go to https://render.com and sign up (you can sign up with your GitHub account).
2. Click **New +** → **Web Service**.
3. Connect your GitHub repo (`event-checkin`).
4. Fill in:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - Key: `MONGODB_URI`
   - Value: the connection string you saved in step 1.
6. Click **Create Web Service**. Wait a couple minutes for it to build and deploy.
7. Render will give you a live URL like `https://event-checkin-xxxx.onrender.com` — that's your system.

### 4. Test it
1. Open the URL on your laptop → Register tab → add a test person → confirm a ticket + QR appears.
2. Open the same URL on your phone → Scan tab → allow camera access → scan the QR → confirm it shows the name and marks it used.
3. Scan the same QR again → confirm it now says "Already used".

## Notes
- Free Render services "sleep" after inactivity and take ~30–60 seconds to wake up on the first request. Open the app a few minutes before your event starts so it's already awake.
- The "Number of people" field lets one ticket cover a group — the scan screen will show how many people that ticket is valid for.
- Ticket IDs are what's encoded in the QR — not personal details — so a lost or photographed ticket alone doesn't leak anyone's NIC.
