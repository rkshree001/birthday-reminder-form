# Birthday Reminder & Smart Calendar — Deployment Guide

## What You Received

| File | Purpose |
|---|---|
| `index.html` | Complete front-end (HTML + CSS + JS in one file) — deploy directly to GitHub Pages |
| `Code.gs` | Google Apps Script back-end — paste into the Script Editor |
| This file | Step-by-step wiring instructions |

---

## Step 1 — Create the Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a **new, blank spreadsheet**.
2. Copy the **Spreadsheet ID** from the URL bar:  
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`  
   Keep this handy — you'll paste it into `Code.gs`.
3. Optionally rename the default sheet tab to `BirthdayData` (the script will create it automatically if it doesn't exist, but renaming it now avoids an extra tab).

---

## Step 2 — Deploy the Google Apps Script

1. Inside your Google Sheet, open the Script Editor:  
   **Extensions → Apps Script**
2. Delete any default `myFunction()` code in the editor.
3. Paste the entire contents of `Code.gs`.
4. Replace the placeholder value on this line:  
   ```
   const SPREADSHEET_ID = 'YOUR_GOOGLE_SHEETS_SPREADSHEET_ID';
   ```
   with the actual ID you copied in Step 1.
5. Click the **Save** icon (floppy disk) or press `Ctrl + S`.
6. Click **Deploy** (top-right) → **New Deployment**.
7. In the dialog, select the gear icon ⚙ next to *Select type* → choose **Web app**.
8. Fill in the settings:
   - *Description*: `Birthday Reminder Backend`
   - *Execute as*: **Me** (your Google account)
   - *Who has access*: **Anyone** ← this is critical; the form has no login
9. Click **Deploy**. Google may ask you to **grant permissions** — click through all prompts.
10. **Copy the `/exec` URL** that appears. It looks like:  
    `https://script.google.com/macros/s/AKfycTx.../exec`

---

## Step 3 — Wire the URL into the Front-End

1. Open `index.html` in any text editor.
2. Find this line near the top of the `<script>` block:  
   ```javascript
   const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_UNIQUE_DEPLOYMENT_ID/exec';
   ```
3. Replace the placeholder with the `/exec` URL you copied in Step 2.
4. Save the file.

---

## Step 4 — Host on GitHub Pages

1. Create a **new GitHub repository** (public). Name it anything, e.g. `birthday-reminder`.
2. Upload `index.html` to the **root** of the repository (no folder nesting required).  
   You may also commit this `DEPLOYMENT.md` and `Code.gs` for reference.
3. Go to **Settings → Pages** in the repository.
4. Under *Source*, select the branch (`main` or `master`) and folder (`/ (root)`).
5. Click **Save**. GitHub will publish the site at:  
   `https://<your-github-username>.github.io/birthday-reminder/`
6. Open that URL in a browser and test the form end-to-end.

---

## Step 5 — Verify End-to-End

1. Open the live site on your phone (Android or iOS) and fill in the form.
2. Submit it.
3. Switch to your Google Sheet — refresh if needed.
4. You should see:
   - **Row 1**: Headers (auto-created on first submission).
   - **Row 2**: A `VCI_MEMBER` row with all the shared details.
   - **Row 3+**: One `FAMILY_MEMBER` row for each family member you added, each carrying the same VCI Member Name as a foreign key.

---

## Google Sheets Column Layout

| # | Column | Notes |
|---|---|---|
| A | Timestamp | ISO 8601 from the browser |
| B | Row Type | `VCI_MEMBER` or `FAMILY_MEMBER` |
| C | VCI Member Name | Shared key linking all rows |
| D | VCI Mobile | |
| E | VCI Email | |
| F | VCI Date of Birth | |
| G | VCI Gender | |
| H | Marital Status | |
| I | Spouse Name | **Required** when Married |
| J | Spouse Date of Birth | **Required** when Married |
| K | Spouse Gender | Male / Female / Prefer not to say |
| L | Spouse Mobile | Optional |
| M | Anniversary Date | **Required** when Married |
| N | Business Name | |
| O | Employee Count | |
| P | Family Member Name | Populated only on `FAMILY_MEMBER` rows |
| Q | Family Member DOB | |
| R | Family Member Gender | Male / Female / Prefer not to say |
| S | Family Member Mobile | |

---

## Optional — Wrap as a Native App Later

The single `index.html` file is intentionally self-contained with **no external dependencies at runtime** (Google Fonts is the only network call, and it degrades gracefully). This makes it trivial to wrap:

- **Android**: Use [Apache Cordova](https://cordova.apache.org/) or [Capacitor](https://capacitorjs.com/) — drop `index.html` into the `www/` folder.
- **iOS**: Same tools work. Capacitor is the recommended path for a single-file app.
- **PWA shortcut**: Users can already "Add to Home Screen" from Safari or Chrome without any wrapping, giving an app-like experience with zero extra work.

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---|---|---|
| Submission fails with CORS error | Apps Script not deployed as "Anyone" | Re-deploy with *Who has access: Anyone* |
| Empty success toast but no data in Sheets | Wrong Spreadsheet ID in `Code.gs` | Double-check and re-deploy the script |
| Form fields not validating | JavaScript blocked | Ensure the page is served over HTTPS (GitHub Pages does this automatically) |
| Date picker looks unstyled on iOS | Safari renders date inputs natively | This is expected — functionality is unaffected |
| Google Fonts don't load | No network / ad-blocker | The page degrades to system fonts gracefully |
