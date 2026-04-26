document.addEventListener("DOMContentLoaded", function () {
  const counters = Array.from(document.querySelectorAll("[data-count]"));

  if (!counters.length || !("IntersectionObserver" in window)) {
    counters.forEach(function (counter) {
      counter.textContent = counter.dataset.count;
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }

        const counter = entry.target;
        const target = Number(counter.dataset.count);
        const suffix = counter.dataset.suffix || "";
        const duration = 900;
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          counter.textContent = Math.round(target * progress) + suffix;
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        }

        requestAnimationFrame(tick);
        observer.unobserve(counter);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach(function (counter) {
    observer.observe(counter);
  });
});
