const path = window.location.pathname.replace(/\/+$/, '') || '/';

if (
  path === '/giangsinh' ||
  path === '/giangxinh' ||
  path === '/noel' ||
  path === '/giangsinh/qr' ||
  path === '/giangxinh/qr'
) {
  const mode = path.endsWith('/qr') ? 'qr' : 'wish';
  import('./christmas.js').then(({ initChristmasApp }) => initChristmasApp(mode));
} else if (path === '/lixi' || path.startsWith('/lixi/')) {
  const parts = path.split('/').filter(Boolean);
  let view = 'play';
  let pathFundId = '';
  if (parts.length === 2 && parts[1] === 'admin') {
    view = 'admin';
  } else if (parts.length === 2) {
    pathFundId = parts[1];
  } else if (parts.length >= 3 && parts[2] === 'admin') {
    view = 'admin';
    pathFundId = parts[1];
  }
  const queryFundId = new URLSearchParams(window.location.search).get('quy') || '';
  const hasExplicitFund = Boolean(queryFundId || pathFundId);
  const fundId = (queryFundId || pathFundId || 'mac-dinh').trim().toLowerCase();
  import('./lixi.js').then(({ initLixiApp }) => initLixiApp({ view, fundId, hasExplicitFund }));
} else if (path === '/longtieng') {
  import('./longtieng.js').then(({ initLongTiengApp }) => initLongTiengApp());
} else if (path === '/admin') {
  import('./admin.js').then(({ initAdminApp }) => initAdminApp());
} else if (path === '/tuchua') {
  import('./main.js');
} else {
  import('./portal.js').then(({ initPortalApp }) => initPortalApp());
}
