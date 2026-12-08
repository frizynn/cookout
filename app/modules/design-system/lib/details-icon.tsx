import { InfoIcon } from "./info-icon.tsx";
import { PanelIcon } from "./panel-icon.tsx";
import type { ReactNode } from "react";

export function DetailsIcon(): ReactNode {
  return (
    <>
      <span className="inline-flex max-md:hidden">
        <PanelIcon />
      </span>
      <span className="inline-flex md:hidden [&>svg]:size-[18px]">
        <InfoIcon />
      </span>
    </>
  );
}
