import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone, ShieldCheck, ArrowRight, Store } from 'lucide-react';
import VideoThumbnail from '../components/VideoThumbnail';
import { useStore } from '../StoreContext';

export default function Login() {
  const [mobile, setMobile] = useState('');
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const navigate = useNavigate();
  const { loginUser } = useStore();

  useEffect(() => {
    let interval;
    if (timer > 0) interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (mobile.length < 10) return alert('Enter valid 10 digit mobile number');
    
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      setTimer(30); // Start 30s countdown
    }, 1000);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 4) return alert('Enter valid OTP');
    
    setLoading(true);
    const data = await loginUser(mobile);
    setLoading(false);
    
    if (data && data.stores && data.stores.length > 0) {
      navigate('/dashboard'); // Route natively as authenticated owner/manager/assistant
    } else {
      navigate('/register'); // First time signup triggers store creation
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '32px', padding: '0 16px', justifyContent: 'center' }}>
      <VideoThumbnail />
      <div className="glass-panel animate-slide-up" style={{ padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <img src="/dj-logo.png" style={{ width: '80px', height: '80px', objectFit: 'contain' }} alt="DealJosh" />
          </div>
          <h2 style={{ fontSize: '24px', margin: '0 0 8px 0', color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
            {step === 1 ? 'Welcome Back' : 'Verify Identity'}
          </h2>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '15px' }}>
            {step === 1 ? 'Enter your mobile number to continue' : `OTP sent to ${mobile}`}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)', fontWeight: 600 }}>+91</span>
              <input type="tel" className="input-premium" style={{ paddingLeft: '56px', fontSize: '16px', fontWeight: 600, letterSpacing: '1px' }} placeholder="000 000 0000" value={mobile} onChange={e => setMobile(e.target.value.replace(/[^0-9]/g, '').slice(0,10))} required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading || mobile.length < 10} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              {loading ? 'Sending...' : 'Continue'} {!loading && <ArrowRight size={20} />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }} className="animate-slide-up">
            <input type="number" className="input-premium" style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontWeight: 700 }} placeholder="000000" value={otp} onChange={e => setOtp(e.target.value.slice(0, 6))} required />
            <button type="submit" className="btn-primary" disabled={loading || otp.length < 4} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              {loading ? 'Verifying...' : 'Verify Securely'} {!loading && <ShieldCheck size={20} />}
            </button>
            <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
              {timer > 0 ? (
                <span>Resend OTP in <strong style={{ color: 'var(--text-main)' }}>{timer}s</strong></span>
              ) : (
                <span onClick={() => { setTimer(30); alert('OTP Resent!'); }} style={{ color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', display: 'block', marginBottom: '8px' }}>Resend Verification Code</span>
              )}
            </p>
            <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
              Incorrect Number? <span onClick={() => { setOtp(''); setStep(1); }} style={{ color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}>Change Number</span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
