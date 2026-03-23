import { Outlet } from 'react-router-dom';
import Header from './Header';
import BottomNav from './BottomNav';
import { useStore } from '../StoreContext';

export default function Layout() {
  const { activeStore } = useStore();
  
  const storePic = activeStore?.store_pic || activeStore?.storePic || "https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=150&q=80";
  const storeName = activeStore?.store_name || activeStore?.storeName || "My Store";
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <div style={{ padding: '16px', paddingBottom: 0, position: 'sticky', top: 0, zIndex: 50, background: 'var(--bg-color)' }}>
        <Header />
        
        {/* Store Picture underneath the brand header at top center */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '16px', marginBottom: '8px' }}>
          <img src={storePic} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)', padding: '2px', background: 'var(--bg-color)' }} alt="Store" />
          <h3 style={{ margin: '12px 0 0 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: 700 }}>{storeName}</h3>
        </div>
      </div>
      
      {/* Scrollable content area */}
      <div style={{ flex: 1, paddingBottom: '96px', paddingTop: '16px' }}>
        <Outlet />
      </div>
      
      <BottomNav />
    </div>
  );
}
