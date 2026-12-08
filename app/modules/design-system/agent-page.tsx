/**
 * The design system's parts of a hosted agent's page (`layout.tsx` has the design system as a whole): the chat at the
 * full width of the pane, with its card and sections in a side panel that opens beside it (a sheet from the bottom on a
 * phone).
 *
 * - `AgentHeader` is the page's header: the agent's character, its name as the level-1 heading, and anything after them,
 *   such as its state, a `ConversationPicker` and its `AgentHeaderTools`.
 * - `AgentHeaderTools` is a named toolbar at the header's end, hidden on a wide screen while `besidePanel` (the panel's own
 *   head then holds the sections); `AgentWideOnly` holds what only a wide screen shows there, such as one
 *   `AgentSectionButton` per section, with a divider after it.
 * - `AgentSectionButton` is an icon button named and tooltipped by `label`, pressed while its section shows; with `named`,
 *   its label shows beside the icon while pressed. It is 44 px on a phone.
 * - `AgentIcon` is one of the page's line icons, in the current colour.
 * - `AgentSplit` holds the `AgentChatColumn` and any `AgentPanel` side by side, each the full height of the pane: the
 *   chat's header goes inside its column, so the panel's head sits in the same 56 px row and its edge runs top to bottom.
 * - `AgentPanel` is a named side panel, 360 px wide or 480 px while `wide`, that slides in from its edge; on a phone it is a
 *   sheet rising from the bottom over a dimmed page, which a tap on the page closes. `AgentPanelHead` is its header, 56 px
 *   high on a wide screen: its `children`, such as the row of sections, and a button that hides it (a close button on a
 *   phone); `AgentPanelBody` its
 *   scrolling body.
 * - `AgentLinkButton` is a small button that reads as a link, such as a section's Editar.
 * - `AgentFact` is one line of a card: a muted label and its value; `AgentSubhead` a small heading with anything on its right;
 *   `AgentRow` a one-line row with a muted detail on its right and its actions shown on hover; `AgentBars` a row of small
 *   bars, one per day.
 * - `AgentTimelineDay` is a day of a timeline, titled; `AgentTimelineRow` a line of it: an icon in its kind's tone, its text,
 *   any actions shown on hover, a short tag naming its kind and its time.
 * - `ConversationPicker` is a button naming the viewer's own conversation that opens a list of the conversations: the
 *   viewer's, and the other people's only as who and when, with a note on who sees what.
 * - `ThinkingLine` is a transcript line of three dots, one after another, and what the agent is doing.
 * - `InfoButton` is a small info icon named `label` that opens `text` in a popover on a click or tap, as a fact's explanation.
 * - `WorkPanel` is a session's side panel, as wide as its `edge` (which resizes it by drag or arrow keys), on a quieter
 *   ground while it shows nothing; on a phone the same sheet as `AgentPanel`. `PanelBar` is its toolbar row, 56 px high on a wide screen, beside the chat's header, `PanelEmpty`
 *   and `PanelEmptyRow` the list of what it can show, each with its icon and its keys, while it shows nothing;
 *   `PanelEmptyMenuRow` a row of it that opens a list to pick from, such as a session to open beside, where each pick
 *   wrapped in `PopoverPick` closes the list.
 * - `FileRow` is a folder's or a file's row of a folder listing; `CodeView` a file's text, read-only, with line numbers
 *   and a light colouring.
 * - `TerminalTab` is a terminal's tab, with its close button; `BesideColumn` a second column beside the page's, resized
 *   by its edge, shown only on a wide screen.
 * - `OutgoingLine` is a transcript line of a message the viewer just sent, dimmed while it goes, with its state under it
 *   and anything after that, such as a button to send it again.
 * - `ImageThumb` is an image a session saw or made, 96 px high, a link that opens it full size in a new tab, or a muted
 *   tile with its state while it has no picture; `ImageStrip` a named row of them under a transcript line, wrapping, and
 *   `TranscriptImages` such a row as its own line, under a run of steps.
 * - `TranscriptGallery` is the folded card at a transcript's end of every image in it, opened by its label, in
 *   `GalleryGroup`s headed by what they are, such as the images the session saw and the ones it made.
 * - `PanelTab` is a side panel's section tab: an icon, and while pressed its label and any count beside it.
 * - `ProfileHead` is a side panel's first block: a 48 px character, the name, a muted line, and its actions under them;
 *   given `avatarEdit`, a pencil on the character calls its `onEdit`, and given `nameEdit`, a pencil beside the name calls
 *   its `onEdit`, both shown on hover or focus (always on a narrow screen); given `nameField`, the name is edited in place,
 *   as `WhoCard`'s is.
 * - `FactRow` is one line of a card with an icon: a muted label on the left and its value on the right.
 * - `SettingsCard` is a titled, rounded group of rows, with an optional count beside its title.
 * - `PanelButton` is a small button with an icon and a label (or only the icon), primary, secondary, quiet or danger.
 * - `ListRow` is a row of a list that opens what it names: an icon, a title and one muted line, a chevron, and actions
 *   shown on hover (hidden on a phone, where the opened item holds them).
 * - `ToggleRow` is a row that turns something on or off at once with a switch; `SwitchRow` a form's row that sends yes or
 *   no; both an icon, a title, one muted line and, for `SwitchRow`, an optional `tag`.
 * - `ChoiceCards` is a form's group of cards, one picked, each an icon, a title and one line; `SelectRow` a form's row
 *   with an icon, a label with an info button and a compact select.
 * - `LiveForm` is a form whose save button, in a footer that sticks to the panel's bottom, is on only once a field
 *   changed (or always, while `fresh`); `useLiveValues` (from `live-values.ts`) reads its fields' current text inside it.
 * - `SplitMeter` is a line of counts with a bar split in their proportions; `BarSparkline` a row of bars, one per day,
 *   with the first and last day named under them.
 * - `PanelBack` is a pushed view's header: a back button, a slash and the title; `EditorTabs` a pair of tabs, Edit and
 *   Preview, and `EditorPane` what shows under one of them; `EditorArea` a file's text box.
 * - `EmptyState` is a dashed card with an icon, a title, a line and any action under them.
 */
