/**
 * The design system: hand-written Tailwind components styled after shadcn/ui (its token names and its card), in a Vercel-like neutral look with small pops of colour (ADR 0080). Every view builds from these and none styles itself, so no component takes classes. `styles.css` is the Tailwind theme, which `index.html` loads: its tokens are CSS variables, dark by default, light under `data-theme="light"` on the root element, and light under `prefers-color-scheme: light` unless `data-theme="dark"`; components read tokens, never raw colours. Text, names and times are sans (counts and times in tabular figures); only code, tokens and keys are mono. On a wide screen the sidebar sits on the page and the column of panes is a card inset beside it.
 *
 * This entry point is its layout: the page, its panes and panels, and the sidebar. `messages.tsx`, `feed.tsx`, `controls.tsx` and `content.tsx` are its other parts.
 *
 * - `Workspace` is the page around every route once logged in: a `Sidebar` on the left, and a `WorkspaceMain` of the route's panes on the right, in a `WorkspaceColumn` under any `StatusBar`. On a narrow screen it is pinned to the visual viewport, the part of the screen left visible, since iOS Safari pans that part over the page when the keyboard opens instead of shrinking the page; the page itself never scrolls. iOS tells of that pan late or never (a resize lost as the keyboard goes down, a return from the background, a turn of the phone), so `useVisibleArea` reads it on every frame for a second after each moment it may have changed, and writes it to CSS variables the frame reads: the height only while a text field holds the keyboard up, and nothing under a pinch zoom.
 * - `Sidebar` is on the left (on a narrow screen, behind a button that opens and closes it), with an `inbox` icon link at its top right (pressed while its page is open, its count of what is for you in an amber badge on its corner, its unread count only in its name), beside a button that collapses it to a narrow rail holding only that button on a wide screen (`collapsed`), and, given an `edge`, is as wide as it says, its right edge a `PanelEdge` (`side` `right`; no `onClose`, so a drag stops at its narrowest), with any `SidebarSearch` under its header, its `SidebarBody` and its `SidebarFooter`.
 * - `SidebarSearch` holds the search box in the sidebar, shown only on a wide screen (the sidebar shows nothing but its button as a rail).
 * - `ColumnSearch` holds the search box atop the `WorkspaceColumn`, shown only where the sidebar can't show it: on a narrow screen, or while the sidebar is a rail.
 * - `SidebarBody` is the sidebar's body of links (following one, but not pressing a button, closes it on a narrow screen).
 * - `SidebarFooter` is the sidebar's footer (following a link in it closes the sidebar on a narrow screen, as in `SidebarBody`).
 * - `WorkspaceMain` holds the route's panes on the right.
 * - `WorkspaceColumn` is the column of the route's panes, under any `StatusBar`. While the sidebar is open over it on a narrow screen it is inert, so Tab stays in the sidebar and the top bar.
 * - `StatusBar` is a named polite live region that shows its text in a bar, in the attention colours, only while `shown`, such as "Reconnecting…".
 * - `NavLink` is one link in the sidebar, bold when it has something new (`marked`), highlighted when it is the open item, with an icon and any `Pill` after it; a `menu` is its `ActionMenu`.
 * - `NavHeading` heads a `NavList` of links, with any `HeadingButton` on its line.
 * - `NavList` is a list of links under a `NavHeading`.
 * - `NavCard` raises the sidebar's lists into one card, a step lighter than the sidebar, as the channels are.
 * - `NavCardList` is a named list of links in a `NavCard`, such as the agents of one presence.
 * - `NavIdentityLink` is a link to an identity in the sidebar: its avatar with its presence dot, its name and a muted line under it, such as an agent's description, with any actions after it shown on hover.
 * - `NavFold` is a folded group of the sidebar, closed until its label is pressed, with its count, holding a `NavCardList` of its rows.
 * - `TranscriptList` is a named, centred list of a session's `TranscriptLine`s: the person's words in a bubble on the right, the agent's as text (given its `face`, its character and name beside the first of a run of its lines), each tool call one muted mono line and a note one faint centred line; a line that arrives after the list is drawn rises in. Given children, such as rendered Markdown, a person's or agent's line draws them as a message's text, tables and lists included.
 * - `TranscriptSteps` is a run of a session's tool calls in a `TranscriptList`: one `TranscriptStep` alone, or several folded under one line of their kinds' icons, their count, their names and where the run is (a spinner while one runs, a red mark when one failed), opened by a click.
 * - `TranscriptStep` is one tool call: its kind's icon, its name, what it did and where it is; when it has an input or output, it opens on a click onto both, verbatim.
 * - `TerminalScreen` is a named dark box under a status line that a live terminal draws in (`mount`), with anything after it, such as its `TerminalKeys`.
 * - `TerminalKeys` is a named bar of the special keys a phone's keyboard lacks, shown only on a phone, that calls `onPress` with a key's `value`.
 * - `HeaderPopover` is a small "more" button in a `PaneHeader`, named `label`, that opens its children in a popover, such as a session's less used actions.
 * - `PaneTabLinks` is a named segmented control of links in a `PaneHeader`, the current one raised.
 * - `PlainComposer` is a named form of one box to write in and a round send button with an arrow, named `send`, where Enter sends and Shift+Enter starts a new line, that grows with its text and holds while `busy`, with a hint under it; send is off while the box is empty and holds no image. With `images` (`ComposerImages`), an image pasted into the box, dropped on it or picked with the round paperclip button that starts its foot is added, shown as a thumbnail above the text with a remove button, and sending with only images sends empty text. Its foot shows its children before its chips and, with `onStop`, a round button named `stop`, with a square, before the send button.
 * - `FootPopover` is a small named button in a composer's foot that opens its children above it, such as a `UsageRow`
 *   per limit or a `FootMenuItem` per choice; `ContextRing` draws how full a context is, amber past 80%.
 * - `GoalCard` is a folded card above a composer with a goal's line, which opens to its whole text.
 * - `ConfirmBar` asks again before an action, in the attention colours, with its confirm and cancel buttons.
 * - `PromptCard` is a named card of a question and one button per choice, with anything under the question, such as a
 *   `PromptDetail`, and a muted hint under the buttons.
 * - `PromptFrame` is a `PromptCard`'s named card and question around anything else, such as a form of questions.
 * - `PromptDetail` is a box under a `PromptCard`'s question holding what it asks about in full, mono for a
 *   command or an edit, scrolling past 40% of the screen's height.
 * - `FieldsForm` is a folded form of labelled lines, opened by its label, that hands every field's text to `onSubmit`.
 * - `NavSessionRow` is a link in a `NavCardList`: a name, a muted line under it and a `StatusPill` on its right in its `tone`, highlighted when open, such as a harness session a host reports; given a `drop`, it is a drop spot that starts a drag when pressed.
 * - `NavHostedRow` is a link in a `NavCardList` to an agent a host runs on its own: its character, its name, a muted line under it and any state word on its right, such as Paused, highlighted when open.
 * - `HeadingTools` puts a `NavHeading`'s pieces after its label side by side, such as a count and a `HeadingLink`.
 * - `HeadingLink` is a plus named by its label that links to a page where something new is made, such as a hosted agent.
 * - `OpenForm` is an open, raised form of fields that hands every field's text to `onSubmit`, with its submit button at its end; its fields are `FormLine`, `FormSelect`, `FormSegments`, `FormToggle`, `FormArea` and `FaceChoices`, each holding its own text until sent.
 * - `FormLine` is a labelled line of text; `FormSelect` a labelled select; `FormSegments` a labelled row of a few choices, one picked, with a hint under it; `FormToggle` a checkbox sending yes or no, with a hint under its label; `FormRadios` a named list of choices, one picked, each with a hint under it; `FormArea` a labelled box of a few lines, mono for code.
 * - `FaceChoices` is a named radio group of characters, each drawn from its name with the name under it, the picked one outlined.
 * - `ActionRow` is a row of a card: a title, a muted line under it that wraps, and its actions on the right, shown on hover or focus (always on a narrow screen); `alert` draws its text in the destructive colour, such as a task that keeps failing.
 * - `PaneTabStrip` is a strip under a `PaneHeader` holding `PaneTabLinks` that are too many for the header, scrolling sideways on a narrow screen.
 * - `SidebarTabs` is the sidebar's named segmented control under the search box, holding `SegmentButton`s that switch what the sidebar lists.
 * - `SegmentButton` is one segment of a segmented control, pressed or not, that calls `onPress` with its `value`, with anything after its label, such as a count.
 * - `PanelTabs` is a side panel's named segmented control at the top of its body, staying in sight as the body scrolls.
 * - `PanelStack` is a side panel's padded column of `PanelGroup`s.
 * - `PanelGroup` is a section headed by a small muted label over a `PanelCard`.
 * - `PanelCard` is a raised card of rows in a side panel, a step lighter than the panel.
 * - `PanelRow` is a row in a `PanelCard`: a title, any muted detail under it (on one line, unless it `wraps`), and anything on its right, such as a switch or a button; given a `group`, it is a group by that name.
 * - `PanelLinkRow` is a `PanelRow` that is a link, with anything before its title, such as an avatar.
 * - `PanelItem` is a padded row in a `PanelCard` that holds a control, such as a `SwitchField` or an `AgentField`.
 * - `PanelFooter` is a raised bar stuck to the bottom of a side panel's body, holding its actions, such as Save.
 * - `WhoCard` is a side panel's first card: who it is about, a larger avatar with its name and a muted line under it, and anything on its right, such as a `StatusPill`; given `avatarEdit`, a pencil on the avatar calls its `onEdit` (the profile opens the avatar library), and given `nameEdit`, a pencil beside the name calls its `onEdit`, both shown on hover or focus (always on a narrow screen); given `nameField`, the name is edited in place instead: a line of text where it stands, Enter or the check saving it and Escape or the cross cancelling it, with any error under it.
 * - `StatusPill` is a small rounded state word, green, amber or grey, such as Online.
 * - `HeadingButton` is a plus named by its label that starts something new, such as a channel. It takes focus while `focused`, and calls any `onFocused` whenever it takes focus.
 * - `FooterLink` is an icon link in the footer, a gear or two people (`icon` `people`), named by its `label` (also its tooltip), such as Settings and People & agents, highlighted when open.
 * - `Pane` is the main column (given `onFiles`, a drop zone over all of it, lit while files are dragged over it, that hands files dropped on it to `onFiles` and leaves anything else alone), with a `PaneHeader`, a named `Page` or `ScrollArea`, and anything under it, such as a message box in a `BoxFrame` with its keyboard hint.
 * - `PaneHeader` is a pane's title (a level-1 heading that takes focus from a script, not from Tab), description and any action on its right, such as a `BellToggle`; its title is mono, as a channel's name, unless `sans`.
 * - `Page` is named and scrolls a centred column of `PageSection`s.
 * - `PageSection` is a small muted label, a link to itself focused when `focused` (such as Settings), over a raised card of rows, where anything that isn't a row is padded as one.
 * - `ScrollArea` is named and stays scrolled to the end as what it counts grows, unless scrolled up; given `toEnd`, a button by that name shows while scrolled up and goes back to the end.
 * - `BoxFrame` holds a message box with its keyboard hint.
 * - `SidePanel` is a named column on the pane's right with a close link (without `onFiles` its body under the header scrolls on its own, since the page never does; given `onFiles`, that body is a drop zone as a `Pane`'s, holding its own scrolling list) (the whole width on a narrow screen), focusable by script and by a click on its own background, so its keys still apply there, its title an `ActionMenu`'s target given a `menu`. Given an `edge`, it is as wide as its edge says on a wide screen (never more than 60% of the space beside it), and its left edge is a `PanelEdge`. Given an `action`, an icon button named by its tooltip sits in its header before the links, such as a thread's Close thread. Given `alone`, a link just before its close link (shown only on a wide screen, where it lands focus on follow) goes to the panel on its own or back; while `alone.alone`, the panel fills the space, has no edge, and its back link is the header's first link, otherwise its close link is.
 * - `PanelEdge` is a focusable vertical separator, a line on hover and focus, that a drag or the arrow keys resize (Left widens), Home and End take to its narrowest and widest, and a drag released past its narrowest closes (`onClose`); it isn't shown on a narrow screen.
 * - `ListPane` is the main column of a split view, such as the inbox's (hidden on a narrow screen while `hiddenWhenNarrow`), beside any `ConversationPanel`.
 * - `ConversationPanel` is a named column (given `onFiles`, its body under the header a drop zone as a `Pane`'s) with a `BackLink` arrow (shown only on a narrow screen, where the panel takes the whole width), its detail, its header's `actions` as small buttons and any `open` link, each naming its `Shortcut` in `aria-keyshortcuts` and a tooltip, its `message` being what an identity card's Message does in it (an `IdentityCardComposer`). Given a `title`, its header is titled as a `SidePanel`'s. Given an `edge`, it is as wide as its edge says on a wide screen (never more than 60% of the space beside it), and its left edge is a `PanelEdge`.
 * - `Shortcut` is a control's keys as the keymap names them.
 * - `Toolbar` sits under a `PaneHeader` and holds a `FilterField` and `Chip`s.
 * - `ListArea` is named and scrolls from the top, holding `IdentityRow`s.
 * - `AppShell` is the page around the login view, in the same frame pinned to the visible part as `Workspace`.
 * - `Card` is a shadcn-style card, centred in a scrolling column.
 * - `CardHeader` is the card's title row.
 * - `CardBody` is a padded section under the card's title row.
 */
