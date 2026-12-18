// Single place that decides where the backend API lives.
// Every page loads this file BEFORE any other app script.
//  - Live Server (port 5500) or file://  -> backend on your own machine (localhost:5000)
//  - Anywhere else (Express on Render, or Vercel with the /api rewrite) -> same origin "/api"
// A page can still override it by defining window.API_BASE before this script.
(function () {
  if (window.API_BASE) return;
  var isLocalDev =
    location.protocol === 'file:' ||
    ((location.hostname === 'localhost' || location.hostname === '127.0.0.1') &&
      location.port === '5500');
  window.API_BASE = isLocalDev ? 'http://localhost:5000/api' : '/api';
})();
