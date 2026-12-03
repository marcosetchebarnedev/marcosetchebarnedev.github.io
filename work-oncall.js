const oncallGraph = document.querySelector(".oncall-figure");

if (oncallGraph && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observeGraph = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) oncallGraph.classList.remove("is-tracing");
      else if (entry.intersectionRatio >= 0.58) oncallGraph.classList.add("is-tracing");
    }
  }, { rootMargin: "-68px 0px 0px", threshold: [0, 0.58] });

  observeGraph.observe(oncallGraph);
}
