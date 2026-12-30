import {
  Card,
  CardLoader,
  CardTitle,
  Form,
  FormFieldSecret,
  TeamConfigurationSurface,
} from "@netlify/sdk/ui/react/components";
import { TeamConfigSchema } from "../../schema/team-config.js";
import { trpc } from "../trpc.js";

export const TeamConfiguration = () => {
  const utils = trpc.useUtils();
  const team = trpc.teamSettings.query.useQuery();
  const save = trpc.teamSettings.mutate.useMutation({
    onSuccess: () => utils.teamSettings.query.invalidate(),
  });

  if (team.isLoading) return <CardLoader />;

  return (
    <TeamConfigurationSurface>
      <Card>
        <CardTitle>Automatio API key</CardTitle>
        <p className="tw-mb-4">
          {team.data?.hasKey
            ? "A key is saved for this team. Enter another one to replace it."
            : "Make a key in Automatio under Integrations, API keys, and switch on agent runs for it. Give it a daily limit to cap what the checks may spend."}{" "}
          <a href="https://automatio.ai/integrations?tab=api-keys" target="_blank" rel="noreferrer">
            Open your API keys
          </a>
        </p>
        <Form defaultValues={{ apiKey: "" }} schema={TeamConfigSchema} onSubmit={save.mutateAsync}>
          <FormFieldSecret
            name="apiKey"
            label="API key"
            helpText="Starts with aut_. It is stored in the team settings of this extension, at Netlify."
          />
        </Form>
      </Card>
      <Card>
        <CardTitle>Next step</CardTitle>
        <p>Switch the check on for each project: open the project, then Extensions, then Automatio.</p>
      </Card>
    </TeamConfigurationSurface>
  );
};
