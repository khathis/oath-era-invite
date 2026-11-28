# Oath: New Foundations — Era Invitation Setup Guide

This folder contains everything you need to host your **Oath: New Foundations** invitation on **GitHub Pages** with live RSVPs and an auto-updating **Current Era Roster** backed by **Google Sheets** (with zero manual approval required).

## Files in This Folder
- `index.html` — Your complete single-file invitation web app (embedded CSS, JavaScript, and WebGL button shaders).
- `kyle-ferrin-art/` — Kyle Ferrin card art, site tapestries, and *Oath* tabletop photos.
- `google-apps-script.gs` — The Google Apps Script backend to paste into your Google Sheet.

---

## Step 1: Create the Google Sheet & Apps Script (3 minutes)
1. Go to [sheets.google.com](https://sheets.google.com) and create a new blank spreadsheet (name it something like **Oath: New Foundations Era RSVPs**).
2. In the top menu, click **Extensions → Apps Script**.
3. Delete any starter `myFunction` code in `Code.gs`, then copy and paste the entire contents of `google-apps-script.gs` into the editor.
4. Click **Save** (floppy disk icon).
5. Click **Deploy → New deployment**:
   - Click the gear icon next to **Select type** and choose **Web app**.
   - **Description:** `Oath Era RSVP Ledger`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Click **Deploy**, authorize the permissions when prompted (if Google shows an "unverified app" warning, click **Advanced → Go to ... (unsafe)** — it's your own script on your own Google account).
7. Copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfy.../exec`).

---

## Step 2: Connect the Sheet URL to `index.html` (30 seconds)
1. Open `index.html` and search for `APPS_SCRIPT_URL`.
2. Replace `""` with your Web app URL:
   ```js
   const APPS_SCRIPT_URL = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec";
   ```
3. Save `index.html`.

---

## Step 3: Host on GitHub Pages (2 minutes)
1. Create a new public (or private, if on GitHub Pro) repository on [github.com](https://github.com) (e.g., `oath-era-invite`).
2. Upload `index.html` and the `kyle-ferrin-art/` folder to the root of the repository (or push via `git`).
3. Go to **Repository → Settings → Pages**:
   - Under **Build and deployment → Source**, select **Deploy from a branch**.
   - Choose `main` and `/ (root)`, then click **Save**.
4. Within ~60 seconds, your site will be live at `https://<your-username>.github.io/oath-era-invite/`.
5. Text that URL to your friends! When you're done with the Era, you can unpublish it in **Settings → Pages** or delete/archive the repository in one click.
