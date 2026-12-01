import type { ChannelLayout, ChannelLayoutResponse } from "../../index.ts";
import { channelLayoutRules, isFolderId } from "../../index.ts";
import { ChannelNameSchema } from "./wire.ts";
import { Schema } from "effect";
import { matchesWire } from "../../../http/index.ts";

const FolderIdSchema = Schema.String.check(Schema.isPattern(channelLayoutRules.folderId)).pipe(
  Schema.refine(isFolderId, { identifier: "FolderId" }),
);

const FolderNameSchema = Schema.String.check(
  Schema.isBetweenLength(channelLayoutRules.folderName.minimum, channelLayoutRules.folderName.maximum),
  Schema.isPattern(/\S/u),
);

const ChannelNamesSchema = Schema.Array(ChannelNameSchema).check(Schema.isMaxLength(channelLayoutRules.channels));

const ChannelFolderSchema = Schema.Struct({ channels: ChannelNamesSchema, id: FolderIdSchema, name: FolderNameSchema });

const VersionSchema = Schema.Int.check(Schema.isBetween({ maximum: Number.MAX_SAFE_INTEGER, minimum: 0 }));

const FoldersSchema = Schema.Array(ChannelFolderSchema).check(Schema.isMaxLength(channelLayoutRules.folders));

export const ChannelLayoutSchema = matchesWire<ChannelLayout>()(
  Schema.Struct({ folders: FoldersSchema, loose: ChannelNamesSchema }),
);

export const ChannelLayoutChangeSchema = Schema.Struct({
  folders: FoldersSchema,
  loose: ChannelNamesSchema,
  version: VersionSchema,
});

export const ClosedFoldersRequestSchema = Schema.Struct({
  closed: Schema.Array(FolderIdSchema).check(Schema.isMaxLength(channelLayoutRules.folders)),
});

export const ChannelLayoutResponseSchema = matchesWire<ChannelLayoutResponse>()(
  Schema.Struct({ closed: Schema.Array(FolderIdSchema), layout: ChannelLayoutSchema, version: VersionSchema }),
);
