// Copy buttons: <button class="copy" data-copy="#id"> copies the text of the element it points to.
let liveRegion;
function announce(message) {
  if (!liveRegion) {
    liveRegion = document.createElement("span");
    liveRegion.className = "sr-only";
    liveRegion.setAttribute("role", "status");
    liveRegion.setAttribute("aria-live", "polite");
    document.body.append(liveRegion);
  }
  liveRegion.textContent = "";
  requestAnimationFrame(() => {
    liveRegion.textContent = message;
  });
}

for (const button of document.querySelectorAll("button.copy[data-copy], button.copy[data-copy-text]")) {
  const label = button.textContent;
  let timer;
  button.addEventListener("click", async () => {
    const source = button.dataset.copy ? document.querySelector(button.dataset.copy) : null;
    const text = button.dataset.copyText ?? source?.textContent.trim();
    if (!text) return;
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
      button.dataset.copied = "";
      announce(button.dataset.copyText ? "Agent setup prompt copied to clipboard" : "Command copied to clipboard");
    } catch {
      if (source) {
        button.textContent = "Press Ctrl+C";
        getSelection()?.selectAllChildren(source);
        announce("Command selected. Press Control C to copy");
      } else {
        window.prompt("Copy this prompt:", text);
        announce("Copy the prompt from the dialog");
      }
    }
    timer = setTimeout(() => {
      button.textContent = label;
      delete button.dataset.copied;
    }, 1600);
  });
}
