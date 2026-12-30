import * as z from "zod";

export const TeamConfigSchema = z.object({
  apiKey: z
    .string()
    .trim()
    .regex(/^aut_[\w-]{8,200}$/, "An Automatio key starts with aut_"),
});

export type TeamConfig = z.output<typeof TeamConfigSchema>;
