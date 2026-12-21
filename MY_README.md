# Portfolio maintenance

GitHub Pages serves [bhasurasuseen.github.io](https://bhasurasuseen.github.io/) from `gh-pages`. Changes to `master` trigger the deploy workflow. It builds static files with Node 24, checks the result and publishes `_site/`. The original Jekyll theme files remain in the repository for reference.

## Local preview

Run `npm ci`, `npm run build`, then `npm test`. Serve the resulting directory with `python -m http.server 8080 --bind 127.0.0.1 --directory _site`. Visit [localhost](http://127.0.0.1:8080/).

## Editing

- Update the bio and homepage sections in `site/home.mjs`. Site-wide links, news, project labels, and Connecting Dots branches live in `site/content.mjs`.
- Add projects to the projects array in newest-first order. Each ID maps to the corresponding numbered file in `_myprojects` or `_technical`. The builder reads YAML front matter, HTML, figure includes, and YouTube embeds from those files. Add entries to timelineEvents in reading order. Each has an ID, name, date, branch, filters, detail and optional link and badge. Use a short label describing the medium or role and keep the project name in the label or detail. The milestoneSize function sets the thumbnail diameter based on the event ID and filters. Keep the recognition map in sync with the Awards filter so the gallery and individual project pages show matching distinctions. The timeline check excludes the three gallery-only drawings and paintings.
- Edit the web CV in `_data/cv.yml`. Replace the PDF separately in `assets/pdf`.
- Publications uses the conference paper in _bibliography/papers.bib and the thesis in site/content.mjs. Update the publications template and structured data in site/home.mjs when adding work. The abstract comes from the Thesis Abstract section of _technical/2_technical.md.
- The project opening and previous/next links are generated in `site/project.mjs`. The first YouTube embed is promoted to the opening, or a full-size image is used. Sixth Side uses its original hosted teaser. The project title and summary appear over the opening media and move below the player during playback.
- Edit styles in `site/style.css` and scroll behavior in `site/home.js`. The build creates WebP thumbnails and gallery images from the original media. Organization marks and the Astronomical Society photo are in `site/marks/`, with official source URLs in `sources.json`.
- The [Sixth Side](https://sixthside.github.io/) production photo is used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and appears below the teaser.

The All view mixes projects with `site/mix.js` and keeps research first. The opening three projects prioritize work from 2024 onward and SAF-TAC. SIMS and Hospital Office stay at the end of All and Engineering. Automatic die turns mix the gallery near the top of the page. The order stays fixed while visitors browse Projects, hover over the section, or use its keyboard controls. Scrolling restarts the 4.6-second wait before the next turn. Select All to shuffle manually. Category filters preserve the order from `site/content.mjs`.

For course work, set `term` in the project front matter. Use `passes` to compare images from the same viewpoint (Look Dev Final), or `demos` for a YouTube ID or externally hosted MP4. The SIC films use the original hosts and link to the teams’ credits. Use `contributor: true` when the work represents a supporting role.

## Visual identity

The die and its matching `/mark.svg` favicon come from `site/brand.mjs`. The shared projection in `site/die.mjs` also animates the header when motion is enabled. Portrait layouts in `site/project.mjs` use the project’s existing figures as a collage. The headshot is a square crop of assets/img/prof_pic.jpg. Adjust the crop in site/images.mjs.
