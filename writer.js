// Points the download links at the newest release and offers the right file for this computer.
// Without JavaScript, or if GitHub can't be reached, every link goes to the release page instead.
const API = "https://api.github.com/repos/lexiq-oss/writer/releases/latest";

async function latest() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("release") || "null");
    if (saved && Date.now() - saved.at < 10 * 60 * 1000) return saved;
  } catch {}
  const res = await fetch(API, { headers: { accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const r = await res.json();
  const release = { at: Date.now(), version: r.tag_name.replace(/^v/, ""), date: r.published_at, files: r.assets.map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size })) };
  try { sessionStorage.setItem("release", JSON.stringify(release)); } catch {}
  return release;
}

/** The file suffix for this computer, or null when it can't be told. Browsers report every Mac as Intel, so ask for the chip. */
async function mine() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|Android|Mobile/.test(ua)) return null;
  if (/Mac/.test(ua)) {
    if (navigator.maxTouchPoints > 1) return null;
    const chip = await navigator.userAgentData?.getHighEntropyValues(["architecture"]).catch(() => null);
    return chip?.architecture === "x86" ? "-x64.dmg" : chip?.architecture === "arm" ? "-arm64.dmg" : null;
  }
  if (/Windows/.test(ua)) return "-windows-x64.exe";
  return /Ubuntu|Debian/.test(ua) ? "-linux-amd64.deb" : null;
}

const links = [...document.querySelectorAll("[data-file]")];
Promise.all([latest(), mine()]).then(([release, own]) => {
  for (const link of links) {
    const suffix = link.dataset.file;
    const file = release.files.find((f) => f.name === `lexiq-writer-${release.version}${suffix}`);
    if (!file) continue;
    link.href = file.url;
    link.querySelector(".size").textContent = `${Math.round(file.size / 1e6)} MB`;
    if (suffix !== own) continue;
    link.classList.add("yours");
    const get = document.getElementById("get");
    get.href = file.url;
    get.textContent = `Download for ${own.endsWith(".dmg") ? "Mac" : own.endsWith(".exe") ? "Windows" : "Linux"}`;
  }
  const date = new Date(release.date).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });
  document.getElementById("version").textContent = `Version ${release.version}, released ${date}. Free for Mac, Windows and Linux.`;
}).catch(() => {});

// The nib in the mark follows the pointer.
const pupil = document.getElementById("pupil");
const mark = pupil.closest("svg");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  addEventListener("pointermove", (e) => {
    const box = mark.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const dx = e.clientX - (box.left + box.width * .39), dy = e.clientY - (box.top + box.height * .39);
    const reach = Math.min(16, Math.hypot(dx, dy) / 12), angle = Math.atan2(dy, dx);
    pupil.setAttribute("transform", `translate(${Math.cos(angle) * reach} ${Math.sin(angle) * reach})`);
  }, { passive: true });
}
