import {
  Card,
  CardLoader,
  CardTitle,
  Checkbox,
  Form,
  FormField,
  SiteConfigurationSurface,
} from "@netlify/sdk/ui/react/components";
import { SITE_DEFAULTS, SiteConfigSchema } from "../../schema/site-config.js";
import { trpc } from "../trpc.js";

export const SiteConfiguration = () => {
  const utils = trpc.useUtils();
  const site = trpc.siteSettings.query.useQuery();
  const save = trpc.siteSettings.mutate.useMutation({
    onSuccess: () => utils.siteSettings.query.invalidate(),
  });

  if (site.isLoading) return <CardLoader />;

  return (
    <SiteConfigurationSurface>
      <Card>
        <CardTitle>Check each production deploy</CardTitle>
        <p className="tw-mb-4">
          After a production deploy an Automatio agent opens the site, reads its pages and writes what it found in the
          deploy log. Each check uses credits of your Automatio account. Deploy previews are not checked.
          The address of the deploy, the project's name and your words below are sent to Automatio, outside Netlify.
        </p>
        {site.data?.hasKey === false && (
          <p className="tw-mb-4">
            <strong>No API key yet.</strong> Add it in the team settings of this extension first.
          </p>
        )}
        <Form
          defaultValues={site.data?.settings ?? SITE_DEFAULTS}
          schema={SiteConfigSchema}
          onSubmit={save.mutateAsync}
        >
          <Checkbox name="enabled" label="Check this project" helpText="Off until you switch it on." />
          <FormField
            name="instructions"
            type="text"
            label="What else to check (optional)"
            helpText="In plain words, for example: the pricing page shows three plans."
          />
          <FormField
            name="waitMinutes"
            type="number"
            label="Wait for the answer, in minutes (0 to 10)"
            helpText="The build waits at most this long, and the time counts as build time. With 0 the check only starts, and you read the answer in Automatio."
          />
        </Form>
      </Card>
    </SiteConfigurationSurface>
  );
};