export {
  AppShell,
  BoxFrame,
  Card,
  CardBody,
  CardHeader,
  HeadingButton,
  NavHeading,
  NavLink,
  NavList,
  NavCard,
  NavCardList,
  NavIdentityLink,
  NavSessionRow,
  NavHostedRow,
  HeadingLink,
  HeadingTools,
  OpenForm,
  FormLine,
  FormSegments,
  FormSelect,
  FormToggle,
  FormArea,
  FaceChoices,
  ActionRow,
  PaneTabStrip,
  TranscriptLine,
  TranscriptList,
  TranscriptStep,
  TranscriptSteps,
  TerminalScreen,
  TerminalKeys,
  PaneTabLinks,
  HeaderPopover,
  PlainComposer,
  FootPopover,
  ContextRing,
  UsageRow,
  FootMenuItem,
  GoalCard,
  ConfirmBar,
  PromptCard,
  PromptDetail,
  PromptFrame,
  FormRadios,
  FieldsForm,
  SidebarTabs,
  SegmentButton,
  PanelTabs,
  PanelStack,
  PanelGroup,
  PanelCard,
  PanelRow,
  PanelLinkRow,
  PanelItem,
  PanelFooter,
  WhoCard,
  StatusPill,
  Pane,
  ListPane,
  ConversationPanel,
  PaneHeader,
  Page,
  PageSection,
  FooterLink,
  SidePanel,
  NavFold,
  ScrollArea,
  Sidebar,
  SidebarBody,
  SidebarFooter,
  Workspace,
  WorkspaceMain,
  WorkspaceColumn,
  StatusBar,
  ListArea,
  Toolbar,
  SidebarSearch,
  ColumnSearch,
} from "./lib/layout.ts";
export type {
  AvatarEditing,
  ComposerImage,
  ComposerImages,
  InboxShown,
  NameEditing,
  InlineEditing,
  NavDrop,
  PanelAction,
  PanelAloneParts,
  PanelEdgeParts,
  PanelIconAction,
  PanelTitling,
  ShortcutLinkParts,
  StepIconName,
} from "./lib/layout.ts";
