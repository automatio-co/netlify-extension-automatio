# Automatio for Netlify

A Netlify extension. After each production deploy an [Automatio](https://automatio.ai) agent opens the site, looks at its pages and writes what it found in the deploy log.

Install it: [app.netlify.com/extensions/66soo2u9-automatio](https://app.netlify.com/extensions/66soo2u9-automatio)

How it works for a user, what it checks and what it costs: [details.md](details.md), which is also the page Netlify shows for the extension.

## The code

| | |
|---|---|
| `src/index.ts` | The build event handler. It runs in `onSuccess`, only for production, and only for projects somebody switched on. |
| `src/lib/check.ts` | The task for the agent, the waiting, and the text of the report. It never throws. |
| `src/lib/automatio.ts` | The three API calls: `GET /me`, `POST /agent`, `GET /agent/{jobId}`. |
| `src/server/router.ts` | Reads and saves the settings. A saved key never goes back to a browser. |
| `src/ui/` | The two settings pages, made with Netlify's components. |

The task is started with the deploy's id as its idempotency key, so one deploy is checked once.

```bash
npm install
npm test
npm run typecheck
npm run build
```

`example/` is a two-page site with two faults on purpose, a link to a page that is not there and leftover placeholder text. It is what the extension is tried on.

MIT licence. API documentation: [automatio.ai/api-docs](https://automatio.ai/api-docs). Questions: support@automatio.ai
