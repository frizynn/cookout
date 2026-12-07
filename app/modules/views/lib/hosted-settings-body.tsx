import { HostedControls } from "./hosted-controls.tsx";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import { HostedSettingsForm } from "./hosted-settings-form.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { created: "Made. It's in My bots, in the sidebar." } as const;
const NONE = 0;

interface HostedSettingsBodyProps {
  readonly view: HostedView;
  readonly page: HostedPage;
}

export function HostedSettingsBody(props: HostedSettingsBodyProps): ReactNode {
  const { page, view } = props;
  const { changed } = view.state;
  return (
    <>
      {view.maker && changed > NONE && <p className="text-[13px] text-online">{TEXT.created}</p>}
      <HostedSettingsForm key={changed} page={page} view={view} />
      {!view.maker && <HostedControls settings={page.settings} view={view} />}
    </>
  );
}
