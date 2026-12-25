# ZSA One

A bilingual English and Hausa family PWA with fictional demo data. Includes application review, digital IDs, the House directory, country chat rooms, community resources and a ZSA Bank demonstration.

## Build and test

Use Node.js 24, npm, Python 3 available as `python`, and DejaVu Sans Regular and Bold in `/usr/share/fonts/truetype/dejavu/` (Debian package `fonts-dejavu-core`).

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm test
```

The tests build the Worker, generate sample statements, and exercise membership, chat, enrollment and UI logic with local fixtures. Run `npm run build` for just the build. The entry point is `dist/server/index.js`.

## Hosting

- The source is public. Keep the deployed application private. Do not serve the public directory directly. The Worker controls access to family assets.
- For ChatGPT Sites, copy `.openai/hosting.example.json` to `.openai/hosting.json`, enter the target project ID locally, then rebuild. Bind D1 as DB and apply both SQL migrations in number order to a fresh database.
- Configure ZSA_OWNER_EMAIL in the host environment before first login. The first trusted account matching it is pinned in association_owner. The test suite uses a fictional email. No production account configuration is included.
- The host must authenticate users, strip spoofed identity headers and provide trusted oai-authenticated-user-id and oai-authenticated-user-email values. Sign-in and sign-out routes are provided by ChatGPT Sites. Other hosts need an equivalent trusted authentication integration.
- Invite members through the host, then verify each applicant's family connection independently before approval. Keep House records confidential. Never commit real member information, images, House registers or secrets to this repository.

This public snapshot uses 61 numbered demo Houses, a fictional family, and original placeholder graphics. Live applications, chats, personal ID data and hosting credentials are excluded. Bank features simulate transactions and loans. Device-local drafts can remain after sign-out. GitHub changes do not deploy automatically.

## House trees

Signup asks for a founding House, family line and relatives. The reviewer checks the House and assigns a generation. Approved applicants appear in that House on the next tree load. The reviewer can then link approved parents in the same House one generation above, including parents who joined later. Names alone never merge records. Suspending a member removes that record from the tree on refresh.

The member-only tree shows the member's name, generation and family links. Names supplied for unlinked relatives are shared only with permission. Contact information, birth dates, references, employment details and verification notes stay out of the tree. Administrator signup previews and local affiliation drafts do not create members.
