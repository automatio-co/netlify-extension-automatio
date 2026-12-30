Your deploy is green, but does the site look right? After each production deploy an [Automatio](https://automatio.ai) agent opens the site, looks at its pages and writes what it found in the deploy log.

## What it checks

- Pages that do not load, on the start page and up to five pages it links to
- Broken links and pictures
- Placeholder text that was left in
- Anything you add in plain words, for example "the pricing page shows three plans"

The agent only looks. It is told to send no form, buy nothing and sign in nowhere. It never makes a deploy fail.

## Set it up

1. Make an API key in Automatio under [Integrations, API keys](https://automatio.ai/integrations?tab=api-keys) and switch on agent runs for it. An account starts free with 1,000 credits and no card.
2. Install this extension and save the key in the team settings of the extension.
3. Open a project, go to **Extensions**, then **Automatio**, and tick **Check this project**.

The next production deploy has the answer at the end of its log. Where Netlify shows a deploy summary, it is there too.

## Good to know

- Each check uses credits of your Automatio account. Give the key a daily limit to cap what the checks may spend.
- The build waits for the answer, 5 minutes at most unless you change it, and this counts as build time. Set the wait to 0 and the check only starts; you read the answer in Automatio.
- Deploy previews and branch deploys are not checked.
- The key is stored in the team settings of the extension, at Netlify. It is read while a project you switched on is built. The settings page never shows it again.
- The extension is free. The checks run on your own Automatio account and its credits.

## Your data

For each check the address of the deploy, the project's name and your extra words are sent to Automatio, outside Netlify. The agent then reads the public pages of that deploy. Netlify is not responsible for the privacy, security or integrity of this data at Automatio. Automatio's [terms of service](https://automatio.ai/terms-of-service) and [privacy policy](https://automatio.ai/privacy) apply.

## Help

Write to support@automatio.ai. The source code is at [github.com/automatio-co/netlify-extension-automatio](https://github.com/automatio-co/netlify-extension-automatio).
