import { NetlifyExtension } from "@netlify/sdk";
import { checkDeploy, logLines } from "./lib/check.js";
import { SITE_DEFAULTS, SiteConfigSchema, type SiteConfig } from "./schema/site-config.js";
import { TeamConfigSchema, type TeamConfig } from "./schema/team-config.js";

const extension = new NetlifyExtension<SiteConfig, TeamConfig>();

extension.addBuildEventHandler("onSuccess", async ({ client, constants, utils }) => {
  // Only the site people see. A preview can come from anybody's pull request.
  if (constants.IS_LOCAL || process.env.CONTEXT !== "production") return;
  const siteId = constants.SITE_ID;
  const url = process.env.DEPLOY_URL ?? process.env.URL;
  const deployId = process.env.DEPLOY_ID;
  if (!siteId || !url || !deployId) return;

  // Reading the settings must never fail somebody's deploy.
  let site: SiteConfig;
  let apiKey: string | undefined;
  try {
    const teamId = constants.ACCOUNT_ID;
    if (!teamId) return;
    const saved = await client.getSiteConfiguration(teamId, siteId);
    site = SiteConfigSchema.catch(SITE_DEFAULTS).parse(saved?.config);
    if (!site.enabled) return;
    const team = TeamConfigSchema.safeParse((await client.getTeamConfiguration(teamId))?.config);
    apiKey = team.data?.apiKey;
  } catch {
    console.log("Automatio: the settings of the extension could not be read. No check this time.");
    return;
  }

  if (!apiKey) {
    const report = {
      title: "Automatio needs a key",
      summary: "Add your Automatio API key in the team settings of the extension.",
    };
    console.log(logLines(report));
    utils.status.show(report);
    return;
  }

  const report = await checkDeploy({
    apiKey,
    url,
    deployId,
    siteName: process.env.SITE_NAME,
    instructions: site.instructions,
    waitMinutes: site.waitMinutes,
    log: (line) => console.log(line),
  });
  // The log is in every view of a deploy. The status is shown only in some of them.
  console.log(logLines(report));
  utils.status.show(report);
});

export { extension };
