import { useNavigate, useLocation } from 'react-router-dom';
import { Home, PlusSquare, User, Settings } from 'lucide-react';
import { useStore } from '../StoreContext';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeStore } = useStore();
  const isAssistant = activeStore?.role === 'ASSISTANT';

  const navItems = [
    { path: '/dashboard', icon: <Home size={22} />, label: 'Home' },
    ...(!isAssistant ? [{ path: '/post-deal', icon: <PlusSquare size={24} />, label: 'Post Deal', isSpecial: true }] : []),
    { path: '/profile', icon: <User size={22} />, label: 'Settings' }
  ];

  return (
    <div className="glass-panel" style={{ position: 'fixed', bottom: '16px', left: '50%', transform: 'translateX(-50%)', width: 'calc(100% - 32px)', maxWidth: '448px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '14px 0', zIndex: 1000, borderRadius: '24px', background: 'rgba(17, 24, 39, 0.95)', border: '1px solid var(--border-color)' }}>
      {navItems.map((item, index) => {
        const isActive = location.pathname === item.path;
        if (item.isSpecial) {
           return (
             <div key={index} onClick={() => navigate(item.path)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer', color: 'var(--primary)', transform: 'translateY(-14px)' }}>
               <div style={{ padding: '14px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', boxShadow: '0 4px 16px var(--primary-glow)', border: '4px solid rgba(17, 24, 39, 0.95)' }}>
                 {item.icon}
               </div>
               <span style={{ fontSize: '11px', fontWeight: 800 }}>{item.label}</span>
             </div>
           )
        }
        return (
          <div key={index} onClick={() => item.path.startsWith('/') && navigate(item.path)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer', color: isActive ? 'var(--primary)' : 'var(--text-muted)' }}>
            <div style={{ padding: '6px 16px', borderRadius: '16px', background: isActive ? 'rgba(234, 88, 12, 0.15)' : 'transparent', transition: 'all 0.2s' }}>
              {item.icon}
            </div>
            <span style={{ fontSize: '10px', fontWeight: isActive ? 700 : 500 }}>{item.label}</span>
          </div>
        )
      })}
    </div>
  );
}
