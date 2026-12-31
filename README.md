# tikakhanna.com

The website of Tika Khanna, built with [Astro](https://astro.build) from YAML files.

## Running it

Node 22.23.4 or later is needed.

```sh
npm install
npm run dev
```

The site opens at http://localhost:4321 and updates as files are saved. `npm run build` writes the finished site to
`dist`, and stops with an error when a YAML file has a missing or misspelled field.

## Changing the content

| File | What it holds |
| --- | --- |
| [src/content/site.yaml](src/content/site.yaml) | Name, avatars, roles, what the cat and the cauldrons say, about text, social links, page title and description |
| [src/content/passions.yaml](src/content/passions.yaml) | Passions with their icons |
| [src/content/experience.yaml](src/content/experience.yaml) | The timeline, in the order it is shown |
| [src/content/courses](src/content/courses) | Courses with the works done on them, with a file per course |
| [src/content/projects](src/content/projects) | Projects, with a file per project |

To add a project, copy [royal-descent.yaml](src/content/projects/royal-descent.yaml) in the same folder and change its
fields. The file name becomes the address of the project's page, as in `/projects/royal-descent/`, and the page is added
to the sitemap. `description` goes on the card and at the top of the page, and `details` holds the longer text of the
page.

`url` adds a Visit link and `repo` a link to the source code. `contact` adds a link with a text such as "Get in touch to
play", which opens an email to the `contactEmail` in `site.yaml`. `image` is the picture on the card and at the top of
the page, and `screenshots` lists more pictures for the page. They open enlarged when clicked. `draft: true` shows the
project in `npm run dev` without putting it on the built site. Projects are sorted by date with the newest at the top,
and the section is hidden when there are none.

`video` puts a player at the top of the page in place of `image`, as a path to a file in `public`, such as
`/lamplight-trailer.mp4`. Videos aren't processed by the build, so the file has to be H.264 in an MP4 already, which is
the one format every browser plays. `videoPoster` is the still shown before the video is played, and falls back to
`image` when it is left out. `image` is still the picture on the card and in link previews, so it is worth keeping even
when a project has a video.

Courses work the same way, at addresses such as `/courses/europe-1914-1989/`, and are sorted by their `order`. `result`
shows a result or a status, such as "Distinction" or "In Progress", beside the name of the university. The works done on
a course go under `works`, as a list with a `title` and a `description` each, and `type`, `dates`, `topics` and `url`
where they are useful. `note` adds small print below them. The button on the course's card says "Coursework" and goes
to that part of the page, or "About this course" while there are no works to show.

The top of the home page shows one of the `avatars` in `site.yaml`, picked at random on each load. The browser tab
icons, `favicon.ico` and `favicon.png`, the home screen icon `apple-touch-icon.png` and the picture for search engines,
`avatar.png`, are fixed pictures in `public`.

The sitemap, the structured data for search engines and the link previews are generated from these files. The home page
is shared with `public/og.png`, at 1200 by 630 pixels, and a project page with its own `image`.

## Deploying

Run `npm run build` before a commit and commit the `dist` folder with the change. A push to `main` calls
[deploy.php](deploy.php) on the DreamHost server through a webhook, which pulls `main` and copies `dist` to the web root.
The site isn't built on the server, because Node crashes there when a web request starts it.

[A workflow](.github/workflows/deploy.yml) also builds the site for GitHub Pages.
