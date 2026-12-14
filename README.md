# Isaac Mwalimu — Portfolio

A one-page portfolio in plain HTML, CSS and JavaScript. There is nothing to install and no build step.

## See it

Double-click `index.html` and it opens in your browser.

## Files

| File | What it holds |
|---|---|
| `index.html` | All the words: headline, projects, services, about, contact |
| `styles.css` | Colours, fonts and layout. Change the accent colour at the top (`--accent`) |
| `script.js` | Light/dark switch, phone menu, fade-in on scroll |
| `assets/img/` | Images (Mediacrest screenshot, Tule meal photos) |

## Your contact details

Your email, WhatsApp number and GitHub and LinkedIn links are in the Contact section near the bottom of `index.html`. To change one, search for the old value and replace it.

## Add a project

Copy one `<article class="case ...">` block in `index.html` and change the text.
For a small project, add a line to the **More projects** list instead.
To use a screenshot, put the image in `assets/img/` and use the Mediacrest block as the pattern.

## Put it online (free)

**Netlify Drop (easiest):** go to https://app.netlify.com/drop and drag this whole folder onto the page.

**Vercel:** in PowerShell, from this folder:

```powershell
npx vercel
```
