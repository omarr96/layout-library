(function () {
  var run = function () {
var me = document.currentScript;
var ids = ((me && me.getAttribute('data-popups')) || '').split(',').filter(Boolean);
var page = location.pathname;
function shown(el) {
    if (el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
    if (el.tagName === 'DIALOG' && !el.open) return false;
    if (el.checkVisibility) return el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    var r = el.getBoundingClientRect();
    var cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0';
  }
var CLOSE = /close|dismiss|no thanks|not now|later|cancel/i;
function isClose(t) {
    if (t.hasAttribute('data-close') || t.hasAttribute('data-dismiss')) return true;
    var words = (t.getAttribute('aria-label') || '') + ' ' + (t.getAttribute('title') || '') + ' ' + (t.className && t.className.baseVal === undefined ? t.className : '');
    if (CLOSE.test(words)) return true;
    var text = (t.textContent || '').trim();
    return text === '×' || text === '✕' || text === 'x' || text === 'X' || CLOSE.test(text);
  }
var watch = [];
if (!watch.length) return;
var timer = 0;
var opts = { attributes: true, attributeFilter: ['hidden', 'open', 'class', 'style', 'aria-hidden'] };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