export { AgentBars } from "./lib/agent-bars.tsx";
export { AgentChatColumn } from "./lib/agent-chat-column.tsx";
export { AgentFact } from "./lib/agent-fact.tsx";
export { AgentHeader } from "./lib/agent-header.tsx";
export { AgentHeaderTools } from "./lib/agent-header-tools.tsx";
export { AgentIcon, type AgentIconName } from "./lib/agent-icon.tsx";
export { AgentLinkButton } from "./lib/agent-link-button.tsx";
export { AgentPanel } from "./lib/agent-panel.tsx";
export { AgentPanelBody } from "./lib/agent-panel-body.tsx";
export { AgentPanelHead } from "./lib/agent-panel-head.tsx";
export { AgentRow } from "./lib/agent-row.tsx";
export { AgentSectionButton } from "./lib/agent-section-button.tsx";
export { AgentSplit } from "./lib/agent-split.tsx";
export { AgentSubhead } from "./lib/agent-subhead.tsx";
export { AgentTimelineDay } from "./lib/agent-timeline-day.tsx";
export { AgentTimelineRow, type AgentTimelineTone } from "./lib/agent-timeline-row.tsx";
export { AgentWideOnly } from "./lib/agent-wide-only.tsx";
export { BesideColumn } from "./lib/beside-column.tsx";
export { CodeView } from "./lib/code-view.tsx";
export { FileRow } from "./lib/file-row.tsx";
export { GalleryGroup } from "./lib/gallery-group.tsx";
export { ImageStrip } from "./lib/image-strip.tsx";
export { ImageThumb } from "./lib/image-thumb.tsx";
export { PanelBar } from "./lib/panel-bar.tsx";
export { PanelEmpty } from "./lib/panel-empty.tsx";
export { PanelEmptyMenuRow } from "./lib/panel-empty-menu-row.tsx";
export { PanelEmptyRow } from "./lib/panel-empty-row.tsx";
export { PopoverPick } from "./lib/popover-pick.tsx";
export { TranscriptGallery } from "./lib/transcript-gallery.tsx";
export { TranscriptImages } from "./lib/transcript-images.tsx";
export type { PanelEdgeParts } from "./lib/panel-edge-parts.ts";
export { TerminalTab } from "./lib/terminal-tab.tsx";
export { WorkPanel } from "./lib/work-panel.tsx";
export { ConversationPicker, type PickedConversation } from "./lib/conversation-picker.tsx";
export { InfoButton } from "./lib/info-button.tsx";
export { OutgoingLine } from "./lib/outgoing-line.tsx";
export { ThinkingLine } from "./lib/thinking-line.tsx";
export { BarSparkline } from "./lib/bar-sparkline.tsx";
export { ChoiceCards } from "./lib/choice-cards.tsx";
export { EditorArea } from "./lib/editor-area.tsx";
export { EditorPane } from "./lib/editor-pane.tsx";
export { EditorTabs } from "./lib/editor-tabs.tsx";
export { EmptyState } from "./lib/empty-state.tsx";
export { FactRow } from "./lib/fact-row.tsx";
export { ListRow } from "./lib/list-row.tsx";
export { LiveForm } from "./lib/live-form.tsx";
export { PanelBack } from "./lib/panel-back.tsx";
export { PanelButton } from "./lib/panel-button.tsx";
export { PanelTab } from "./lib/panel-tab.tsx";
export { ProfileHead } from "./lib/profile-head.tsx";
export { SelectRow } from "./lib/select-row.tsx";
export { SettingsCard } from "./lib/settings-card.tsx";
export { SplitMeter } from "./lib/split-meter.tsx";
export { SwitchRow } from "./lib/switch-row.tsx";
export { ToggleRow } from "./lib/toggle-row.tsx";
