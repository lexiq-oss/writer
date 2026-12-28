// Adds a copy button to each block of code.
const icon = (d) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
for (const block of document.querySelectorAll(".code")) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  button.setAttribute("aria-label", "Copy code");
  button.innerHTML = icon(`<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`) + icon(`<path d="M20 6 9 17l-5-5"/>`);
  button.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(block.querySelector("code").textContent); } catch { return; }
    button.classList.add("done");
    button.setAttribute("aria-label", "Copied");
    setTimeout(() => { button.classList.remove("done"); button.setAttribute("aria-label", "Copy code"); }, 1600);
  });
  block.append(button);
}

// Marks the section being read in the list on the right.
const items = [...document.querySelectorAll(".here a")];
const heads = items.map((a) => document.getElementById(a.hash.slice(1)));
function mark() {
  let at = 0;
  heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) at = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) at = heads.length - 1;
  items.forEach((a, i) => a.classList.toggle("on", i === at));
}
if (items.length) { mark(); addEventListener("scroll", mark, { passive: true }); }
