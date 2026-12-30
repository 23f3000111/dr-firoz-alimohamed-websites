/* Runs before the first paint. The "js" class lets the stylesheet hide things for the
   opening animations. If main.js fails, or has not arrived within four seconds, the class
   goes again and the whole page simply shows. */
(function () {
  var root = document.documentElement;
  function check() { if (!window.siteReady) root.classList.remove('js'); }
  root.classList.add('js');
  document.addEventListener('DOMContentLoaded', check);
  setTimeout(check, 4000);
})();
