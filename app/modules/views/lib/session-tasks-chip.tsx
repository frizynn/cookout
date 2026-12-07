import { AgentIcon } from "../../design-system/agent-page.tsx";
import { FootPopover } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = {
  label: (count: number) => `${String(count)} running in the background`,
  title: "Running in the background",
} as const;

interface SessionTasksChipProps {
  readonly tasks: readonly string[];
}

export function SessionTasksChip(props: SessionTasksChipProps): ReactNode {
  const { tasks } = props;
  return (
    <FootPopover
      label={TEXT.label(tasks.length)}
      trigger={
        <>
          <AgentIcon name="circle-dashed" size={14} />
          {String(tasks.length)}
        </>
      }
    >
      <p className="px-[8px] pt-[4px] pb-[2px] text-[12px] text-muted-foreground">{TEXT.title}</p>
      <ul className="flex flex-col">
        {tasks.map((task, index) => (
          <li className="truncate rounded-[8px] px-[8px] py-[5px] text-foreground" key={`${String(index)}:${task}`}>
            {task}
          </li>
        ))}
      </ul>
    </FootPopover>
  );
}
