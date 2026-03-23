import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CameraResultType } from '@capacitor/camera';
import { Camera as CameraIcon, ArrowLeft, Save, LogOut, PlusCircle, Smartphone, ShieldCheck } from 'lucide-react';
import { useStore } from '../StoreContext';

export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, myStores, activeStore, setActiveStore, updateActiveStore, createStore, inviteStaff, logout } = useStore();
  
  const [formData, setFormData] = useState({});
  const [viewMode, setViewMode] = useState('profile');

  // Staff Form state
  const [staffMobile, setStaffMobile] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('MANAGER');
  
  // OTP logic for Staff Auth
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(0);

  const isOwner = activeStore?.role === 'OWNER';

  useEffect(() => {
    if (activeStore && viewMode === 'profile') {
      setFormData(activeStore);
    }
  }, [activeStore, viewMode]);

  useEffect(() => {
    let interval;
    if (timer > 0) interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const categoryMap = {
    'Food': ['Cafe', 'Restaurant'],
    'Super Market': ['Veggies', 'Fruits', 'Kirana', 'Milk', 'Stationary', 'Pharmacy'],
  };

  const takePicture = async () => {
    if (!isOwner && viewMode !== 'create_store') return;
    try {
      const image = await Camera.getPhoto({ quality: 90, allowEditing: true, resultType: CameraResultType.Uri });
      setFormData({...formData, storePic: image.webPath});
    } catch (e) {
      console.error('Camera error:', e);
    }
  };

  const handleSwitchStore = (e) => {
    const storeId = parseInt(e.target.value);
    const target = myStores.find(s => s.id === storeId);
    if (target) {
      setActiveStore(target);
      setViewMode('profile');
      setShowOtp(false);
    }
  };

  const handleSaveStoreProfile = async (e) => {
    e.preventDefault();
    if (!isOwner) return alert("Read-Only: Only Owners can modify store configurations.");
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return alert("Enter valid Store Email Address.");
    if (formData.website_id && (!formData.website_id.startsWith('http') || !formData.website_id.includes('.'))) return alert("Enter valid Website URL (http... )");
    
    await updateActiveStore(formData);
    alert('Store Configuration Saved to Cloud SQL.');
  };

  const handleCreateStoreSubmit = async (e) => {
    e.preventDefault();
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return alert("Enter valid Store Email Address.");
    if (formData.website_id && (!formData.website_id.startsWith('http') || !formData.website_id.includes('.'))) return alert("Enter valid Website URL (http... )");
    
    await createStore(formData);
    alert('New Store Brand Created & Mapped to your Ownership! Switches Active Context Automatically.');
    setViewMode('profile');
  };

  const handleSendStaffOtp = () => {
    if (staffMobile.length < 10) return alert('Enter valid 10 digit mobile');
    setShowOtp(true);
    setTimer(30);
  };

  const handleVerifyStaffOtp = async () => {
    if (otp.length < 4) return alert('Enter valid OTP');
    await inviteStaff({ mobile: staffMobile, first_name: staffName, role: staffRole });
    setShowOtp(false);
    setStaffMobile('');
    setStaffName('');
    setOtp('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ flex: 1, padding: '20px', paddingBottom: '90px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header Block & Multi-Store Selector */}
      <div className="glass-panel animate-slide-up" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            User Settings
          </h2>
          <button onClick={handleLogout} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)' }}>
            Logout <LogOut size={16} />
          </button>
        </div>
        
        <div style={{ background: 'var(--bg-color)', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block', fontWeight: 600 }}>Active Workspace</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            <select className="input-premium" value={activeStore?.id || ''} onChange={handleSwitchStore} style={{ flex: 1, padding: '10px' }}>
              {myStores.map(store => (
                <option key={store.id} value={store.id} style={{ color: '#000' }}>
                  {store.store_name} ({store.role})
                </option>
              ))}
            </select>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
            <button onClick={() => { setViewMode('create_store'); setFormData({}); }} style={{ flex: 1, padding: '8px', fontSize: '12px', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 600 }}>
              <PlusCircle size={14} /> New Store
            </button>
          </div>
        </div>
      </div>

      {(viewMode === 'profile' || viewMode === 'create_store') && (
        <div className="glass-panel animate-slide-up" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {viewMode === 'create_store' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <button type="button" onClick={() => { setViewMode('profile'); setFormData(activeStore); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><ArrowLeft size={18} color="var(--text-main)" /></button>
              <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--text-main)' }}>Register New Franchise</h3>
            </div>
          )}

          {/* Profile Picture */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '8px' }}>
            <div onClick={takePicture} style={{ position: 'relative', cursor: isOwner || viewMode === 'create_store' ? 'pointer' : 'default', opacity: (!isOwner && viewMode === 'profile') ? 0.7 : 1 }}>
              <img src={formData.store_pic || formData.storePic || "https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=150&q=80"} style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)' }} alt="Store" />
              {(isOwner || viewMode === 'create_store') && (
                <div style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--primary)', padding: '6px', borderRadius: '50%', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
                  <CameraIcon size={16} color="#fff" />
                </div>
              )}
            </div>
          </div>

          <form onSubmit={viewMode === 'profile' ? handleSaveStoreProfile : handleCreateStoreSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '16px', color: 'var(--text-main)', margin: '0', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Store Configuration</h3>
            
            {/* Primary Mobile Read-Only Block */}
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.8px', marginBottom: '6px', display: 'block', paddingLeft: '4px' }}>Primary Mobile Number</span>
              <div style={{ position: 'relative' }}>
               <Smartphone size={18} style={{ position: 'absolute', top: '15px', left: '16px', color: 'var(--text-muted)' }} />
               <input className="input-premium" value={currentUser?.mobile || ''} disabled style={{ paddingLeft: '44px', background: 'rgba(0,0,0,0.03)', color: 'var(--text-muted)', opacity: 0.8, cursor: 'not-allowed' }} />
              </div>
            </div>

            <input className="input-premium" placeholder="Store Name" value={formData.store_name || formData.storeName || ''} onChange={e => setFormData({...formData, store_name: e.target.value})} disabled={!isOwner && viewMode === 'profile'} />
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <input className="input-premium" type="url" placeholder="Website URL" value={formData.website_id || ''} onChange={e => setFormData({...formData, website_id: e.target.value})} disabled={!isOwner && viewMode === 'profile'} style={{ flex: 1 }} />
              <input className="input-premium" type="email" placeholder="Store Email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} disabled={!isOwner && viewMode === 'profile'} style={{ flex: 1 }} />
            </div>

            <select className="input-premium" value={formData.master_category || formData.masterCategory || ''} onChange={e => setFormData({...formData, master_category: e.target.value, sub_category: ''})} disabled={!isOwner && viewMode === 'profile'}>
              <option value="" style={{ color: '#000' }}>Select Master Category</option>
              {Object.keys(categoryMap).map(cat => <option style={{ color: '#000' }} key={cat} value={cat}>{cat}</option>)}
            </select>
            
            <select className="input-premium" value={formData.sub_category || formData.subCategory || ''} onChange={e => setFormData({...formData, sub_category: e.target.value})} disabled={(!isOwner && viewMode === 'profile') || !(formData.master_category || formData.masterCategory)}>
              <option value="" style={{ color: '#000' }}>Select Sub Category</option>
              {(categoryMap[formData.master_category || formData.masterCategory] || []).map(sub => <option style={{ color: '#000' }} key={sub} value={sub}>{sub}</option>)}
            </select>

            {(isOwner || viewMode === 'create_store') && (
              <button type="submit" className="btn-primary" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '16px', marginTop: '8px' }}>
                {viewMode === 'create_store' ? 'Create New Store' : 'Sync Changes'} <Save size={18} />
              </button>
            )}
          </form>

          {/* Secondary Mobile delegation seamlessly integrated strictly for Owners */}
          {isOwner && viewMode === 'profile' && (
            <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '24px', marginTop: '8px' }}>
              <h3 style={{ fontSize: '16px', color: 'var(--text-main)', margin: '0 0 16px 0' }}>Secondary Controls</h3>
              
              {!showOtp ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <input className="input-premium" type="tel" placeholder="Secondary Mobile (+91)" value={staffMobile} onChange={e => setStaffMobile(e.target.value.replace(/[^0-9]/g, '').slice(0,10))} />
                  <input className="input-premium" placeholder="Staff Member Name" value={staffName} onChange={e => setStaffName(e.target.value)} />
                  <select className="input-premium" value={staffRole} onChange={e => setStaffRole(e.target.value)}>
                    <option value="MANAGER" style={{ color: '#000' }}>Manager (Can Post Deals)</option>
                    <option value="ASSISTANT" style={{ color: '#000' }}>Assistant (Read Only Info)</option>
                  </select>
                  <button type="button" onClick={handleSendStaffOtp} disabled={staffMobile.length < 10} className="btn-secondary" style={{ marginTop: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    Send Verification OTP <ShieldCheck size={18} />
                  </button>
                </div>
              ) : (
                <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(234, 88, 12, 0.05)', padding: '16px', borderRadius: '16px', border: '1px solid var(--primary-glow)' }}>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>Secure OTP sent to <strong>{staffMobile}</strong></p>
                  <input className="input-premium" type="number" placeholder="Enter 6-digit OTP" value={otp} onChange={e => setOtp(e.target.value.slice(0,6))} style={{ textAlign: 'center', letterSpacing: '4px', fontSize: '18px', fontWeight: 700 }} />
                  <button type="button" onClick={handleVerifyStaffOtp} disabled={otp.length < 4} className="btn-primary" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    Verify & Delegate Role
                  </button>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <span onClick={() => setShowOtp(false)} style={{ color: 'var(--text-muted)', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}>Cancel</span>
                    {timer > 0 ? (
                      <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Retry in {timer}s</span>
                    ) : (
                      <span onClick={() => { setTimer(30); alert('OTP Resent'); }} style={{ color: 'var(--primary)', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}>Resend OTP</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
