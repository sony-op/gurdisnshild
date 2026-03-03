// content.js
// DOM freeze logic for Aegis Web Protection

window.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'AEGIS_BLOCK') {
    document.documentElement.innerHTML = '<h1>Blocked by Aegis AI</h1>';
    document.documentElement.style.background = '#111';
    document.documentElement.style.color = '#fff';
  }
});
