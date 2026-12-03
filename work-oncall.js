const oncallGraph = document.querySelector(".oncall-figure");

if (oncallGraph && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observeGraph = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.45)) {
      oncallGraph.classList.add("is-tracing");
      observeGraph.disconnect();
    }
  }, { threshold: 0.45 });

  observeGraph.observe(oncallGraph);
}
