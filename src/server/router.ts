import { TRPCError } from "@trpc/server";
import { AutomatioError, automatio } from "../lib/automatio.js";
import { SITE_DEFAULTS, SiteConfigSchema } from "../schema/site-config.js";
import { TeamConfigSchema } from "../schema/team-config.js";
import { procedure, router } from "./trpc.js";

const missing = (what: string) => new TRPCError({ code: "BAD_REQUEST", message: `${what} is required` });

export const appRouter = router({
  teamSettings: {
    /** Says only that a key is saved. The key itself never goes back to a browser. */
    query: procedure.query(async ({ ctx: { teamId, client } }) => {
      if (!teamId) throw missing("teamId");
      const saved = await client.getTeamConfiguration(teamId);
      return { hasKey: TeamConfigSchema.safeParse(saved?.config).success };
    }),
    mutate: procedure.input(TeamConfigSchema).mutation(async ({ ctx: { teamId, client }, input }) => {
      if (!teamId) throw missing("teamId");
      let mayRunTasks: boolean;
      try {
        mayRunTasks = await automatio(input.apiKey).mayRunTasks();
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof AutomatioError ? error.message : "The key could not be checked.",
        });
      }
      if (!mayRunTasks)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This key may not start tasks. Switch on agent runs for it in Automatio, then save it again.",
        });
      await client.upsertTeamConfiguration(teamId, input);
    }),
  },
  siteSettings: {
    query: procedure.query(async ({ ctx: { teamId, siteId, client } }) => {
      if (!teamId || !siteId) throw missing("teamId and siteId");
      const [site, team] = await Promise.all([
        client.getSiteConfiguration(teamId, siteId),
        client.getTeamConfiguration(teamId),
      ]);
      return {
        settings: SiteConfigSchema.catch(SITE_DEFAULTS).parse(site?.config),
        hasKey: TeamConfigSchema.safeParse(team?.config).success,
      };
    }),
    mutate: procedure.input(SiteConfigSchema).mutation(async ({ ctx: { teamId, siteId, client }, input }) => {
      if (!teamId || !siteId) throw missing("teamId and siteId");
      await client.upsertSiteConfiguration(teamId, siteId, input);
    }),
  },
});

export type AppRouter = typeof appRouter;
