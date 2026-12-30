import * as z from "zod";

export const SiteConfigSchema = z.object({
  enabled: z.boolean(),
  instructions: z.string().max(2000),
  waitMinutes: z.coerce.number().int().min(0).max(10),
});

export type SiteConfig = z.output<typeof SiteConfigSchema>;

export const SITE_DEFAULTS: SiteConfig = {
  enabled: false,
  instructions: "",
  waitMinutes: 5,
};
