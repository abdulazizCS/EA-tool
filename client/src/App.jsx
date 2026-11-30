import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useI18n } from './lib/i18n.jsx';
import { useSession } from './lib/session.jsx';
import { api } from './lib/api.js';
import { Icon, Spinner } from './components/ui.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Explorer from './pages/Explorer.jsx';
import ComponentDetail from './pages/ComponentDetail.jsx';
import Landscape from './pages/Landscape.jsx';
import Matrix from './pages/Matrix.jsx';
import Impact from './pages/Impact.jsx';
import Views from './pages/Views.jsx';
import Cycle from './pages/Cycle.jsx';
import Principles from './pages/Principles.jsx';
import RegisterPage from './components/RegisterPage.jsx';
import Roadmap from './pages/Roadmap.jsx';
import Gaps from './pages/Gaps.jsx';
import ReferenceModels from './pages/ReferenceModels.jsx';
import Changes from './pages/Changes.jsx';
import ChangeDetail from './pages/ChangeDetail.jsx';
import Requests from './pages/Requests.jsx';
import Committee from './pages/Committee.jsx';
import Audit from './pages/Audit.jsx';
import Assessment from './pages/Assessment.jsx';
import Metamodel from './pages/Metamodel.jsx';
import Users from './pages/Users.jsx';
import Settings from './pages/Settings.jsx';
import Account from './pages/Account.jsx';

const NAV = [
  { group: 'nav.overview', items: [{ to: '/', icon: 'dashboard', label: 'nav.dashboard', end: true }] },
  { group: 'nav.repository', items: [
    { to: '/repository', icon: 'repo', label: 'nav.explorer' },
    { to: '/landscape', icon: 'layers', label: 'nav.landscape' },
    { to: '/views', icon: 'eye', label: 'nav.views' },
    { to: '/matrix', icon: 'grid', label: 'nav.matrix' },
    { to: '/impact', icon: 'impact', label: 'nav.impact' },
  ] },
  { group: 'nav.methodology', items: [
    { to: '/cycle', icon: 'cycle', label: 'nav.cycle' },
    { to: '/principles', icon: 'compass', label: 'nav.principles' },
    { to: '/requirements', icon: 'clipboard', label: 'nav.requirements' },
    { to: '/gaps', icon: 'split', label: 'nav.gaps' },
    { to: '/roadmap', icon: 'flag', label: 'nav.roadmap' },
    { to: '/reference-models', icon: 'book', label: 'nav.referenceModels' },
  ] },
  { group: 'nav.governance', items: [
    { to: '/governance/changes', icon: 'git', label: 'nav.changes', badge: 'pending' },
    { to: '/governance/requests', icon: 'inbox', label: 'nav.requests' },
    { to: '/governance/committee', icon: 'users', label: 'nav.committee' },
    { to: '/governance/audit', icon: 'history', label: 'nav.audit' },
  ] },
  { group: 'nav.compliance', items: [
    { to: '/compliance/assessment', icon: 'award', label: 'nav.assessment' },
    { to: '/compliance/qiyas', icon: 'file', label: 'nav.qiyas' },
  ] },
  { group: 'nav.administration', items: [
    { to: '/admin/metamodel', icon: 'model', label: 'nav.metamodel' },
    { to: '/admin/users', icon: 'users', label: 'nav.users', admin: true },
    { to: '/admin/settings', icon: 'settings', label: 'nav.settings', admin: true },
  ] },
];

function useTheme() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('ea_theme') || 'light'; } catch { return 'light'; } });
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('ea_theme', theme); } catch { /* ignore */ } }, [theme]);
  return [theme, setTheme];
}

