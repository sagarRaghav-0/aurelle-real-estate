# Aurelle • Batch 1

This update fits the existing Aurelle project with the garden walk, contact and project pages installed. It contains only changed files.

## Install on your Lenovo

1. Open the existing project in VS Code. Check `git status` and keep a copy of any local edits before replacing matching files. If the project is clean and still on the earlier version, update main with `git pull --ff-only origin main`.
2. Extract the ZIP. Merge the three folders `app`, `components` and `config` into the folder containing `package.json`. Replace the matching files. If you customised `config/site.ts`, preserve those values and merge only the email and enableIntro entries.
3. Start the site with `npm.cmd run dev`. The update adds no packages. Open the homepage at / in a new tab.

## What to check

- On the first homepage visit in a tab, the arch draws in gold and reveals the page. Scroll, tap or use the keyboard to skip. A direct section link, project page or reduced-motion preference skips the introduction. Open a fresh private window to replay it.
- Move the mouse over links, the project image and the rotating model. Text fields, open dialogs, touchscreens and reduced-motion users keep their standard controls.
- Try a project enquiry and a team profile. Draft email opens the visitor’s email app with the subject and message. The visitor chooses Send in that app. The site has no mail server and stores no leads. Copy enquiry and the public address let visitors use webmail manually.
- Check the mobile menu, project swipe, project entrance, team profile and Skip to enquiry in portrait and landscape.

## Reuse

Edit `config/site.ts` to replace the public contact email before handing the site to a client. A team member’s own email in `config/team.ts` takes precedence. To enable WhatsApp, set `contact.whatsapp` with its country code and turn on `features.showWhatsapp`. The separate phone field controls the call link.

Set `features.enableIntro` or `features.enableCustomCursor` to false to disable either effect. The introduction timing is in `app/finishing.css` and its maximum display time is in `components/ui/Arrival.tsx`. Keep the automatic dismissal longer than the exit animation.
