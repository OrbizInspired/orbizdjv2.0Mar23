import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CameraResultType } from '@capacitor/camera';
import { Camera as CameraIcon, Tag, Calendar, CheckCircle } from 'lucide-react';
import VideoThumbnail from '../components/VideoThumbnail';
import { useStore } from '../StoreContext';

export default function PostDeal() {
  const navigate = useNavigate();
  const { addDeal } = useStore();
  const [productPic, setProductPic] = useState(null);
  const [productName, setProductName] = useState('');
  const [discountType, setDiscountType] = useState('percent'); // 'percent' or 'bogo'
  
  // Percent values
  const [discountPercent, setDiscountPercent] = useState('');
  
  // BOGO values
  const [buyQty, setBuyQty] = useState('');
  const [getQty, setGetQty] = useState('');

  // Validity
  const tzOffset = (new Date()).getTimezoneOffset() * 60000;
  const minDateTime = new Date(Date.now() - tzOffset).toISOString().slice(0, 16);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const takePicture = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: true,
        resultType: CameraResultType.Base64
      });
      setProductPic(`data:image/jpeg;base64,${image.base64String}`);
    } catch (e) {
      console.error('Camera error:', e);
    }
  };

  const handlePostDeal = (e) => {
    e.preventDefault();
    if (!productName || !startDate || !endDate) return alert('Please fill required fields');
    
    const newDeal = {
      id: Date.now(),
      name: productName,
      type: discountType === 'percent' ? `${discountPercent}% OFF` : `Buy ${buyQty} Get ${getQty}`,
      claims: 0,
      status: 'active',
      start: startDate,
      end: endDate,
      image: productPic || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=200'
    };
    
    addDeal(newDeal);
    navigate('/dashboard');
  };

  return (
    <div style={{ flex: 1, padding: '0 20px', display: 'flex', flexDirection: 'column' }}>

      <div style={{ marginBottom: '20px' }}>
        <VideoThumbnail />
      </div>

      <form onSubmit={handlePostDeal} className="glass-panel animate-slide-up" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '22px', animationDelay: '0.1s' }}>
        
        {/* Product Picture */}
        <div>
          <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px', color: 'var(--text-muted)' }}>Product Picture</label>
          <div 
            onClick={takePicture}
            style={{ height: '180px', border: '2px dashed var(--primary)', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', background: 'rgba(79, 70, 229, 0.05)', overflow: 'hidden' }}
          >
            {productPic ? (
              <img src={productPic} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Product" />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <CameraIcon size={36} color="var(--primary)" />
                <span style={{ color: 'var(--primary)', fontSize: '14px', fontWeight: 500 }}>Tap to capture product</span>
              </div>
            )}
          </div>
        </div>

        {/* Product Name */}
        <div>
          <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px', color: 'var(--text-muted)' }}>Product Name</label>
          <input className="input-premium" placeholder="e.g. Premium Blend Coffee" value={productName} onChange={e => setProductName(e.target.value)} required />
        </div>

        {/* Discount Type */}
        <div>
          <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px', color: 'var(--text-muted)' }}>Discount Type</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              type="button" 
              onClick={() => setDiscountType('percent')}
              style={{ flex: 1, padding: '14px', borderRadius: '12px', border: `2px solid ${discountType === 'percent' ? 'var(--primary)' : 'var(--border-color)'}`, background: discountType === 'percent' ? 'rgba(79, 70, 229, 0.15)' : 'rgba(0,0,0,0.2)', color: discountType === 'percent' ? 'var(--text-main)' : 'var(--text-muted)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: 'all 0.2s', fontWeight: 600 }}
            >
              <Tag size={16} color={discountType === 'percent' ? 'var(--primary)' : 'var(--text-muted)'} /> Percentage
            </button>
            <button 
              type="button" 
              onClick={() => setDiscountType('bogo')}
              style={{ flex: 1, padding: '14px', borderRadius: '12px', border: `2px solid ${discountType === 'bogo' ? 'var(--secondary)' : 'var(--border-color)'}`, background: discountType === 'bogo' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(0,0,0,0.2)', color: discountType === 'bogo' ? 'var(--text-main)' : 'var(--text-muted)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: 'all 0.2s', fontWeight: 600 }}
            >
              <Tag size={16} color={discountType === 'bogo' ? 'var(--secondary)' : 'var(--text-muted)'} /> Buy X Get Y
            </button>
          </div>
        </div>

        {/* Dynamic Discount Fields */}
        <div className="animate-slide-up" style={{ minHeight: '60px' }}>
          {discountType === 'percent' ? (
            <div style={{ position: 'relative' }}>
              <input type="number" className="input-premium" placeholder="Enter discount percentage (e.g. 20)" value={discountPercent} onChange={e => setDiscountPercent(e.target.value)} style={{ paddingRight: '48px', fontSize: '18px' }} />
              <span style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-main)', fontWeight: 'bold' }}>%</span>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', background: 'rgba(0,0,0,0.1)', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Buy Qty</label>
                <input type="number" className="input-premium" placeholder="X" value={buyQty} onChange={e => setBuyQty(e.target.value)} style={{ textAlign: 'center', fontSize: '18px' }} />
              </div>
              <span style={{ color: 'var(--secondary)', fontWeight: 'bold', fontSize: '16px', marginTop: '16px' }}>GET</span>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', display: 'block' }}>Free Qty</label>
                <input type="number" className="input-premium" placeholder="Y" value={getQty} onChange={e => setGetQty(e.target.value)} style={{ textAlign: 'center', fontSize: '18px' }} />
              </div>
            </div>
          )}
        </div>

        {/* Date Time Validity */}
        <div style={{ marginTop: '8px' }}>
          <label style={{ display: 'block', marginBottom: '16px', fontSize: '14px', color: 'var(--text-muted)' }}><Calendar size={14} style={{ marginRight: '6px', display: 'inline', color: 'var(--primary)' }}/> Validity Period</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <span style={{ width: '40px', fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>Starts</span>
              <input type="datetime-local" min={minDateTime} className="input-premium" style={{ flex: 1, padding: '14px' }} value={startDate} onChange={e => setStartDate(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <span style={{ width: '40px', fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>Ends</span>
              <input type="datetime-local" min={startDate || minDateTime} className="input-premium" style={{ flex: 1, padding: '14px' }} value={endDate} onChange={e => setEndDate(e.target.value)} required />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button type="submit" className="btn-primary" style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', fontSize: '18px', padding: '18px' }}>
          Publish Deal <CheckCircle size={20} />
        </button>
      </form>
    </div>
  );
}