function Notifications() {
  const { t, L, datetime } = useI18n();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const nav = useNavigate();
  const load = () => api.get('/notifications').then(setItems).catch(() => {});
  useEffect(() => { load(); const i = setInterval(load, 60000); return () => clearInterval(i); }, []);
  const unread = items.filter((i) => !i.read).length;
  return (
    <div className="dropdown" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button className="icon-btn" onClick={() => { setOpen(!open); if (!open && unread) api.post('/notifications/read').then(load); }} aria-label={t('top.notifications')}>
        <Icon name="bell" />{unread > 0 && <span className="dot">{unread}</span>}
      </button>
      {open && (
        <div className="dropdown-menu wide">
          <div className="dropdown-title">{t('top.notifications')}</div>
          {items.length === 0 && <div className="muted pad">{t('top.noNotifications')}</div>}
          {items.slice(0, 12).map((n) => (
            <button key={n.id} className={`notif ${n.read ? '' : 'unread'}`} onClick={() => { setOpen(false); if (n.link) nav(n.link); }}>
              <span>{L(n, 'message')}</span><small className="muted">{datetime(n.at)}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Shell() {
  const { t, L, lang, setLang, opt } = useI18n();
  const { user, logout, can, settings } = useSession();
  const [theme, setTheme] = useTheme();
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pending, setPending] = useState(0);
  const loc = useLocation();

  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    setMenu(false);
    api.post('/track', { path: loc.pathname }).catch(() => {});
    api.get('/changes?status=pending').then((x) => setPending(x.length)).catch(() => {});
  }, [loc.pathname]);

  const org = lang === 'ar' ? settings.org_name_ar : settings.org_name_en;
  return (
    <div className={`shell ${menu ? 'menu-open' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Icon name="layers" size={20} /></div>
          <div><strong>{t('app.name')}</strong><small>{org || t('app.tagline')}</small></div>
        </div>
        <nav>
          {NAV.map((g) => {
            const items = g.items.filter((i) => !i.admin || can.admin);
            if (!items.length) return null;
            return (
              <div key={g.group} className="nav-group">
                <div className="nav-group-title">{t(g.group)}</div>
                {items.map((i) => (
                  <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <Icon name={i.icon} size={17} /><span>{t(i.label)}</span>
                    {i.badge === 'pending' && pending > 0 && <span className="nav-badge">{pending}</span>}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
        <div className="sidebar-foot muted small">{t('app.alignment')}</div>
      </aside>
      <div className="backdrop-mobile" onClick={() => setMenu(false)} />
      <div className="main">
        <header className="topbar">
          <button className="icon-btn only-mobile" onClick={() => setMenu(!menu)} aria-label={t('top.menu')}><Icon name="menu" /></button>
          <button className="searchbox" onClick={() => setPalette(true)}>
            <Icon name="search" size={16} /><span>{t('top.search')}</span><kbd>Ctrl K</kbd>
          </button>
          <div className="row gap-s top-actions">
            <button className="lang-toggle" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={t('top.language')}>
              <Icon name="globe" size={16} />{lang === 'ar' ? 'English' : 'العربية'}
            </button>
            <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t('top.theme')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></button>
            <Notifications />
            <div className="dropdown" tabIndex={-1} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.classList.remove('open'); }}>
              <button className="userchip" onClick={(e) => e.currentTarget.parentElement.classList.toggle('open')}>
                <span className="avatar">{(L(user) || user.username).slice(0, 1)}</span>
                <span className="userchip-text"><b>{L(user) || user.username}</b><small>{opt('role', user.role)}</small></span>
              </button>
              <div className="dropdown-menu">
                <NavLink className="dropdown-item" to="/account"><Icon name="key" size={16} />{t('top.account')}</NavLink>
                <button className="dropdown-item" onClick={logout}><Icon name="logout" size={16} />{t('top.logout')}</button>
              </div>
            </div>
          </div>
        </header>
        {user.must_change_password && loc.pathname !== '/account' && (
          <div className="alert alert-warn banner">{t('account.mustChange')} <NavLink to="/account">{t('account.changeNow')}</NavLink></div>
        )}
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/repository" element={<Explorer />} />
            <Route path="/repository/c/:id" element={<ComponentDetail />} />
            <Route path="/landscape" element={<Landscape />} />
            <Route path="/views" element={<Views />} />
            <Route path="/views/:id" element={<Views />} />
            <Route path="/matrix" element={<Matrix />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/cycle" element={<Cycle />} />
            <Route path="/principles" element={<Principles />} />
            <Route path="/requirements" element={<RegisterPage name="requirements" />} />
            <Route path="/gaps" element={<Gaps />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/reference-models" element={<ReferenceModels />} />
            <Route path="/governance/changes" element={<Changes />} />
            <Route path="/governance/changes/:id" element={<ChangeDetail />} />
            <Route path="/governance/requests" element={<Requests />} />
            <Route path="/governance/committee" element={<Committee />} />
            <Route path="/governance/audit" element={<Audit />} />
            <Route path="/compliance/assessment" element={<Assessment />} />
            <Route path="/compliance/qiyas" element={<RegisterPage name="evidence" groupBy="qiyas_domain" />} />
            <Route path="/admin/metamodel" element={<Metamodel />} />
            <Route path="/admin/users" element={can.admin ? <Users /> : <Navigate to="/" />} />
            <Route path="/admin/settings" element={can.admin ? <Settings /> : <Navigate to="/" />} />
            <Route path="/account" element={<Account />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </div>
  );
}

export default function App() {
  const { user, ready, meta } = useSession();
  if (!ready) return <div className="center-screen"><Spinner /></div>;
  if (!user) return <Login />;
  if (!meta) return <div className="center-screen"><Spinner /></div>;
  return <Shell />;
}
