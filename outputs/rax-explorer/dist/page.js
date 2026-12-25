(() => {
  const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash));
  let framePending = false;
  function trackChapter() {
    framePending = false;
    const nearHeader = document.querySelector('.mast').getBoundingClientRect().bottom + 42;
    const active = [...sections].reverse().find(section => section.getBoundingClientRect().top <= nearHeader) || sections[0];
    links.forEach((link, index) => {
      if (sections[index] === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleUpdate() {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(trackChapter);
    }
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  trackChapter();
  document.querySelectorAll('[data-result]').forEach(link => {
    link.addEventListener('click', () => {
      document.getElementById('rxr-tab-' + link.dataset.result)?.click();
    });
  });
  const dialog = document.getElementById('guide-dialog');
  const article = dialog.querySelector('.manual-content');
  let opener;
  function moveTo(anchor) {
    const target = anchor && document.getElementById('guide-' + anchor);
    if (!target) { article.scrollTop = 0; return; }
    article.scrollTop += target.getBoundingClientRect().top - article.getBoundingClientRect().top - 10;
  }
  document.querySelectorAll('[data-manual]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      dialog.showModal();
      document.body.classList.add('dialog-shown');
      moveTo(button.dataset.manual);
    });
  });
  document.getElementById('close-guide').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-shown');
    if (opener) opener.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
  });
  article.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#guide-"]');
    if (!link) return;
    event.preventDefault();
    moveTo(link.hash.slice('#guide-'.length));
  });
})();
