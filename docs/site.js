// Solar Atlas site behaviour: live atlas on demand, film chapters, checksum copy.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // Live atlas: load the 2 MB WebGL page only when asked.
  const plate = document.getElementById("live-plate");
  const launch = document.getElementById("launch-atlas");
  if (plate && launch) {
    launch.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.src = "./atlas/index.html";
      frame.title = "Solar Atlas live 3D observatory";
      frame.loading = "eager";
      frame.allow = "fullscreen";
      plate.querySelector(".plate-frame").append(frame);
      plate.classList.add("is-live");
      frame.addEventListener("load", () => frame.focus(), { once: true });
    }, { once: true });
  }

  // Film chapters: seek on click, track the current chapter.
  const video = document.getElementById("film-video");
  const buttons = [...document.querySelectorAll("#chapters button")];
  if (video && buttons.length) {
    const starts = buttons.map((b) => Number(b.dataset.t));
    const mark = () => {
      let index = 0;
      starts.forEach((t, i) => { if (video.currentTime + 0.05 >= t) index = i; });
      buttons.forEach((b, i) => b.setAttribute("aria-current", String(i === index)));
    };
    buttons.forEach((button) => button.addEventListener("click", () => {
      const t = Number(button.dataset.t);
      video.currentTime = t; // exact seek; the web encode has a keyframe every 0.5 s
      video.play().catch(() => {});
      mark();
    }));
    video.addEventListener("timeupdate", mark);
    video.addEventListener("seeked", mark);
    mark();
  }

  // Copy checksum.
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = document.getElementById(button.dataset.copy).textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = "Copied";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(document.getElementById(button.dataset.copy));
        getSelection().removeAllRanges(); getSelection().addRange(range);
        button.textContent = "Selected";
      }
      setTimeout(() => { button.textContent = "Copy"; }, 1800);
    });
  });
})();
