# Portfolio maintenance

GitHub Pages serves [bhasurasuseen.github.io](https://bhasurasuseen.github.io/) from `gh-pages`. Changes to `master` trigger the deploy workflow. It builds static files with Node 24, checks the result and publishes `_site/`. The original Jekyll theme files remain in the repository for reference.

## Local preview

Run `npm ci`, `npm run build`, then `npm test`. Serve the resulting directory with `python -m http.server 8080 --bind 127.0.0.1 --directory _site`. Visit [localhost](http://127.0.0.1:8080/).

## Editing

- Update the bio and homepage sections in `site/home.mjs`. Site-wide links, news, project labels, and non-project timeline entries live in `site/content.mjs`.
- Add projects to the projects array in newest-first order. Each ID maps to the corresponding numbered file in `_myprojects` or `_technical`. The builder reads YAML front matter, HTML, figure includes, and YouTube embeds from those files. Each entry also creates a timeline dot.
- Edit the web CV in `_data/cv.yml`. Replace the PDF separately in `assets/pdf`.
- The paper section reads the current single entry in `_bibliography/papers.bib`. To add more publications, extend the publication parser, paper template and metadata with the new authors, venue, PDF, and preview image.
- Edit styles in `site/style.css` and scroll behavior in `site/home.js`. The build creates WebP thumbnails and gallery images from the original media.
- The [Sixth Side](https://sixthside.github.io/) production photo is used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and cropped for the timeline.
