// Only animate visible rows, respecting the visitor's reduced-motion preference.
const rows = document.querySelectorAll(".examples");
const visible = new Set();
const viewer = document.querySelector("#viewer");
const player = viewer.querySelector("video");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function play(video) {
  video.muted = true;
  video.play().catch(() => {
    // The link still opens the full player when autoplay is unavailable.
  });
}

function updatePlayback() {
  for (const row of rows) {
    const active = visible.has(row) && !motion.matches && !document.hidden && !viewer.open;
    for (const video of row.querySelectorAll("video")) {
      if (active && video.paused) play(video);
      if (!active && !video.paused) video.pause();
    }
  }
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  updatePlayback();
});
rows.forEach(row => observer.observe(row));
motion.addEventListener("change", updatePlayback);
document.addEventListener("visibilitychange", updatePlayback);
updatePlayback();

// Only the REEL examples share a timeline. Keep all three views at the same pose.
const [route, ...predictions] = document.querySelectorAll("#reel video");
route.addEventListener("timeupdate", () => {
  if (route.paused) return;
  for (const video of predictions) {
    if (video.readyState >= 2 && !video.seeking && Math.abs(route.currentTime - video.currentTime) > 0.12) {
      video.currentTime = route.currentTime;
    }
  }
});

for (const link of document.querySelectorAll(".examples figure > a")) {
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewer.querySelector("h2").textContent = link.nextElementSibling.textContent;
    player.src = link.href;
    player.setAttribute("aria-label", link.querySelector("video").getAttribute("aria-label"));
    viewer.showModal();
    updatePlayback();
    play(player);
  });
}
viewer.querySelector("button").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => {
  player.pause();
  player.removeAttribute("src");
  player.load();
  updatePlayback();
});
