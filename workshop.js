'use strict';

const tenantKey = 'helix-user-group-ii.cmdb.tenant';
const tenantDialog = document.querySelector('#tenant-dialog');
const tenantInput = document.querySelector('#tenant-input');
const tenantError = document.querySelector('#tenant-error');
const tenantButton = document.querySelector('#change-tenant');
const cancelTenant = document.querySelector('#cancel-tenant');
let tenantId = '';

function readTenant(input) {
  const value = input.trim();
  if (/^\d{4}$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    const match = /^helixusergroup(\d{4})-itom-demo\.onbmc\.com$/.exec(url.hostname);
    return match ? match[1] : '';
  } catch {
    return '';
  }
}

function applyTenant(id) {
  tenantId = id;
  const prefix = 'https://helixusergroup' + id;
  const links = {
    helix: prefix + '-itom-demo.onbmc.com',
    cmdb: prefix + '-demo-restapi.onbmc.com/cmdb/index.html#/dashboard',
    automation: prefix + '-demo-is.onbmc.com/helix/index.html#/com.bmc.dsm.asset-automation/'
  };
  document.querySelectorAll('[data-console]').forEach(link => {
    link.href = links[link.dataset.console];
  });
  tenantButton.textContent = 'Tenant ' + id + ' · Cambiar';
  tenantButton.setAttribute('aria-label', 'Cambiar tenant. Tenant actual ' + id);
}

function showTenantDialog() {
  tenantInput.value = tenantId;
  tenantInput.removeAttribute('aria-invalid');
  tenantError.textContent = '';
  cancelTenant.hidden = !tenantId;
  tenantDialog.showModal();
  tenantInput.focus();
  tenantInput.select();
}

tenantButton.addEventListener('click', showTenantDialog);
cancelTenant.addEventListener('click', () => tenantDialog.close());
tenantDialog.addEventListener('cancel', event => {
  if (!tenantId) event.preventDefault();
});
tenantInput.addEventListener('input', () => {
  tenantInput.removeAttribute('aria-invalid');
  tenantError.textContent = '';
});
document.querySelector('#tenant-form').addEventListener('submit', event => {
  event.preventDefault();
  const id = readTenant(tenantInput.value);
  if (!id) {
    tenantError.textContent = 'Usa cuatro cifras o la URL https://helixusergroupNNNN-itom-demo.onbmc.com de tu correo.';
    tenantInput.setAttribute('aria-invalid', 'true');
    tenantInput.focus();
    return;
  }
  applyTenant(id);
  try {
    localStorage.setItem(tenantKey, id);
  } catch {
    document.querySelector('#notice').textContent = 'Tenant activo durante esta visita. El navegador ha bloqueado el guardado local.';
  }
  tenantDialog.close();
  tenantButton.focus({ preventScroll: true });
});

let saved = '';
try { saved = localStorage.getItem(tenantKey) || ''; } catch { /* Local storage may be disabled. */ }
if (/^\d{4}$/.test(saved)) applyTenant(saved);
else showTenantDialog();

const lightbox = document.querySelector('#lightbox');
const fullImage = document.querySelector('#full-image');
document.querySelectorAll('.capture').forEach(button => {
  const thumb = button.querySelector('img');
  button.setAttribute('aria-label', 'Ampliar captura. ' + thumb.alt);
  button.addEventListener('click', () => {
    fullImage.src = thumb.src;
    fullImage.alt = thumb.alt;
    lightbox.showModal();
  });
});
document.querySelector('#close-lightbox').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => {
  if (event.target !== lightbox) return;
  const bounds = lightbox.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) lightbox.close();
});

const index = document.querySelector('#mobile-index');
const narrow = matchMedia('(max-width: 900px)');
function sizeIndex() { index.open = !narrow.matches; }
sizeIndex();
narrow.addEventListener('change', sizeIndex);
const anchors = [...index.querySelectorAll('nav a')];
const chapters = anchors.map(link => document.querySelector(link.hash));
index.addEventListener('click', event => {
  if (narrow.matches && event.target.closest('nav a')) index.open = false;
});

const progress = document.querySelector('#reading-progress');
let framePending = false;
function updateReading() {
  framePending = false;
  const total = document.documentElement.scrollHeight - innerHeight;
  const completed = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
  progress.style.width = (completed * 100) + '%';
  let active = 0;
  chapters.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 110) active = i;
  });
  if (completed >= .999) active = chapters.length - 1;
  anchors.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function requestReadingUpdate() {
  if (!framePending) {
    framePending = true;
    requestAnimationFrame(updateReading);
  }
}
addEventListener('scroll', requestReadingUpdate, { passive: true });
addEventListener('resize', requestReadingUpdate);
new ResizeObserver(requestReadingUpdate).observe(document.querySelector('main'));
updateReading();
