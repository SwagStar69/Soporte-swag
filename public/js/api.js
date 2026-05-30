// Cliente API + helpers compartidos
const API = {
  async req(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...opts,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    if (res.status === 401 && !location.pathname.endsWith('login.html')) {
      location.href = '/login.html';
      return;
    }
    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('json') ? await res.json() : await res.text();
    if (!res.ok) {
      const msg = typeof data === 'string'
        ? (data.includes('Cannot PUT') || data.includes('Cannot POST')
          ? 'El servidor no tiene la ruta actualizada. Reinicia con: npm start'
          : data.slice(0, 120))
        : (data && data.error);
      throw new Error(msg || `Error ${res.status}`);
    }
    return data;
  },
  get(u)        { return this.req(u); },
  post(u, b)    { return this.req(u, { method:'POST', body:b }); },
  put(u, b)     { return this.req(u, { method:'PUT',  body:b }); },
  del(u)        { return this.req(u, { method:'DELETE' }); }
};

async function doLogout() {
  if (!confirm('¿Desea cerrar sesión?')) return;
  await API.post('/api/auth/logout', {});
  location.href = '/login.html';
}

async function loadShell(active) {
  let user;
  try { user = await API.get('/api/auth/me'); }
  catch { location.href = '/login.html'; return; }

  const isClient = user.rol === 'CLIENTE';
  const clientAllowed = ['tickets.html', 'perfil.html'];
  if (isClient && !clientAllowed.includes(active)) {
    location.href = '/tickets.html';
    return;
  }

  const nav = isClient ? [
    { href:'tickets.html', label:'Tickets', show:true }
  ] : [
    { href:'dashboard.html', label:'Dashboard',          show:true },
    { href:'activos.html',   label:'Gestion De Activos', show:true },
    { href:'tickets.html',   label:'Tickets',            show:true },
    { href:'usuarios.html',  label:'Usuarios',           show: user.rol === 'ADMINISTRADOR' },
    { href:'reportes.html',  label:'Reportes',           show: user.rol === 'ADMINISTRADOR' }
  ];
  const links = nav.filter(n => n.show)
    .map(n => `<a href="${n.href}" class="${active===n.href?'active':''}">${n.label}</a>`).join('');

  const bar = document.createElement('div');
  bar.className = 'topbar';
  bar.innerHTML = `
    <span class="brand">Soporte swag</span>
    <nav>${links}</nav>
    <div class="icons">
      <a href="perfil.html" title="Perfil">👤</a>
      <button type="button" id="logoutBtn" class="btn-logout">Cerrar Sesión</button>
    </div>`;
  document.body.prepend(bar);
  document.getElementById('logoutBtn').onclick = doLogout;
  window.__user = user;
  return user;
}

function badgeFor(estado) {
  const k = (estado || '').toLowerCase();
  if (k === 'aprobado')    return '<span class="badge resuelto">Resuelto</span>';
  if (k === 'en proceso')  return '<span class="badge proceso">En proceso</span>';
  if (k === 'cancelado')   return '<span class="badge cancelado">Cancelado</span>';
  return '<span class="badge pendiente">Pendiente</span>';
}

function fmtDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('es-ES', { day:'2-digit', month:'2-digit', year:'numeric' });
}
