# बाल उत्कर्ष (Bal Sanskar) — Future Product & Technical Roadmap

> Saved for future development on **दिव्य प्रभा वाणी (DivyaPrabhaVani)** (`d:\APPS_25.6.26\Webapp_PWA_SPIRITUAL`).

---

## 1. Naming & Subtle Family Tribute Options
- **Primary Recommended Section Name:** **बाल उत्कर्ष** (*बाल संस्कार एवं श्लोक पाठशाला*) — uses **Utkarsh** naturally as a pure Sanskrit/Hindi word meaning *holistic growth & elevation of character*.
- **Alternative Name Options:** `आदित्य बाल संस्कार` (Aditya), `अपूर्व संस्कार वाटिका` (Apoorv), `अद्विक बाल संस्कार` (Advik), `आरुष बाल संस्कार` (Aroosh).
- **Subtle Intro Line (if desired):** Can gently weave poetic Sanskrit words (*उत्कर्ष, आदित्य, अपूर्व, अद्विक, आरुष*) without looking like personal names.

---

## 2. Phase 2B — Free Public "बाल उत्कर्ष" Section (No Login Required)
Before launching live classes, build trust with a rich free kids' section:
- **दैनिक बाल श्लोक (10–15 easy shlokas):** *कराग्रे वसते लक्ष्मी*, *शुभं करोति कल्याणम्*, *वक्रतुण्ड महाकाय*, *त्वमेव माता च पिता त्वमेव*, *गुरुर्ब्रह्मा* — with simple meaning & slow pronunciation.
- **नैतिक व प्रेरक बाल कथाएँ:** Short stories of Prahlad, Dhruva, Shravan Kumar, Bal Hanuman, Sant Dnyaneshwar, Chhatrapati Shivaji Maharaj (childhood), Swami Vivekananda.
- **बाल दिनचर्या एवं संस्कार आदतें:** Respecting parents/elders (*मातृदेवो भव, पितृदेवो भव*), gratitude before meals, 3-minute calm breathing for concentration before study.
- **रोचक प्रश्नोत्तरी (Kids Quiz):** Simple interactive 5-question offline quiz on Indian heritage & shlokas.

---

## 3. Phase 3 — Online Summer Bal Sanskar Courses (Multi-Teacher Live Classroom)

### A. Course Format
- **Short-duration Summer Batches:** 7-day, 15-day, or 21-day camps during April–June (plus weekend batches year-round).
- **Age Groups:**
  - *समूह १ (६–९ वर्ष):* सरल श्लोक, सुभाषित, नैतिक कथाएँ, प्रातः-सायं प्रार्थना।
  - *समूह २ (१०–१५ वर्ष):* गीता के चुनिंदा श्लोक, एकाग्रता ध्यान, भारतीय तीर्थ एवं संत परंपरा, जीवन मूल्य।
- **Nominal Fees:** e.g. ₹199–₹499 per batch (plus optional free/scholarship seats) to sustain teacher honorarium and live video server costs.

### B. Multi-Teacher Remote Teaching Flow
- Verified teachers from any city join via a dedicated **Teacher Role** (`role: "teacher"` in Firebase Auth Custom Claims).
- Teachers can:
  - View their assigned batch roster & schedule
  - Start/end scheduled live classes with 1 click
  - Mark attendance & upload printable PDF shloka/activity sheets
  - Mute/unmute students and moderate classroom Q&A

### C. Inbuilt Online Video & Audio (Inside the PWA — No Zoom Needed)
- **Recommended WebRTC SDKs:**
  - **100ms** (Indian platform, excellent low-bandwidth mobile performance, built-in classroom roles `teacher` / `student`, pay-as-you-go free tier) OR **LiveKit Cloud** (open-source portable standard).
- **Child-Safety Rules (Mandatory):**
  - Parent/guardian consent & mobile/email verification during enrollment.
  - Only enrolled students for that specific `batchId` can join the room (short-lived JWT token minted by Firebase Cloud Function after verifying enrollment).
  - Teacher has full mic/camera moderation; no private student-to-student DMs.

### D. Payments & Enrollment (India)
- **Razorpay Checkout** (UPI, GPay, PhonePe, Cards, NetBanking).
- Server-side **Cloud Function Webhook** verifies Razorpay payment signature → creates `enrollments/{enrollmentId}` with `status: "active"` → sends confirmation email from `divyaprabhavani@gmail.com`.

### E. Portable Firestore Collections (Phase 3 Schema Preview)
1. `bal_sanskar_lessons/{lessonId}` — Free shlokas, stories, and kids quizzes.
2. `teachers/{teacherId}` — Verified teacher profile, bio, languages, subjects.
3. `courses/{courseId}` — Batch title, age group, start/end dates, daily time, fee INR, maxSeats, teacherId, syllabus.
4. `enrollments/{enrollmentId}` — Parent name/email/phone, child first name & age, courseId, paymentId, status.
5. `live_sessions/{sessionId}` — courseId, sessionNumber, scheduledAt, roomId, attendanceCount, worksheetPath.

---

## 4. KBC-Style Interactive Quiz & Partner-Sanstha Certificates (बाल उत्कर्ष प्रश्नोत्तरी)

### A. KBC-Style Quiz Experience
- **Format:** 4-option multiple choice (A / B / C / D) with gentle audio cues, optional calm timer, and a 1-line educational explanation after every answer so children learn even from wrong answers.
- **Friendly Lifelines:**
  - `50-50` (removes 2 incorrect options)
  - `संकेत (Hint)` (shows a gentle clue from the shloka/story)
- **Progressive Topics / Multi-Day Challenge:**
  - *स्तर १:* रामायण, श्री हनुमान एवं बाल श्लोक
  - *स्तर २:* श्री गणेश, महादेव एवं भारत के पावन तीर्थ (ज्योतिर्लिंग, अष्टविनायक)
  - *स्तर ३:* भारतीय संत परंपरा एवं नैतिक मूल्य
  - *७-दिवसीय बाल उत्कर्ष चुनौती:* Daily 5–10 questions; completing the challenge with passing marks (e.g., ≥ 70%) unlocks a downloadable certificate.

### B. Automated Digital Certificate + Sanstha Tie-Up
- **Auto-generated Pothi-themed Certificate (PNG/PDF):** Includes child's name, completed level/challenge, date, unique Verification Certificate ID, **DivyaPrabhaVani** emblem, and **Partner Sanstha (संस्था)** logo & authorized signatory.
- **Sanstha Tie-Up Guidelines:**
  - Partner with registered cultural/spiritual trusts, Bal Sanskar Kendras, Gita Pathshalas, or school cultural committees with written consent/MoU before displaying their logo.
  - Label clearly as **"प्रशस्ति-पत्र / सहभागिता प्रमाण-पत्र (Certificate of Appreciation)"** (cultural encouragement, not an academic/government degree).
  - **Child Privacy:** Collect only child's name (with parent consent) for certificate generation; avoid storing unnecessary personal data.
