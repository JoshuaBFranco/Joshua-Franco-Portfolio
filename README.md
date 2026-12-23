# Joshua Franco: Portfolio

Personal portfolio for Joshua Franco, Texas Tech Information Technology graduate
(December 2026), focused on IT project management. He joins Dell Technologies in
summer 2027.

**Live:** https://joshuafranco.netlify.app

## What's on the page

Page order: photo hero, about (bio), experience, selected work, education,
skills, contact.

- Hero with the lake photo behind the name and rotating roles
- About section with a profile card, bio, and quick facts
- Selected work: a 2026 schedule (Gantt chart), case studies for ApplyKit and
  the Gainwell release intelligence platform, and a short register of other
  projects where each row opens a case study or the live site
- Experience, education, skills, and contact. Education lists eleven IT courses
  by term; each one opens to show what Joshua did and what he learned, and the
  fall 2026 courses link to their project case studies
- The original dark palette (#141414, red accent #ff4d4f) with a light option,
  link previews for LinkedIn and iMessage, and a working contact form through
  Netlify Forms

## Stack

Plain HTML, CSS, and JavaScript. No framework and no build step.

```
index.html              The whole portfolio, including the case-study dialogs
thanks.html             Shown after someone sends the contact form
404.html                Shown for any missing page
netlify.toml            Security headers and caching
robots.txt, sitemap.xml Search engine files
assets/
  css/site.css          All styles (colors and fonts are set at the top)
  img/hero-*.webp       Hero photo (960 and 1920 wide)
  js/site.js            Theme toggle, menu, case-study dialogs, course list
  js/theme.js           Applies a saved light/dark choice before the page paints
  fonts/                Archivo (variable font, SIL Open Font License)
  img/                  Headshot, link-preview image (og.jpg), icons
  img/work/             Project images, 1600 x 1000
```

## Editing

- **Text:** everything lives in `index.html`. Each project's full write-up is a
  `<dialog class="case">` near the bottom of the file, with an `id` such as
  `applykit` or `bi-fraud`.
- **Add a project:** copy one `<li>` in the project register and one `<dialog>`,
  then point the row's `href` and `data-case` at the dialog's id.
- **Add a course:** copy one `<details class="course">` inside its term in the
  education section. Give it an id such as `course-isqs-4385`. Leave out the
  "What I did" block for a course with nothing to show there.
- **Swap a project image:** replace the file in `assets/img/work/` with a
  1600 x 1000 image of the same name. No HTML changes needed.
- **Hero roles:** edit the `data-words` list on the `.typed` element, separated by `|`.
- **Schedule bars:** each bar sets `--s` (start) and `--e` (end) in months from
  January 1, so `--s:4;--e:8` runs May through August.
- **Link to a case study or a course:** add its id to the URL, for example
  `https://joshuafranco.netlify.app/#applykit` or `#course-isqs-4350`. A course
  link opens that course.

## Deploying

Netlify deploys automatically when `main` changes on GitHub.

If you edit locally, run `git pull` first so you start from the latest version.

## Contact form

Netlify Forms handles the form (`data-netlify="true"` in `index.html`), with a
honeypot field for spam. Form detection must be on in the Netlify project
settings, and email notifications are set under **Forms > Form notifications**.
