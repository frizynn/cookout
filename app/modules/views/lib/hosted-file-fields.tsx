import { SettingsCard, SwitchRow } from "../../design-system/agent-page.tsx";
import { FormLine } from "../../design-system/layout.tsx";
import type { HostedFile } from "./use-hosted.ts";
import { HostedFileTabs } from "./hosted-file-tabs.tsx";
import type { ReactNode } from "react";

const TEXT = {
  name: "Nombre del archivo, como clientes.md",
  shared: "Todos los bots lo leen",
  sharedHint: "Lo leen al empezar cada corrida.",
} as const;

interface HostedFileFieldsProps {
  readonly file: HostedFile | null;
  readonly shared: boolean;
}

function textOf(file: HostedFile | null): string {
  if (file === null) {
    return "";
  }
  return file.text;
}

export function HostedFileFields(props: HostedFileFieldsProps): ReactNode {
  const { file } = props;
  return (
    <>
      {file === null && <FormLine label={TEXT.name} name="name" required value="" />}
      {file !== null && <input name="name" type="hidden" value={file.name} />}
      {file !== null && <input name="version" type="hidden" value={file.version} />}
      <HostedFileTabs text={textOf(file)} />
      <SettingsCard title="">
        <SwitchRow
          detail={TEXT.sharedHint}
          icon="users"
          name="shared"
          on={props.shared}
          tag={null}
          title={TEXT.shared}
        />
      </SettingsCard>
    </>
  );
}
