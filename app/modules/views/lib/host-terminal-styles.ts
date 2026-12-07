const STYLE_CHANGES = { characterData: true, childList: true, subtree: true } as const;
const ARRIVALS = { childList: true, subtree: true } as const;
const LINE = "\n";
const ONE = 1;
const NONE = 0;

class StyleMirror {
  private readonly sheet = new CSSStyleSheet();
  private readonly held: HTMLStyleElement[] = [];
  private readonly root: EventTarget;
  private readonly watch: MutationObserver;
  private readonly arrivals: MutationObserver;
  private copying: Promise<void> = Promise.resolve();

  public constructor(root: EventTarget) {
    this.root = root;
    this.watch = new MutationObserver(this.handleStyleChange);
    this.arrivals = new MutationObserver(this.handleArrival);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, this.sheet];
    if (root instanceof Node) {
      this.arrivals.observe(root, ARRIVALS);
    }
  }

  public readonly stop = (): void => {
    this.arrivals.disconnect();
    this.watch.disconnect();
    const sheets = [...document.adoptedStyleSheets];
    sheets.splice(sheets.indexOf(this.sheet), ONE);
    document.adoptedStyleSheets = sheets;
  };

  private readonly handleStyleChange = (): void => {
    this.copying = this.copiedAfter(this.copying);
  };

  private readonly handleArrival = (): void => {
    if (!(this.root instanceof HTMLElement)) {
      return;
    }
    const arrived = [...this.root.querySelectorAll("style")];
    for (const style of arrived) {
      this.held.push(style);
      this.watch.observe(style, STYLE_CHANGES);
      style.remove();
    }
    if (arrived.length > NONE) {
      this.handleStyleChange();
    }
  };

  private async copiedAfter(previous: Promise<void>): Promise<void> {
    await previous;
    let text = "";
    for (const style of this.held) {
      text += `${style.textContent}${LINE}`;
    }
    await this.sheet.replace(text);
  }
}

function mirroredStyles(root: EventTarget): () => void {
  return new StyleMirror(root).stop;
}

export { mirroredStyles };
