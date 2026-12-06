/* Opt in on loopback, or use the dedicated HTTPS pilot build. */
(function () {
  const url = new URL(window.location.href);
  if (url.protocol === 'https:' && document.documentElement.dataset.nullHosted === 'true') {
    document.documentElement.dataset.localApi = 'enabled';
    return;
  }
  if (url.searchParams.get('api') !== '1') return;
  const loopback = url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname);
  document.documentElement.dataset.localApi = loopback ? 'enabled' : 'blocked';
})();
