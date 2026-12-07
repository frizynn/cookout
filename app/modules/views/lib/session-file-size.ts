const KB = 1024;
const MB = KB * KB;
const DECIMALS = 1;

function sizeText(bytes: number | undefined): string {
  if (typeof bytes !== "number") {
    return "";
  }
  if (bytes < KB) {
    return `${String(bytes)} B`;
  }
  if (bytes < MB) {
    return `${(bytes / KB).toFixed(DECIMALS)} KB`;
  }
  return `${(bytes / MB).toFixed(DECIMALS)} MB`;
}

export { sizeText };
