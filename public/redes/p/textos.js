// Botones "Copiar" de la página de textos para redes.
/* global document, navigator, setTimeout */
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-copy]');
  if (!b) return;
  const t = document.getElementById(b.dataset.copy);
  try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
  const label = b.textContent;
  b.textContent = '¡Copiado!'; b.classList.add('ok');
  setTimeout(() => { b.textContent = label; b.classList.remove('ok'); }, 2000);
});
