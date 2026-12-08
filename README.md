# MediSlot — Set B
React/Vite + Express + MongoDB clinic appointment booking exam solution.

## 1. Setup in VS Code (Windows PowerShell)
Install Node.js LTS and MongoDB Community Server (or use MongoDB Atlas). Extract this project and open Set-B in VS Code.

Terminal 1:
```powershell
cd backend
npm install
Copy-Item .env.example .env
```
Open backend/.env and replace JWT_SECRET with a private random value (generate using node -e "console.log(require('crypto').randomBytes(32).toString('hex'))").
For local MongoDB leave MONGO_URI=mongodb://127.0.0.1:27017/medislot; ensure MongoDB service is running.
For Atlas create a database user, allow your current IP under Network Access, use Connect > Drivers, copy the URI, replace the password placeholder (URL-encode special characters), and add /medislot before the query string. Keep the URI private.
MongoDB automatically creates the database and exact User, Doctor, Appointment collections on first writes/index creation.
```powershell
npm run seed
npm start
```
Expected: MediSlot API ready. The seed creates three doctors (one unavailable) and a local demo doctor account: doctor@medislot.test / Doctor123! (local testing only; do not deploy with this account).

Terminal 2 (from Set-B):
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).
Register a patient, log in, select Dr. Mehta, choose tomorrow's date, 09:00, video. Fee is ₹400. Book, then go to My appointments. Try both filters and cancellation. Log out and log in as demo doctor to test Doctor Panel. Copy an appointment number before logging out; use a booked appointment to update status step by step.

## 2. API testing in Postman
Base URL http://localhost:5000/api/v1. Body > raw > JSON. For protected requests choose Authorization > Bearer Token and paste the token from login (not including quotes).

| Method | Path | Body / expected |
|---|---|---|
| POST | /auth/register | {"name":"Test Patient","email":"patient@example.test","password":"Patient123!","phone":"9876543211"} → 201 |
| POST | /auth/login | {"email":"patient@example.test","password":"Patient123!"} → 200 and token |
| GET | /doctors | 200, copy an available doctor's _id |
| POST | /appointments | {"doctorId":"PASTE_ID","date":"YYYY-MM-DD","timeSlot":"09:00","visitType":"video"} → 201; use tomorrow's date |
| POST | /appointments | Repeat same body before cancelling → 409 |
| GET | /appointments/my | 200, only patient's records |
| PATCH | /appointments/APPOINTMENT_NUMBER/cancel | patient token → 200; repeat → 400 |
| PATCH | /appointments/APPOINTMENT_NUMBER/status | doctor token, {"status":"checked-in"} → 200; then in-consultation then completed |
| PATCH | /doctors/DOCTOR_ID | doctor token → 200, availability toggled |

Appointment :id means appointmentNo in this implementation, because the card provides that identifier. Test invalid phone during registration for validation 400; repeat an email for 409. No JWT → 401; patient token on doctor endpoint → 403. Unknown route → 404. Server computes fee independently of client.

## 3. Performance evidence (fill with real measurements)
No measurements were invented. Run these on your machine.

### Bundle size
In frontend/src/main.jsx, temporarily replace the line const DoctorPanel=lazy(...) with:
```js
import DoctorPanel from './pages/DoctorPanel';
```
Run npm run build, record the main index JS size as reported by Vite (same units for both builds). Restore the original lazy import; run npm run build again. Screenshot output showing DoctorPanel chunk.

| Build | Main JS size (kB) |
|---|---|
| Eager import | Pending actual measurement |
| Lazy import | Pending actual measurement |

Run npm run preview. Open preview URL in browser. DevTools > Network > Disable cache > Slow 3G (or equivalent 3G profile). Log in as a patient and verify DoctorPanel chunk is absent. Log out; clear Network list, log in as doctor and capture the chunk appearing as /doctor opens.

### Cache timing
GET /doctors with Postman; first request after server start should show X-Cache: MISS. Repeat immediately for HIT. Toggle a doctor's availability with doctor token or wait over 60 seconds to force another MISS. Repeat for three pairs. Restore original availability at end.

| Trial | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | pending | pending |
| 2 | pending | pending |
| 3 | pending | pending |
| Average | pending | pending |

Average = (trial 1 + trial 2 + trial 3) / 3. Compare the actual averages; cache hits avoid a MongoDB query and are expected to reduce latency, although network variance can affect individual requests.

### Reminder evidence
Book a new appointment, capture backend terminal showing [REMINDER] start, POST response timing and [REMINDER] done about two seconds later. It sends 201 before emitting the event, and the async listener catches exceptions.

## 4. Richardson maturity model
Level 2: the API exposes resource-oriented URLs with appropriate HTTP verbs and status codes.
It does not include hypermedia links that guide clients through transitions, so it is not Level 3.

## 5. Scaling analysis
Three server instances would hold independent node-cache copies, so updates may leave stale entries; use shared Redis with shared invalidation.
EventEmitter is process-local and events may be lost on restart; use a durable queue such as BullMQ/Redis and separate workers.
A find-then-create check alone races under concurrent requests; the partial unique MongoDB index in this project enforces uniqueness atomically across instances, excluding cancelled records.
JWT verification uses a shared secret and external shared data stores, keeping API nodes stateless and interchangeable.

## 6. Report checklist
Create [RollNo]_SetB_Report.pdf using actual screenshots:
1. My appointments with cards, badges and both filters.
2. Postman 201 booking.
3. Postman duplicate 409 (or additional validation evidence).
4. Both build outputs and lazy DoctorPanel network request under 3G.
5. X-Cache MISS and HIT headers.
6. Backend logs proving non-blocking reminder.
7. Compass or Atlas Appointment collection showing saved document.
Include bundle and cache measurements in README and explain findings.

## 7. GitHub submission
Create an empty public repository named itue301-exam-[roll-number]-[batch] using your actual roll number and batch. Do not commit real .env, node_modules, dist or patient data.
From Set-B:
```powershell
git init
git add .
git commit -m "Implement MediSlot Set B"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
git rev-parse HEAD
```
Submit public URL, printed commit SHA and report PDF in faculty Google Form. Review all files first.

## 8. Viva quick revision
- React props pass data and callbacks to the AppointmentCard; state updates trigger rerender.
- AuthContext shares token/user/role across routes. ProtectedRoute prevents unauthorized navigation; server middleware enforces real security.
- useEffect fetches appointments on token changes. Filters work on existing array without extra GET.
- useState controls inputs; fee is derived from doctor and visitType rather than redundant state.
- React.lazy dynamically imports DoctorPanel, Suspense displays fallback while loading.
- Express exposes HTTP API; middleware runs sequentially. requestLogger listens for response finish.
- bcrypt stores salted password hashes; JWT is a signed token valid one hour, not an encrypted password.
- Mongoose validates data, populate resolves doctor details using references, indexes improve queries.
- Partial unique index rejects concurrent bookings for same slot while permitting rebooking after cancellation.
- Node-cache keeps doctor results in RAM for 60 seconds; PATCH invalidates the key.
- EventEmitter triggers asynchronous simulated SMS, with setTimeout avoiding blocking the HTTP response.
- This is an exam demo, not a deployable production medical service. Doctor identities are not linked to individual Doctor records in the supplied schema, so doctor-role users can update any doctor/appointment as requested by the paper.

## Verification
Backend JavaScript syntax checked with node --check. Dependency install/build and database integration were not executed here because packages are unavailable in the local cache; verify using steps above.
