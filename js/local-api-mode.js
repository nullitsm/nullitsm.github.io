/* Explicitly opt in on a loopback origin. Never point the demo at an API. */
(function () {
  const url = new URL(window.location.href);
  if (url.searchParams.get('api') !== '1') return;
  const loopback = url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname);
  document.documentElement.dataset.localApi = loopback ? 'enabled' : 'blocked';
})();
