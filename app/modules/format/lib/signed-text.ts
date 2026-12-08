const SIGNED_START = "[cookout · ";
const SIGNED_END = "]";
const SIGNED = /^\[cookout · [^\]\n]{1,120}\] ?/u;

interface Signed {
  readonly signer: string | null;
  readonly text: string;
}

function signedOf(text: string): Signed {
  const found = SIGNED.exec(text);
  if (found === null) {
    return { signer: null, text };
  }
  const [whole] = found;
  const signer = whole.trimEnd().slice(SIGNED_START.length, -SIGNED_END.length);
  return { signer, text: text.slice(whole.length) };
}

export { type Signed, signedOf };
