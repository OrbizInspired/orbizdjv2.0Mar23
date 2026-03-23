import React, { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

export function useStore() {
  return useContext(StoreContext);
}

export function StoreProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
  const [myStores, setMyStores] = useState(() => JSON.parse(localStorage.getItem('myStores')) || []);
  const [activeStore, setActiveStoreState] = useState(() => JSON.parse(localStorage.getItem('activeStore')) || null);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);

  const setActiveStore = (store) => {
    setActiveStoreState(store);
    if (store) localStorage.setItem('activeStore', JSON.stringify(store));
    else localStorage.removeItem('activeStore');
  };

  // When activeStore safely switches, dynamically fetch its isolated Deals
  useEffect(() => {
    if (activeStore && activeStore.id) {
       fetchActiveDeals(activeStore.id);
    } else {
       setDeals([]);
    }
  }, [activeStore]);

  const fetchActiveDeals = async (storeId) => {
    try {
      const res = await fetch(`http://localhost:3000/api/store/${storeId}/deals`);
      const data = await res.json();
      setDeals(data);
    } catch(err) {
      console.error(err);
    }
  };

  const loginUser = async (mobile) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile })
      });
      const data = await res.json();
      setCurrentUser(data.user);
      setMyStores(data.stores);
      
      localStorage.setItem('currentUser', JSON.stringify(data.user));
      localStorage.setItem('myStores', JSON.stringify(data.stores));

      if (data.stores && data.stores.length > 0) {
        setActiveStore(data.stores[0]); // explicitly fires custom setter
      } else {
        setActiveStore(null);
      }
      return data;
    } catch (err) {
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createStore = async (storeData) => {
    try {
      const res = await fetch('http://localhost:3000/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...storeData, user_id: currentUser.id })
      });
      const newStore = await res.json();
      const updatedStores = [...myStores, newStore];
      setMyStores(updatedStores);
      localStorage.setItem('myStores', JSON.stringify(updatedStores));
      setActiveStore(newStore);
      return newStore;
    } catch(err) {
      console.error(err);
      return null;
    }
  };

  const updateActiveStore = async (details) => {
    try {
       const res = await fetch(`http://localhost:3000/api/store/${activeStore.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details)
      });
      const updated = await res.json();
      // Map Role context tightly intact
      const fullyUpdated = { ...updated, role: activeStore.role };
      setActiveStore(fullyUpdated);
      const updatedArray = myStores.map(s => s.id === fullyUpdated.id ? fullyUpdated : s);
      setMyStores(updatedArray);
      localStorage.setItem('myStores', JSON.stringify(updatedArray));
    } catch(err) {
      console.log(err);
    }
  };

  const addDeal = async (deal) => {
    try {
      const res = await fetch(`http://localhost:3000/api/store/${activeStore.id}/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deal)
      });
      const inserted = await res.json();
      setDeals([inserted, ...deals]);
    } catch (err) {
      console.error("API Error adding deal:", err);
    }
  };
  
  const updateDealsArray = async (newDeals) => {
    try {
      await fetch(`http://localhost:3000/api/store/${activeStore.id}/deals`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDeals)
      });
      setDeals(newDeals);
    } catch (err) {
      console.error("API Error updating deals:", err);
    }
  };

  const inviteStaff = async (staffData, targetStoreId = activeStore?.id) => {
    if (!targetStoreId) return;
    try {
       await fetch(`http://localhost:3000/api/store/${targetStoreId}/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(staffData)
      });
      console.log('Staff actively mapped synchronously!');
    } catch(err) {
       console.error(err);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setMyStores([]);
    setActiveStore(null);
    setDeals([]);
    localStorage.clear();
  };

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: 'var(--bg-color)' }}>
        <img src="/dj-logo.png" alt="DealJosh" style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '16px', opacity: 0.5 }} />
        <h2 style={{ color: 'var(--primary)', letterSpacing: '2px', fontWeight: 800 }}>DEALJOSH</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '8px' }}>Bridging Databases...</p>
      </div>
    );
  }

  return (
    <StoreContext.Provider value={{ 
      currentUser, loginUser, logout,
      myStores, activeStore, setActiveStore, createStore, updateActiveStore, inviteStaff,
      deals, addDeal, updateDeals: updateDealsArray 
    }}>
      {children}
    </StoreContext.Provider>
  );
}
