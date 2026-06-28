# Putting it online (a link you can share)

Follow this top to bottom. It assumes you've already unzipped this folder and
have Node installed. Use Command Prompt (CMD) in this folder.

---

## STEP 1 — Make sure it builds (this is the important one)

The website host runs a full build of the app. We test that here first, because
if it builds on your machine it will build for them.

    npm install
    npm run build

- If you see **"Compiled successfully"** (or it finishes with no red errors),
  you're ready for Step 2. 🎉
- If you see **red error text**, copy ALL of it and send it to me. We fix it,
  then you run `npm run build` again. Repeat until it's clean. This is normal for
  a build this size — don't worry.

> Tip: while building, you can also see it locally any time with
> `npm run dev -- -p 3002` then open http://localhost:3002

---

## STEP 2 — Get the deploy tool

This installs the free Vercel tool (one-time):

    npm install -g vercel

Then sign in (this opens your web browser to log in — you can use a Google or
GitHub account, or email):

    vercel login

---

## STEP 3 — Deploy

From inside this folder, run:

    vercel

It will ask a few simple questions. Safe answers:

- "Set up and deploy?" → **Y**
- "Which scope?" → your own name (press Enter)
- "Link to existing project?" → **N**
- "Project name?" → press Enter (or type `paramount-demo`)
- "In which directory is your code?" → press Enter (it's `./`)
- "Override settings?" → **N**

It detects Next.js automatically and deploys. When it finishes it prints a link.

To get the clean shareable link (the one to send your bosses), run:

    vercel --prod

That gives you something like **https://paramount-demo.vercel.app** — send that.

---

## A couple of honest notes

- **Anyone with the link can open it.** That's fine right now because everything
  is sample data. Before any real customer or staff data goes in, we'd add a
  login. (Vercel also has a simple password-protect option I can point you to.)
- **Updates:** when you change something, run `vercel --prod` again and the link
  updates. (If you'd rather it update automatically every time you save, the
  GitHub route does that — ask me and I'll walk you through it.)

---

## If you get stuck

Copy the exact text on screen and send it to me. Tell me which step number you
were on. We'll sort it out together.
