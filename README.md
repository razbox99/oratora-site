# Oratora Global website

Static site with two pages. Pushing to `main` redeploys it to GitHub Pages automatically (about a minute).

| Page | File | Live address |
|---|---|---|
| Ana Moraru, communication coaching | `index.html` | oratora.co.uk |
| Speaker bureau | `speakers/index.html` | oratora.co.uk/speakers/ |

Shared files:

- `assets/site.css`: all styling for both pages
- `assets/site.js`: hero spotlight animation, mobile menu, footer year
- `assets/fonts/`: web fonts
- `assets/img/`: Ana's photos, plus one photo per speaker in `assets/img/speakers/`

## Common edits

- **Change text:** open the page's HTML file on GitHub, click the pencil icon, edit the words, commit.
- **Add a speaker:** in `speakers/index.html`, copy one `<a class="card" ...> ... </a>` block, change the name, tags, bio, website and photo path, and upload the photo to `assets/img/speakers/` (portrait, roughly 4:5).
- **Remove a speaker:** delete their `<a class="card"> ... </a>` block.

Use paths that start with `/` (for example `/assets/img/...`) so they work on both pages.

## Enquiry form

Every "Work with Ana" and "Book a speaker" button opens a short form (name, email, message). It posts to Formspree (`https://formspree.io/f/meakqbrl`, set in `assets/site.js`), which emails each enquiry to hello@oratora.co.uk. A hidden `enquiry` field says whether it came from the coaching page or the speakers page. Submissions also appear in the Formspree dashboard.
