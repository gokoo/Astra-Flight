export function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 15000);
}
export function saveText(str: string, name: string, mime = 'text/plain;charset=UTF-8') {
  saveFile(new Blob([str], { type: mime }), name);
}
export function saveCanvas(node: HTMLCanvasElement, filename: string) {
  return new Promise<void>((resolve, reject) => {
    node.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Image unavailable'));
        return;
      }
      saveFile(blob, filename);
      resolve();
    }, 'image/png');
  });
}
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.style.cssText = 'position:fixed;left:-9999px;opacity:0;pointer-events:none';
    document.body.appendChild(helper);
    helper.focus();
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {}
    helper.remove();
    return copied;
  }
}
