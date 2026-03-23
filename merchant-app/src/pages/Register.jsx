import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CameraResultType } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { MapPin, Camera as CameraIcon, CheckCircle, ArrowRight, ArrowLeft, User, Navigation, Smartphone, Store, Mail, Map } from 'lucide-react';
import { useStore } from '../StoreContext';

export default function Register() {
  const navigate = useNavigate();
  const { createStore, inviteStaff } = useStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [storeName, setStoreName] = useState('');
  const [ownerFirstName, setOwnerFirstName] = useState('');
  const [ownerLastName, setOwnerLastName] = useState('');
  const [email, setEmail] = useState('');
  const [storePic, setStorePic] = useState(null);
  const [websiteId, setWebsiteId] = useState('');
  
  const [location, setLocation] = useState({
    lat: '', lng: '', landmark: '', pin: '', state: '', city: '', address: ''
  });
  
  const [masterCategory, setMasterCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  
  // Secondary Config
  const [secondaryFirstName, setSecondaryFirstName] = useState('');
  const [secondaryLastName, setSecondaryLastName] = useState('');
  const [secondaryMobile, setSecondaryMobile] = useState('');
  const [secondaryRole, setSecondaryRole] = useState('manager');
  
  // Inline OTP states natively replicating login flow
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [otpVerified, setOtpVerified] = useState(false);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const categoryMap = {
    'Food': ['Cafe', 'Restaurant'],
    'Super Market': ['Veggies', 'Fruits', 'Kirana', 'Milk', 'Stationary', 'Pharmacy'],
  };

  const takePicture = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: true,
        resultType: CameraResultType.Base64
      });
      setStorePic(`data:image/jpeg;base64,${image.base64String}`);
    } catch (e) {
      console.error('Camera error:', e);
    }
  };

  const getLocation = async () => {
    setLoading(true);
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY || "YOUR_GOOGLE_MAPS_API_KEY"; 
        
        if (!apiKey || apiKey === "YOUR_GOOGLE_MAPS_API_KEY") {
          setLocation({ ...location, address: "Sector 4, Street", pin: "411001", city: "Pune", state: "Maharashtra" });
          setLoading(false);
          return;
        }

        const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`);
        const data = await res.json();
        
        if (data.status !== 'OK' || !data.results || data.results.length === 0) {
          alert("Google Geocoding failed: " + data.status);
          setLoading(false); return;
        }
        
        const addressComponents = data.results[0].address_components;
        const getComponent = (type) => {
          const comp = addressComponents.find(c => c.types.includes(type));
          return comp ? comp.long_name : '';
        };

        const pincode = getComponent('postal_code');
        const area = getComponent('sublocality_level_1') || getComponent('sublocality') || getComponent('neighborhood');
        const road = getComponent('route');
        const city = getComponent('locality') || getComponent('administrative_area_level_2');
        const state = getComponent('administrative_area_level_1');

        setLocation({
          lat, lng,
          address: [road, area].filter(Boolean).join(', '),
          city, state, pin: pincode, landmark: ''
        });
      } catch (err) {
        console.error(err);
        alert("Failed to reverse engineer coordinates.");
      }
      setLoading(false);
    }, (err) => {
      console.error(err);
      alert("Safari/Browser blocked location context. Explicitly allow Location Permissions.");
      setLoading(false);
    }, { enableHighAccuracy: true, timeout: 10000 });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!storeName) return alert('Store Name is required');
    if (secondaryMobile && secondaryMobile.length !== 10) return alert('Secondary Mobile must be exactly 10 digits.');
    if (secondaryMobile && !otpVerified) return alert('Please complete the inline OTP Verification for your Secondary Staff Contact before saving!');

    const generatedSessionStore = await createStore({
      store_name: storeName,
      store_pic: storePic,
      website_id: websiteId,
      location: location,
      master_category: masterCategory,
      sub_category: subCategory
    });
    
    // Process Synchronous Role Creation immediately after Master Configuration
    if (generatedSessionStore && secondaryMobile) {
       await inviteStaff({
         mobile: secondaryMobile,
         first_name: secondaryFirstName,
         last_name: secondaryLastName,
         role: secondaryRole
       }, generatedSessionStore.id);
    }
    
    navigate('/dashboard');
  };

  const nextStep = () => {
    if (step === 1) {
      if (!storeName || !ownerFirstName) return alert('Fill required fields');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert('Enter a valid Email ID (e.g., name@domain.com)');
    }
    if (step === 2) {
      if (websiteId && (!websiteId.startsWith('http') || !websiteId.includes('.'))) return alert('Enter a valid Website URL (must start with http:// or https://)');
    }
    setStep(step + 1);
  };
  const prevStep = () => setStep(step - 1);

  const handleNavClick = (targetStep) => {
    if (targetStep === 1) setStep(1);
    else if (targetStep === 2) {
      if (step === 1 && (!storeName || !ownerFirstName)) return alert('Fill required fields first');
      if (step === 1 && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert('Enter a valid Email ID');
      setStep(2);
    } else if (targetStep === 3) {
      if ((step === 1 || step === 2) && (!storeName || !ownerFirstName)) return;
      if (step === 2 && websiteId && (!websiteId.startsWith('http') || !websiteId.includes('.'))) return alert('Enter a valid Website URL');
      setStep(3);
    }
  };

  const progressSteps = [
    { id: 1, name: 'Identity', icon: <User size={16} /> },
    { id: 2, name: 'Brand', icon: <Store size={16} /> },
    { id: 3, name: 'Location', icon: <MapPin size={16} /> }
  ];

  /* Helper for Mobile Input Labels */
  const InputLabel = ({ title, required }) => (
    <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.8px', marginBottom: '8px', display: 'block', paddingLeft: '4px' }}>
      {title} {required && <span style={{ color: '#ef4444' }}>*</span>}
    </span>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-color)', minHeight: '100vh', overflowX: 'hidden' }}>
      
      {/* Fixed Header & Stepper */}
      <div style={{ background: 'var(--card-bg)', padding: '24px 20px 20px 20px', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
        <h2 style={{ margin: '0 0 24px 0', fontSize: '22px', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src="/dj-logo.png" style={{ width: '32px', height: '32px', objectFit: 'contain' }} alt="DealJosh" /> Store Profile Setup
        </h2>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', padding: '0 8px' }}>
          <div style={{ position: 'absolute', top: '18px', left: '10%', right: '10%', height: '4px', background: 'var(--border-color)', zIndex: 0, borderRadius: '2px' }}></div>
          <div style={{ position: 'absolute', top: '18px', left: '10%', width: `${(step - 1) * 50}%`, height: '4px', background: 'var(--primary)', zIndex: 0, transition: 'width 0.4s ease', borderRadius: '2px' }}></div>
          
          {progressSteps.map((s) => {
            const isActive = step >= s.id;
            const isCurrent = step === s.id;
            return (
              <div key={s.id} onClick={() => handleNavClick(s.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', zIndex: 1, cursor: 'pointer' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '20px', background: isActive ? 'var(--primary)' : 'var(--card-bg)', border: `3px solid ${isActive ? 'var(--primary)' : 'var(--border-color)'}`, display: 'flex', justifyContent: 'center', alignItems: 'center', color: isActive ? '#fff' : 'var(--text-muted)', transition: 'all 0.3s', boxShadow: isCurrent ? '0 0 0 6px var(--primary-glow)' : 'none' }}>
                  {s.icon}
                </div>
                <span style={{ fontSize: '10px', color: isCurrent ? 'var(--primary)' : 'var(--text-muted)', fontWeight: isCurrent ? 800 : 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.name}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Scrollable Body Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px 140px 20px' }}>
        <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {step === 1 && (
            <>
              <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <div style={{ marginBottom: '16px' }}>
                  <InputLabel title="Store Name" required />
                  <input className="input-premium" placeholder="e.g. Daily Fresh Supermarket" value={storeName} onChange={e => setStoreName(e.target.value)} style={{ background: 'var(--bg-color)' }} />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <InputLabel title="First Name" required />
                    <input className="input-premium" placeholder="John" value={ownerFirstName} onChange={e => setOwnerFirstName(e.target.value)} style={{ background: 'var(--bg-color)' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <InputLabel title="Last Name" />
                    <input className="input-premium" placeholder="Doe" value={ownerLastName} onChange={e => setOwnerLastName(e.target.value)} style={{ background: 'var(--bg-color)' }} />
                  </div>
                </div>
              </div>

              <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <div>
                  <InputLabel title="Email Address" />
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', top: '15px', left: '16px', color: 'var(--text-muted)' }} />
                    <input className="input-premium" type="email" placeholder="owner@store.com" value={email} onChange={e => setEmail(e.target.value)} style={{ paddingLeft: '44px', background: 'var(--bg-color)' }} />
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ background: 'var(--card-bg)', padding: '24px 20px', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', textAlign: 'center' }}>
                <InputLabel title="Store Identity Logo" />
                <div onClick={takePicture} style={{ marginTop: '16px', border: '2px dashed var(--primary-glow)', borderRadius: '20px', padding: storePic ? '8px' : '32px', cursor: 'pointer', background: 'rgba(234, 88, 12, 0.05)', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center' }} onMouseDown={e => e.currentTarget.style.transform='scale(0.98)'} onMouseUp={e => e.currentTarget.style.transform='scale(1)'}>
                  {storePic ? (
                    <img src={storePic} alt="Store" style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '16px' }} />
                  ) : (
                    <>
                      <div style={{ width: '56px', height: '56px', borderRadius: '28px', background: 'var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '12px', boxShadow: '0 4px 12px var(--primary-glow)' }}>
                        <CameraIcon size={24} color="#fff" />
                      </div>
                      <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--primary)' }}>Snap Store Photo</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Upload a picture of your storefront</span>
                    </>
                  )}
                </div>
              </div>

              <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <InputLabel title="Categorization" required />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
                  <select className="input-premium" value={masterCategory} onChange={e => { setMasterCategory(e.target.value); setSubCategory(''); }} style={{ appearance: 'none', background: 'var(--bg-color)', fontWeight: 600 }}>
                    <option value="">Select Master Category...</option>
                    {Object.keys(categoryMap).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                  <select className="input-premium" value={subCategory} onChange={e => setSubCategory(e.target.value)} disabled={!masterCategory} style={{ appearance: 'none', background: 'var(--bg-color)', fontWeight: 600 }}>
                    <option value="">Select Sub Category...</option>
                    {(categoryMap[masterCategory] || []).map(sub => <option key={sub} value={sub}>{sub}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <InputLabel title="Website Mapping" />
                <input className="input-premium" placeholder="https://www.store.com" value={websiteId} onChange={e => setWebsiteId(e.target.value)} style={{ background: 'var(--bg-color)', marginTop: '8px' }} />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <InputLabel title="Precise Location" required />
                  <button type="button" onClick={getLocation} disabled={loading} style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', border: 'none', borderRadius: '12px', padding: '8px 12px', color: '#fff', fontSize: '11px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', boxShadow: '0 4px 10px var(--primary-glow)' }}>
                    <Map size={14} /> {loading ? 'Locating...' : 'GPS Auto-Fill'}
                  </button>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <input className="input-premium" placeholder="Full Street Address" value={location.address} onChange={e => setLocation({...location, address: e.target.value})} style={{ background: 'var(--bg-color)' }} />
                  <input className="input-premium" placeholder="Nearest Landmark" value={location.landmark} onChange={e => setLocation({...location, landmark: e.target.value})} style={{ background: 'var(--bg-color)' }} />
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <input className="input-premium" placeholder="City" value={location.city} onChange={e => setLocation({...location, city: e.target.value})} style={{ flex: 1, background: 'var(--bg-color)' }} />
                    <input className="input-premium" placeholder="State" value={location.state} onChange={e => setLocation({...location, state: e.target.value})} style={{ flex: 1, background: 'var(--bg-color)' }} />
                  </div>
                  <input className="input-premium" placeholder="PIN Code" value={location.pin} onChange={e => setLocation({...location, pin: e.target.value})} style={{ letterSpacing: '2px', fontWeight: 700, background: 'var(--bg-color)' }} />
                </div>
              </div>
              
              <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <InputLabel title="Secondary Contact & Roles" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input className="input-premium" placeholder="First Name" value={secondaryFirstName} onChange={e => setSecondaryFirstName(e.target.value)} style={{ flex: 1, background: 'var(--bg-color)' }} disabled={otpVerified} />
                    <input className="input-premium" placeholder="Last Name" value={secondaryLastName} onChange={e => setSecondaryLastName(e.target.value)} style={{ flex: 1, background: 'var(--bg-color)' }} disabled={otpVerified} />
                  </div>
                  
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <input className="input-premium" type="tel" maxLength="10" placeholder="10 Digit Mobile No." value={secondaryMobile} onChange={e => {setSecondaryMobile(e.target.value.replace(/\D/g, '')); setOtpSent(false); setOtpVerified(false);}} style={{ flex: 1, background: 'var(--bg-color)' }} disabled={otpVerified} />
                    
                    {!otpVerified && (
                      <button type="button" onClick={() => { if (secondaryMobile.length === 10) { setOtpSent(true); setCountdown(60); alert("MOCK OTP: 123456"); } else alert("Enter 10 digits"); }} disabled={countdown > 0} style={{ padding: '0 16px', height: '48px', borderRadius: '12px', border: 'none', background: countdown > 0 ? 'var(--bg-color)' : 'var(--primary)', color: countdown > 0 ? 'var(--text-muted)' : '#fff', fontWeight: 700, fontSize: '12px' }}>
                        {countdown > 0 ? `Wait ${countdown}s` : (otpSent ? 'Resend OTP' : 'Send OTP')}
                      </button>
                    )}
                  </div>

                  {otpSent && !otpVerified && (
                    <div className="animate-slide-up" style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'var(--bg-color)', padding: '12px', borderRadius: '16px' }}>
                      <input className="input-premium" type="number" maxLength="6" placeholder="Enter 6-digit OTP" value={otpCode} onChange={e => setOtpCode(e.target.value)} style={{ flex: 1, background: '#fff', border: '1px solid var(--primary-glow)' }} />
                      <button type="button" onClick={() => { if (otpCode === '123456') setOtpVerified(true); else alert('Invalid OTP'); }} style={{ padding: '0 16px', height: '48px', borderRadius: '12px', background: 'var(--success)', border: 'none', color: '#fff', fontWeight: 800 }}>Verify</button>
                    </div>
                  )}

                  {otpVerified && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '13px', fontWeight: 700, padding: '8px 4px' }}>
                      <CheckCircle size={18} /> Secondary Mobile Verified
                    </div>
                  )}

                  <select className="input-premium" value={secondaryRole} onChange={e => setSecondaryRole(e.target.value)} style={{ appearance: 'none', background: 'var(--bg-color)', fontWeight: 600 }}>
                    <option value="manager" style={{ color: '#000' }}>Manager Authority</option>
                    <option value="assistant" style={{ color: '#000' }}>Assistant / Read-Only</option>
                  </select>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* Sticky Bottom Native Action Bar */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '480px', padding: '20px 24px 36px 24px', background: 'var(--card-bg)', borderTop: '1px solid var(--border-color)', boxShadow: '0 -10px 40px rgba(0,0,0,0.06)', zIndex: 20, display: 'flex', gap: '16px', alignItems: 'center' }}>
        {step > 1 && (
          <button type="button" onClick={prevStep} style={{ width: '56px', height: '56px', borderRadius: '28px', border: '2px solid var(--border-color)', background: 'transparent', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', transition: 'all 0.2s', color: 'var(--text-main)', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }} onMouseDown={e => e.currentTarget.style.background='var(--bg-color)'} onMouseUp={e => e.currentTarget.style.background='transparent'}>
            <ArrowLeft size={24} />
          </button>
        )}
        
        {step < 3 ? (
          <button type="button" onClick={nextStep} disabled={step === 1 && (!storeName || !ownerFirstName)} style={{ flex: 1, height: '56px', borderRadius: '28px', border: 'none', background: 'var(--primary)', color: '#fff', fontSize: '18px', fontWeight: 800, letterSpacing: '0.5px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', cursor: 'pointer', boxShadow: '0 8px 24px var(--primary-glow)', transition: 'transform 0.2s', opacity: (step === 1 && (!storeName || !ownerFirstName)) ? 0.5 : 1 }} onMouseDown={e => e.currentTarget.style.transform='scale(0.98)'} onMouseUp={e => e.currentTarget.style.transform='scale(1)'}>
            Continue <ArrowRight size={20} />
          </button>
        ) : (
          <button type="button" onClick={handleRegister} style={{ flex: 1, height: '56px', borderRadius: '28px', border: 'none', background: 'linear-gradient(135deg, var(--success), #047857)', color: '#fff', fontSize: '17px', fontWeight: 800, letterSpacing: '0.5px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', cursor: 'pointer', boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)', transition: 'transform 0.2s' }} onMouseDown={e => e.currentTarget.style.transform='scale(0.98)'} onMouseUp={e => e.currentTarget.style.transform='scale(1)'}>
            Finalize Profile <CheckCircle size={20} />
          </button>
        )}
      </div>

    </div>
  );
}
