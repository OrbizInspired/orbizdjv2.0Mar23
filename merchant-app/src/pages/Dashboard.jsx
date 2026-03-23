import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlayCircle, Plus, Search, StopCircle, RefreshCw, Clock, Calendar, CheckCircle, IndianRupee, Users, Octagon, Sprout, ChevronDown, ChevronUp } from 'lucide-react';
import VideoThumbnail from '../components/VideoThumbnail';
import { useStore } from '../StoreContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { deals, updateDeals, activeStore } = useStore();
  const isAssistant = activeStore?.role === 'ASSISTANT';
  
  // Initialize to "Today" precisely matching local timezone format YYYY-MM-DD
  const [searchFrom, setSearchFrom] = useState(() => {
    const tzOffset = (new Date()).getTimezoneOffset() * 60000;
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    return new Date(thirtyDaysAgo - tzOffset).toISOString().slice(0, 10);
  });
  
  const [searchTo, setSearchTo] = useState(() => {
    const tzOffset = (new Date()).getTimezoneOffset() * 60000;
    return new Date(Date.now() - tzOffset).toISOString().slice(0, 10);
  });

  const [appliedFrom, setAppliedFrom] = useState(searchFrom);
  const [appliedTo, setAppliedTo] = useState(searchTo);
  
  const todayDate = new Date(Date.now() - ((new Date()).getTimezoneOffset() * 60000)).toISOString().slice(0, 10);

  // Accordion State
  const [expandedSection, setExpandedSection] = useState('active'); // 'active' | 'past'

  // Extend Form State
  const [extendingDealId, setExtendingDealId] = useState(null);
  // Mathematical Overlap for deals active within the queried window
  const activeDeals = deals.filter(d => {
    const safeStart = d.start || d.start_date || '';
    const safeEnd = d.end || d.end_date || '';
    const dStart = safeStart.split('T')[0];
    const dEnd = safeEnd.split('T')[0];
    
    // Must be explicitly marked active AND not strictly expired in reality
    if (d.status !== 'active') return false;
    if (dEnd < todayDate) return false;

    if (appliedFrom && dEnd < appliedFrom) return false;
    if (appliedTo && dStart > appliedTo) return false;
    return true;
  });

  const pastDeals = deals.filter(d => {
    const safeEnd = d.end || d.end_date || '';
    const dEnd = safeEnd.split('T')[0];
    
    // Fall naturally into past if status is past OR organically expired natively
    const isMathematicallyPast = dEnd < todayDate;
    if (d.status !== 'past' && !isMathematicallyPast) return false;

    if (appliedFrom && dEnd < appliedFrom) return false;
    if (appliedTo && dEnd > appliedTo) return false;
    return true;
  });

  const toggleStatus = (id, newStatus) => {
    updateDeals(deals.map(d => d.id === id ? { ...d, status: newStatus } : d));
  };

  const handleExtendSubmit = (e, id) => {
    e.preventDefault();
    if (!extendStart || !extendEnd) return alert('Select start and end dates');
    updateDeals(deals.map(d => d.id === id ? { ...d, start: extendStart, end: extendEnd } : d));
    setExtendingDealId(null);
    setExpandedSection('active'); // Ensure active is open to verify extension visually
  };

  const openExtendUI = (deal) => {
    setExtendStart(deal.start);
    setExtendEnd(deal.end);
    setExtendingDealId(extendingDealId === deal.id ? null : deal.id);
  };

  const handleToggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div style={{ flex: 1, padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Video Thumbnail */}
      <VideoThumbnail />

      {/* Global Dashboard Date Range Search */}
      <div className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Search From</span>
            <Calendar size={18} style={{ position: 'absolute', bottom: '15px', left: '16px', color: 'var(--text-muted)' }} />
            <input 
              type="date" 
              className="input-premium" 
              value={searchFrom} 
              onChange={e => setSearchFrom(e.target.value)} 
              style={{ paddingLeft: '44px', color: searchFrom ? 'var(--text-main)' : 'var(--text-muted)', cursor: 'pointer' }} 
            />
          </div>

          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Search To</span>
            <Calendar size={18} style={{ position: 'absolute', bottom: '15px', left: '16px', color: 'var(--text-muted)' }} />
            <input 
              type="date" 
              className="input-premium" 
              value={searchTo} 
              onChange={e => setSearchTo(e.target.value)} 
              style={{ paddingLeft: '44px', color: searchTo ? 'var(--text-main)' : 'var(--text-muted)', cursor: 'pointer' }} 
            />
          </div>

        </div>
        
        <button 
          onClick={() => { setAppliedFrom(searchFrom); setAppliedTo(searchTo); }} 
          className="btn-primary" 
          style={{ width: '100%', marginTop: '12px', padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '14px' }}
        >
          <Search size={16} /> Apply Date Filter
        </button>
      </div>

      {/* Accordion Deal Modules */}
      <div className="animate-slide-up" style={{ animationDelay: '0.1s', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Active Deals section */}
        <div className="glass-panel" style={{ padding: '16px', border: expandedSection === 'active' ? '1px solid var(--primary)' : '1px solid var(--border-color)', transition: 'all 0.3s' }}>
          <div onClick={() => handleToggleSection('active')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h3 style={{ fontSize: '18px', margin: 0, color: 'var(--text-main)' }}>Active Deals</h3>
              <span style={{ background: 'var(--primary-glow)', color: 'var(--text-main)', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 700 }}>{activeDeals.length} Live</span>
            </div>
            {expandedSection === 'active' ? <ChevronUp size={20} color="var(--primary)" /> : <ChevronDown size={20} color="var(--text-muted)" />}
          </div>

          {expandedSection === 'active' && (
            <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              {activeDeals.map(deal => (
                <div key={deal.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="glass-panel" style={{ display: 'flex', padding: '12px', gap: '16px', border: extendingDealId === deal.id ? '1px solid var(--secondary)' : '', background: 'var(--bg-color)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <img src={deal.image} style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }} alt={deal.name} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <h4 style={{ margin: 0, fontSize: '17px', color: 'var(--primary)', fontWeight: 800, letterSpacing: '-0.3px' }}>{deal.name}</h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                        <span style={{ background: 'var(--text-main)', color: '#fff', fontSize: '12px', padding: '4px 10px', borderRadius: '8px', fontWeight: 600 }}>{deal.type}</span>
                        <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Users size={16} color="var(--primary)" /> {deal.claims} Claimed
                        </span>
                      </div>
                      
                      {!isAssistant && (
                        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                          <button onClick={() => toggleStatus(deal.id, 'past')} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'linear-gradient(135deg, #ef4444, #b91c1c)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 700, boxShadow: '0 4px 10px rgba(239, 68, 68, 0.3)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseDown={e => e.currentTarget.style.transform='scale(0.95)'} onMouseUp={e => e.currentTarget.style.transform='scale(1)'}>
                            <Octagon size={18} /> STOP
                          </button>
                          <button onClick={() => openExtendUI(deal)} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: extendingDealId === deal.id ? 'var(--primary)' : 'linear-gradient(135deg, #10b981, #047857)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 700, boxShadow: extendingDealId === deal.id ? 'none' : '0 4px 10px rgba(16, 185, 129, 0.3)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseDown={e => e.currentTarget.style.transform='scale(0.95)'} onMouseUp={e => e.currentTarget.style.transform='scale(1)'}>
                            <Sprout size={18} /> EXTEND
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Extension UI Dropdown */}
                  {extendingDealId === deal.id && (
                    <form onSubmit={(e) => handleExtendSubmit(e, deal.id)} className="glass-panel animate-slide-up" style={{ padding: '16px', background: 'var(--bg-color)', borderTop: 'none', borderTopLeftRadius: 0, borderTopRightRadius: 0, marginTop: '-12px', paddingTop: '20px' }}>
                      <label style={{ display: 'block', marginBottom: '12px', fontSize: '13px', color: 'var(--text-muted)' }}><Calendar size={14} style={{ marginRight: '6px', display: 'inline', color: 'var(--secondary)' }}/> Modify Validity For {deal.name}</label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <span style={{ width: '40px', fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Starts</span>
                          <input type="datetime-local" className="input-premium" style={{ flex: 1, padding: '10px' }} value={extendStart} onChange={e => setExtendStart(e.target.value)} required />
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <span style={{ width: '40px', fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Ends</span>
                          <input type="datetime-local" className="input-premium" style={{ flex: 1, padding: '10px' }} value={extendEnd} onChange={e => setExtendEnd(e.target.value)} required />
                        </div>
                      </div>
                      <button type="submit" className="btn-primary" style={{ marginTop: '12px', padding: '12px', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                        Confirm Extension <CheckCircle size={18} />
                      </button>
                    </form>
                  )}
                </div>
              ))}
              {activeDeals.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No live deals within this timeframe.</p>}
            </div>
          )}
        </div>

        {/* Past Deals Section */}
        <div className="glass-panel" style={{ padding: '16px', border: expandedSection === 'past' ? '1px solid var(--primary)' : '1px solid var(--border-color)', transition: 'all 0.3s' }}>
          <div onClick={() => handleToggleSection('past')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h3 style={{ fontSize: '18px', margin: 0, color: 'var(--text-main)' }}>Past Deals</h3>
              <span style={{ background: 'rgba(51, 65, 85, 0.1)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>{pastDeals.length} Ended</span>
            </div>
            {expandedSection === 'past' ? <ChevronUp size={20} color="var(--primary)" /> : <ChevronDown size={20} color="var(--text-muted)" />}
          </div>

          {expandedSection === 'past' && (
            <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              {pastDeals.map(deal => (
                <div key={deal.id} className="glass-panel" style={{ display: 'flex', padding: '12px', gap: '16px', background: 'var(--bg-color)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <img src={deal.image} style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover', filter: 'grayscale(0.6)', opacity: 0.8 }} alt={deal.name} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--primary)', fontWeight: 800, letterSpacing: '-0.2px' }}>{deal.name}</h4>
                    <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>Ended: {new Date(deal.end).toLocaleDateString()}</p>
                  </div>
                  
                  {!isAssistant && (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <button onClick={() => toggleStatus(deal.id, 'active')} style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(234, 88, 12, 0.15)', color: 'var(--primary)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                        <RefreshCw size={20} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {pastDeals.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No past deals matching this timeframe.</p>}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
