import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Zap } from 'lucide-react';

export default function Header({ showBack = false }) {
  const navigate = useNavigate();
  const [showSubscription, setShowSubscription] = useState(false);

  const handlePayment = (plan, amount) => {
    // Generate UPI deep link specifically targeting Indian payment providers like Google Pay
    const upiId = 'dealjoshmerchant@okaxis'; // Placeholder Merchant UPI ID
    const intentUrl = `upi://pay?pa=${upiId}&pn=DealJosh&am=${amount}&cu=INR&tn=${plan}+Subscription`;

    // Attempt to open the UPI app directly
    window.location.href = intentUrl;
    
    // Simulate auto-closing the modal if the app was successfully invoked
    setTimeout(() => {
      setShowSubscription(false);
      alert(`Initiated ${plan} Registration via UPI App (Google Pay) 🚀`);
    }, 1000);
  };

  return (
    <>
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', position: 'relative', zIndex: 1000, borderRadius: '100px' }}>
        
        {/* Left: DJ Logo / Back Button */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {showBack ? (
            <button onClick={() => navigate(-1)} style={{ background: 'var(--border-color)', border: 'none', color: 'var(--text-main)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer' }}>
              <span style={{ fontSize: '18px' }}>←</span>
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img src="/gemini-svg.svg" alt="DealJosh" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
              <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '14px', letterSpacing: '1px' }}>DEALJOSH</span>
            </div>
          )}
        </div>

        {/* Right: Merchant Profile & Subscription */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          
          {/* Subscription Link */}
          <div onClick={() => setShowSubscription(true)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', cursor: 'pointer' }}>
            <span className="animate-slide-up" style={{ fontSize: '10px', background: 'linear-gradient(135deg, #fbbf24, #d97706)', color: 'var(--text-main)', padding: '4px 8px', borderRadius: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 8px rgba(217, 119, 6, 0.4)' }}>
              <Crown size={12} /> PREMIUM
            </span>
          </div>

          {/* Profile Details link */}
          <div onClick={() => navigate('/profile')} style={{ cursor: 'pointer', transition: 'transform 0.2s' }} onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'} onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
            <img src="https://ui-avatars.com/api/?name=Merchant&background=ea580c&color=fff" style={{ borderRadius: '50%', width: '38px', height: '38px', border: '2px solid var(--primary)' }} alt="Profile" />
          </div>

        </div>
      </div>

      {/* Embedded Subscription Modal Overlay */}
      {showSubscription && (
        <div className="animate-slide-up" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '24px', background: 'var(--bg-color)', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <Crown size={36} color="var(--secondary)" style={{ marginBottom: '8px' }} />
              <h2 style={{ margin: 0, fontSize: '20px', color: 'var(--text-main)' }}>Upgrade Your Plan</h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>Unlock features & increase your deal limits.</p>
            </div>

            <button 
              className="btn-primary" 
              onClick={() => handlePayment('Premium', '999.00')} 
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'linear-gradient(135deg, #d97706, #b45309)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Crown size={18} /> Premium Plan
              </div>
              <span style={{ fontWeight: 800 }}>₹999 / yr</span>
            </button>
            
            <button 
              className="btn-secondary" 
              onClick={() => handlePayment('Regular', '499.00')} 
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid var(--border-color)', color: '#e5e7eb' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Zap size={18} color="var(--primary)" /> Regular Plan
              </div>
              <span style={{ fontWeight: 700 }}>₹499 / yr</span>
            </button>

            <button 
              onClick={() => setShowSubscription(false)} 
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '14px', marginTop: '12px', cursor: 'pointer', padding: '8px' }}
            >
              Cancel
            </button>

          </div>
        </div>
      )}
    </>
  );
}
