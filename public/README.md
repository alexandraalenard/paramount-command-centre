# Logo goes here

Drop the **master Paramount logo artwork** into this folder, e.g.:

    public/paramount-logo.svg

Then open `src/components/layout/Sidebar.tsx` and replace the temporary
wordmark block (it's clearly commented) with:

    <img src="/paramount-logo.svg" alt="Paramount" height={28} />

The brand guidelines say to always use the supplied master artwork and never
recreate the logo, so the app ships with a plain text wordmark as a stand-in
until you add the real file.
