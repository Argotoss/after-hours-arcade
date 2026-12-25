// Only restore filters, never navigate to a supplied URL.
(() => {
  const home = document.querySelector('a[href="../../index.html"]');
  const previous = new URLSearchParams(location.hash.slice(1)).get('shelf');
  if (home && previous) home.hash = new URLSearchParams(previous).toString();
})();
