function isLink(target: EventTarget): boolean {
  return target instanceof Element && target.closest("a") !== null;
}

export { isLink };
