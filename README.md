# bradwave.github.io

Index of my GitHub repositories, educational platforms, pre-AI standalone apps, and academic work.

Live at [bradwave.github.io](https://bradwave.github.io/) (or pre-filtered to interactive tools at [bradwave.github.io/?filter=tools](https://bradwave.github.io/?filter=tools)).

## Where things are

- `index.html`: the cards. Each one is a project, and also a mountain at the top of the page.
- `main.js`: the words in English and Italian, the theme and the filters.
- `hero.js`: the portrait, the mountains and the hiker. All its times are in `TIME`, at the top.
- `thoughts.js`: the drawing that appears in the sky while a mountain is hit.
- `dots.js`: the pattern of the dots, and the loading of the page.

## To add a project

Copy a card in `index.html` and change:

- `data-since`: the month of the first commit, which decides the place of the mountain;
- `data-commits`: the number of commits, which decides its height. Any number will do: once a week a GitHub job writes the right one, from the repositories that the card links to (`tools/commits.mjs`);
- `data-tags`: the filters in which it appears;
- `data-thought` (optional): one of the names in `thoughts.js`. Without it, the card gets the drawing of its topic;
- its description, here and in both languages of `main.js`.

Static HTML, CSS, and JavaScript. No build step, no external dependencies. Space Grotesk and Space Mono are bundled under the SIL Open Font License (`fonts/`).
