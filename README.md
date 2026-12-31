# bradwave.github.io

Index of my GitHub repositories, educational platforms, pre-AI standalone apps, and academic work.

Live at [bradwave.github.io](https://bradwave.github.io/) (or pre-filtered to interactive tools at [bradwave.github.io/?filter=tools](https://bradwave.github.io/?filter=tools)).

At the top, `hero.js` draws a portrait and a range of mountains, one for each project, lit by the pointer. The height of a mountain is the number of commits: to update it, change `data-commits` (and `data-since`, the month of the first commit) of its card in `index.html`.

While a mountain is hit, a small drawing of what is inside the project appears in the sky. A card chooses it with `data-thought`, one of the names in `thoughts.js`; without it, the card gets the drawing of its topic.

Static HTML, CSS, and JavaScript. No build step, no external dependencies. Space Grotesk and Space Mono are bundled under the SIL Open Font License (`fonts/`).
