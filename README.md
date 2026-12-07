# Student Personal Agent

Student Personal Agent brings the original BU MET FAQ chatbot together with a personal workspace for classes, coursework and campus life. The public demo uses sample student records. Your changes are saved in your browser.

[Open the GitHub Pages demo](https://shuaijun-liu.github.io/BU-FAQ-Chatbot/)

## Try the demo

1. Open **Student agent** and ask “Give me my daily briefing.” The reply summarizes your next event, unread mail and items awaiting review.
2. Open **My campus** to edit your profile, manage a weekly class schedule, browse sample Canvas assignments and important dates, or join a club and RSVP to an event.
3. Ask “Start a reimbursement.” Save a draft, submit it for simulated review and follow the decision from your demo inbox. School applications follow the same draft and review process.
4. Use **Get Some Advice** to browse example questions and the original BU MET FAQ. The chatbot can answer a known question or suggest matching entries.

The demo simulates school email, Canvas, approvals and payments in the browser. Use **My account** to download your records or reset the sample student.

[Detailed walkthrough, behavior and maintenance guide](docs/student-agent.md)

## Preview locally

From the repository root, build into a new or empty directory with Python 3.

```sh
preview=$(mktemp -d)
python3 scripts/build-demo.py "$preview/BU-FAQ-Chatbot"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$preview"
```

Open `http://127.0.0.1:8000/BU-FAQ-Chatbot/`. The site uses HTML, CSS, browser JavaScript and the FAQ JSON. The end-to-end check in `scripts/verify-demo.cjs` uses Playwright with Chromium.

## Repository and deployment

| Path | Contents |
| --- | --- |
| `demo/` | Public homepage, student agent and campus workspace |
| `data/BU_MET_FAQs.json` | FAQ source used for the public build |
| `public/` | Original FAQ app pages and shared visual assets |
| `server.js`, `routes/`, `controllers/`, `models/` | Original Express and MongoDB application |
| `scripts/` | Static build and browser verification |

GitHub Pages publishes the generated files from the root of `gh-pages`. Source changes go to `master`. For a release, build and verify a clean source commit, then publish its static output. The site footer links to the matching source commit. [Release and rollback instructions](docs/student-agent.md#github-pages-更新与回退)

## License

Project-owned code in this version is licensed under the GNU Affero General Public License v3.0 only (`AGPL-3.0-only`). Copies released under earlier terms retain those permissions. [License](LICENSE)

Playfair Display is distributed under the SIL Open Font License 1.1. Boston University branding and third-party content remain subject to their respective rights and terms. [Notices](NOTICE) · [Font license](demo/fonts/OFL.txt)
