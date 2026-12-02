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

for (const button of document.querySelectorAll("button.copy[data-copy]")) {
  const label = button.textContent;
  let timer;
  button.addEventListener("click", async () => {
    const source = document.querySelector(button.dataset.copy);
    if (!source) return;
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      button.textContent = "Copied";
      button.dataset.copied = "";
      announce("Command copied to clipboard");
    } catch {
      button.textContent = "Press Ctrl+C";
      getSelection()?.selectAllChildren(source);
      announce("Command selected. Press Control C to copy");
    }
    timer = setTimeout(() => {
      button.textContent = label;
      delete button.dataset.copied;
    }, 1600);
  });
}
