# Windows, GitHub and Vercel deployment

## 1. Open the project in VS Code

1. Extract the ZIP file into a folder such as `C:\Users\YOUR_USER\INCOG-Embedded-Academy`.
2. Open VS Code.
3. Select **File → Open Folder** and choose the extracted project folder.
4. Open **Terminal → New Terminal**.

## 2. Install and run locally

Use Node.js 20.9 or newer. In the VS Code PowerShell terminal, run:

```powershell
node -v
npm -v
npm install
npm run typecheck
npm run dev
```

Open `http://localhost:3000` in your browser. Stop the development server with `Ctrl + C`.

Before deployment, run:

```powershell
npm run build
```

## 3. Push to GitHub

Create an empty repository on GitHub, then replace the placeholder URL below with that repository's HTTPS or SSH URL:

```powershell
git init
git add .
git commit -m "Build INCOG Embedded Engineering Academy V6"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

If the folder is already a Git repository, do not run `git init` or add a second remote. Check with `git status` and `git remote -v` first.

## 4. Deploy on Vercel

1. Sign in to Vercel.
2. Select **Add New → Project**.
3. Import the GitHub repository.
4. Confirm that Vercel detects **Next.js**.
5. Keep the default build command (`next build`) and output settings.
6. No environment variables are required for this account-free version.
7. Deploy and open the generated URL to test the catalogue, course grids, lesson navigation, Reference Desk and local progress.

## 5. Updating the live site

After editing the project in VS Code:

```powershell
git add .
git commit -m "Update INCOG academy"
git push
```

Vercel will normally start a new deployment automatically when the connected GitHub branch receives a push.

## Important

Lesson completion is stored in the learner's current browser using localStorage. It is not shared between devices and is not stored in a central database. This version does not include accounts, an admin panel or remote progress synchronisation.
