/** Shared clipboard fallback: the temporary textarea is never a visible control. */
export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const input = document.createElement("textarea");
  const focused = document.activeElement as HTMLElement | null;
  input.value = text;
  input.style.cssText = "position:fixed;opacity:0;pointer-events:none";
  document.body.append(input);
  try {
    input.select();
    if (!document.execCommand("copy")) throw new Error("复制失败");
  } finally {
    input.remove();
    focused?.focus();
  }
}
