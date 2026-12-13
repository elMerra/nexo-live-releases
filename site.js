// NEXO Live · página de descargas.
// Los enlaces del HTML apuntan directamente a los archivos de STATIC_VERSION y funcionan sin JavaScript
// ni API. Si la API pública de GitHub responde (sin credenciales), se sustituyen por los de la última
// release, solo si cada URL pertenece a las descargas de este repositorio y termina en el nombre del archivo.
(() => {
  'use strict';
  const REPO = 'elMerra/nexo-live-releases';
  // Versión de los enlaces escritos en el HTML: actualizarlos junto con esta constante en cada release.
  const STATIC_VERSION = '1.4.0';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const status = $('#version');
  const primary = $('#primary');
  const primaryLabel = $('#primary-label');

  // Sistema del visitante (orientativo): su tarjeta pasa a ser la primera y el botón principal la descarga.
  const ua = navigator.userAgent || '';
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const os = mobile ? '' : /Mac/i.test(ua) ? 'mac' : /Windows/i.test(ua) ? 'windows' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : '';
  const card = os && $('[data-os="' + os + '"]');
  if (card) {
    card.classList.add('recommended');
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = 'Tu sistema';
    $('h3', card).appendChild(tag);
    card.parentNode.prepend(card);
  }
  if (mobile) $('#mobile-note').hidden = false;

  const patterns = {
    mac: /^NEXO-Live-\d+\.\d+\.\d+-arm64(?:-sin-firma)?\.dmg$/,
    windows: /^NEXO-Live-\d+\.\d+\.\d+-windows-x64(?:-sin-firma)?\.exe$/,
    winzip: /^NEXO-Live-\d+\.\d+\.\d+-windows-x64(?:-sin-firma)?\.zip$/,
    appimage: /^NEXO-Live-\d+\.\d+\.\d+-linux-x86_64\.AppImage$/,
    deb: /^NEXO-Live-\d+\.\d+\.\d+-linux-amd64\.deb$/,
    sums: /^SHA256SUMS-\d+\.\d+\.\d+\.txt$/
  };
  const labels = { mac: 'Descargar para Mac', windows: 'Descargar para Windows', appimage: 'Descargar para Linux' };
  const primaryKey = os === 'linux' ? 'appimage' : os;

  // Compara la URL normalizada, no el texto: solo descargas de releases de este repositorio que terminan en el archivo.
  function isOwnDownload(value, name) {
    try {
      const u = new URL(value);
      return u.origin === 'https://github.com' && u.pathname.startsWith('/' + REPO + '/releases/download/') && u.pathname.endsWith('/' + name) && !u.search && !u.hash;
    } catch { return false; }
  }
  const mb = bytes => (bytes / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 0 }) + ' MB';
  // Solo archivos de la versión de la etiqueta: el número del nombre debe coincidir con ella.
  const pick = (assets, re, version) => assets
    .filter(a => a && typeof a.name === 'string' && re.test(a.name) && /(\d+\.\d+\.\d+)/.exec(a.name)[1] === version && isOwnDownload(a.browser_download_url, a.name))
    .sort((a, b) => Number(a.name.includes('-sin-firma')) - Number(b.name.includes('-sin-firma')))[0]; // firmado primero

  function setPrimary(href, key, version) {
    primary.href = href;
    primary.setAttribute('download', '');
    primaryLabel.textContent = labels[key] + ' · ' + version;
  }
  function unavailable(link) {
    link.removeAttribute('href');
    link.removeAttribute('download');
    link.setAttribute('aria-disabled', 'true');
    link.setAttribute('role', 'link');
    link.textContent = link.textContent.replace(/^Descargar/, 'Aún no disponible:').replace('para ', '');
  }

  // Sin API, el botón principal ya descarga el archivo directo de STATIC_VERSION.
  const staticLink = primaryKey && $('[data-asset="' + primaryKey + '"]');
  if (staticLink && staticLink.href) setPrimary(staticLink.href, primaryKey, STATIC_VERSION);

  // Notas de la release como texto: los nodos se crean uno a uno con textContent, nunca con innerHTML.
  function appendInline(parent, text) {
    // **negrita**, `código` y [texto](url) → solo el texto; el resto se muestra tal cual.
    const clean = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    for (const part of clean.split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
      if (!part) continue;
      if (/^\*\*[^*]+\*\*$/.test(part)) { const b = document.createElement('strong'); b.textContent = part.slice(2, -2); parent.appendChild(b); }
      else if (/^`[^`]+`$/.test(part)) { const c = document.createElement('code'); c.textContent = part.slice(1, -1); parent.appendChild(c); }
      else parent.appendChild(document.createTextNode(part.replace(/\*/g, '')));
    }
  }
  function renderNotes(body, target) {
    const lines = String(body).slice(0, 8000).replace(/\r/g, '').split('\n');
    let list = null;
    let count = 0;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { list = null; continue; }
      if (++count > 80) break;
      const heading = line.match(/^#{1,6}\s+(.+)$/) || line.match(/^\*\*([^*]+)\*\*$/);
      const item = line.match(/^[-*]\s+(.+)$/);
      if (heading) { const h = document.createElement('h4'); h.textContent = heading[1].replace(/[*`#]/g, ''); target.appendChild(h); list = null; }
      else if (item) {
        if (!list) { list = document.createElement('ul'); target.appendChild(list); }
        const li = document.createElement('li'); appendInline(li, item[1]); list.appendChild(li);
      } else { const p = document.createElement('p'); appendInline(p, line); target.appendChild(p); list = null; }
    }
    return count > 0;
  }

  fetch('https://api.github.com/repos/' + REPO + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' }, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then(release => {
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const tag = String(release.tag_name || '').replace(/^v/, '');
      const valid = /^\d+\.\d+\.\d+$/.test(tag);
      const version = valid ? tag : STATIC_VERSION;
      const published = release.published_at ? new Date(release.published_at) : null;
      const date = published && !Number.isNaN(published.getTime()) ? published.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
      status.textContent = valid ? 'Última versión: ' + version + (date ? ' · publicada el ' + date : '') : 'Versión ' + STATIC_VERSION + '. Puede haber una más reciente en GitHub.';
      if (valid) for (const el of $$('[data-version]')) el.textContent = version;
      const sizes = { mac: [], windows: [], linux: [] };
      const older = new Set();
      for (const [key, re] of Object.entries(patterns)) {
        const links = $$('[data-asset="' + key + '"]');
        const asset = valid ? pick(assets, re, version) : null;
        if (!asset) {
          // La última release no trae este archivo: el enlace directo de STATIC_VERSION sigue valiendo
          // si es otra versión; si es la misma, el archivo no existe.
          if (!valid) continue;
          if (key === 'sums') {
            // Sin sumas de esta versión, las de STATIC_VERSION no sirven: llevar a la página de la release.
            if (version !== STATIC_VERSION) for (const link of links) { link.href = 'https://github.com/' + REPO + '/releases/tag/v' + version; link.removeAttribute('download'); }
            continue;
          }
          if (version === STATIC_VERSION) { for (const link of links) if (link.hasAttribute('href')) unavailable(link); }
          else older.add(key);
          continue;
        }
        for (const link of links) {
          link.removeAttribute('aria-disabled');
          link.removeAttribute('role');
          link.href = asset.browser_download_url;
          if (key !== 'sums') link.setAttribute('download', '');
        }
        if (key === 'sums') continue;
        const group = key === 'appimage' || key === 'deb' ? 'linux' : key === 'winzip' ? 'windows' : key;
        const size = Number(asset.size);
        if (size > 0) sizes[group].push((key === 'deb' ? '.deb ' : key === 'appimage' ? 'AppImage ' : key === 'winzip' ? '.zip ' : key === 'windows' ? '.exe ' : '.dmg ') + mb(size));
        if (key === primaryKey) setPrimary(asset.browser_download_url, key, version);
      }
      for (const [group, list] of Object.entries(sizes)) if (list.length) $('[data-size="' + group + '"]').textContent = 'Tamaño: ' + list.join(' · ');
      // Archivos que la última release no incluye: se mantiene el enlace directo a la versión anterior.
      const groupOf = key => key === 'appimage' || key === 'deb' ? 'linux' : key === 'winzip' ? 'windows' : key;
      for (const group of new Set(Array.from(older, groupOf))) {
        const el = $('[data-size="' + group + '"]');
        el.textContent = (el.textContent ? el.textContent + ' · ' : '') + 'La ' + version + ' aún no incluye ' + (group === 'linux' ? 'algún paquete' : 'este archivo') + ': el enlace descarga la ' + STATIC_VERSION + '.';
      }

      const notes = $('#remote-notes');
      const body = $('.body', notes);
      if (valid && typeof release.body === 'string' && renderNotes(release.body, body)) {
        $('#remote-notes-version').textContent = version;
        notes.hidden = false;
      }
    })
    .catch(() => {
      // Los enlaces estáticos apuntan a los archivos de STATIC_VERSION: las descargas siguen funcionando.
      status.textContent = 'Versión ' + STATIC_VERSION + '. Si hay otra más reciente, aparece en la página de versiones de GitHub.';
    });
})();

// Los enlaces a una pregunta concreta (p. ej. #verificar) la abren.
(() => {
  const openTarget = () => {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = id && document.getElementById(id);
    if (target && target.tagName === 'DETAILS') target.open = true;
  };
  window.addEventListener('hashchange', openTarget);
  openTarget();
})();
