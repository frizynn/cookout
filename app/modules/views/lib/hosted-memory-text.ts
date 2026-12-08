import type { HostedMemoryFile } from "../../agent-sessions/hosted-agents.ts";
import { agoIn } from "../../format/index.ts";

const TEXT = {
  bytes: (count: number) => `${String(count)} B`,
  from: (who: string) => `from ${who}`,
  kilobytes: (count: string) => `${count} KB`,
} as const;

const SEPARATOR = " · ";
const KILOBYTE = 1024;
const ONE_DECIMAL = 1;

function sizeOf(bytes: number): string {
  if (bytes < KILOBYTE) {
    return TEXT.bytes(bytes);
  }
  return TEXT.kilobytes((bytes / KILOBYTE).toFixed(ONE_DECIMAL).replace(".", ","));
}

interface FileShown {
  readonly file: HostedMemoryFile;
  readonly zone: string;
}

function fileDetail({ file, zone }: FileShown): string {
  const parts = [file.name, sizeOf(file.bytes)];
  if (typeof file.changed === "string") {
    parts.push(agoIn({ iso: file.changed, timeZone: zone }));
  }
  return parts.join(SEPARATOR);
}

interface CommonShown {
  readonly name: string;
  readonly from: string;
}

function commonDetail({ from, name }: CommonShown): string {
  return [name, TEXT.from(from)].join(SEPARATOR);
}

export { commonDetail, fileDetail };
