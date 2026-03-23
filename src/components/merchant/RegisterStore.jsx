import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ImagePlus } from 'lucide-react';
// Assuming these are available in the user's project
import { TextField, Button } from '@/components/ui';
import { BrandMessage } from '@/components';
import { api } from '@api/client';
import { LocationService } from '@/services/LocationService';

const RegisterStore = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Phone, 2: OTP, 3: Store Info

    // Auth state
    const [mobile, setMobile] = useState('');
    const [otp, setOtp] = useState('');
    const [authLoading, setAuthLoading] = useState(false);

    // Store state
    const [formData, setFormData] = useState({
        name: '',
        secondaryNumber: '',
        picture: null,
        master_category_id: '',
        category_id: '',
        unit_no: '',
        road_name: '',
        area: '',
        pincode: '',
        city_name: '',
        state_name: '',
    });

    const [coords, setCoords] = useState(null);
    const [gpsLoading, setGpsLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Handlers
    const handleRequestOTP = (e) => {
        e.preventDefault();
        setAuthLoading(true);
        setTimeout(() => {
            setAuthLoading(false);
            setStep(2);
        }, 1000);
    };

    const handleVerifyOTP = (e) => {
        e.preventDefault();
        setAuthLoading(true);
        setTimeout(() => {
            setAuthLoading(false);
            if (otp === '123456') {
                setStep(3);
            } else {
                alert("Invalid OTP. Try 123456");
            }
        }, 1000);
    };

    const handleGPSDetect = async () => {
        setGpsLoading(true);
        try {
            // Stub of LocationService, assuming it exists or using native
            const pos = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject);
            });
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            setCoords({ lat, lng });

            // Mocking reverse geocoding if LocationService doesn't do it automatically
            // In reality, would fetch from Google Maps API
            setFormData(prev => ({
                ...prev,
                pincode: prev.pincode || 'Filled via GPS',
                area: prev.area || 'Filled via GPS',
                city_name: prev.city_name || 'Filled via GPS',
                state_name: prev.state_name || 'Filled via GPS'
            }));
        } catch (err) {
            alert("Please enable location permissions.");
        } finally {
            setGpsLoading(false);
        }
    };

    const handleSubmitStore = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                ...formData,
                master_category_id: parseInt(formData.master_category_id, 10) || 0,
                category_id: parseInt(formData.category_id, 10) || 0,
                latitude: coords ? parseFloat(coords.lat) : 0.0,
                longitude: coords ? parseFloat(coords.lng) : 0.0,
            };

            await api.post('/merchant/register', payload);
            navigate('/dashboard');
        } catch (err) {
            alert("Registration failed. Check inputs.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center pb-12 font-sans">
            <div className="w-full bg-white pt-10 pb-4 px-6 shadow-sm mb-6">
                <BrandMessage />
            </div>

            <div className="w-full max-w-md px-4">
                <div className="bg-white rounded-[40px] shadow-xl border border-gray-100 p-8 relative">

                    {step === 3 && (
                        <button
                            type="button"
                            onClick={handleGPSDetect}
                            disabled={gpsLoading}
                            className={`absolute top-4 right-4 p-4 rounded-2xl shadow-xl transition-all active:scale-90 z-10 flex items-center justify-center
                ${coords ? 'bg-[#D4AF37]' : 'bg-gray-900'} text-white min-h-[64px] min-w-[64px]`}
                            aria-label="Detect GPS"
                        >
                            <MapPin size={28} className={gpsLoading ? "animate-bounce" : ""} />
                        </button>
                    )}

                    {step === 1 && (
                        <form onSubmit={handleRequestOTP} className="space-y-10">
                            <div>
                                <h2 className="text-3xl font-black text-gray-900 tracking-tight">SIGN IN</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Merchant Portal</p>
                            </div>
                            <TextField
                                label="MOBILE NUMBER"
                                type="tel"
                                placeholder="Enter 10-digit number"
                                value={mobile}
                                onChange={e => setMobile(e.target.value)}
                                required
                            />
                            <Button type="submit" disabled={authLoading || mobile.length < 10} className="w-full min-h-[64px] rounded-2xl bg-gray-900 text-white font-black uppercase tracking-widest shadow-lg mt-6 active:scale-95 transition-transform">
                                {authLoading ? "SENDING..." : "GET OTP"}
                            </Button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleVerifyOTP} className="space-y-10">
                            <div>
                                <h2 className="text-3xl font-black text-gray-900 tracking-tight">VERIFY</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Enter OTP sent to {mobile}</p>
                            </div>
                            <TextField
                                label="6-DIGIT OTP"
                                type="text"
                                maxLength="6"
                                placeholder="e.g. 123456"
                                value={otp}
                                onChange={e => setOtp(e.target.value)}
                                required
                            />
                            <Button type="submit" disabled={authLoading || otp.length < 6} className="w-full min-h-[64px] rounded-2xl bg-gray-900 text-white font-black uppercase tracking-widest shadow-lg mt-6 active:scale-95 transition-transform">
                                {authLoading ? "VERIFYING..." : "VERIFY OTP"}
                            </Button>
                        </form>
                    )}

                    {step === 3 && (
                        <form onSubmit={handleSubmitStore} className="space-y-10">
                            <div className="pr-16">
                                <h2 className="text-3xl font-black text-gray-900 tracking-tight">STORE SETUP</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Register Details</p>
                            </div>

                            {/* Store Name & Picture */}
                            <TextField
                                label="STORE NAME"
                                placeholder="e.g. Josh Supermarket"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />

                            <div className="flex flex-col space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Store Picture</label>
                                <div className="w-full h-32 rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer">
                                    <ImagePlus size={32} className="mb-2" />
                                    <span className="text-sm font-semibold">Tap to Add Photo</span>
                                </div>
                            </div>

                            {/* Secondary Number */}
                            <TextField
                                label="SECONDARY NUMBER (OPTIONAL)"
                                type="tel"
                                placeholder="Alternate contact"
                                value={formData.secondaryNumber}
                                onChange={e => setFormData({ ...formData, secondaryNumber: e.target.value })}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <TextField
                                    label="MASTER CATEGORY ID"
                                    type="number"
                                    placeholder="e.g. 1"
                                    value={formData.master_category_id}
                                    onChange={e => setFormData({ ...formData, master_category_id: e.target.value })}
                                    required
                                />
                                <TextField
                                    label="CATEGORY ID"
                                    type="number"
                                    placeholder="e.g. 12"
                                    value={formData.category_id}
                                    onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                                    required
                                />
                            </div>

                            {/* Address Section */}
                            <div className="border-t border-gray-100 pt-10 space-y-10">
                                <h3 className="text-lg font-black text-gray-900 tracking-tight uppercase">Address</h3>

                                <div className="grid grid-cols-2 gap-4">
                                    <TextField
                                        label="UNIT NO"
                                        placeholder="e.g. Shop 12"
                                        value={formData.unit_no}
                                        onChange={e => setFormData({ ...formData, unit_no: e.target.value })}
                                    />
                                    <TextField
                                        label="ROAD NAME"
                                        placeholder="e.g. Main St"
                                        value={formData.road_name}
                                        onChange={e => setFormData({ ...formData, road_name: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <TextField
                                        label="AREA"
                                        placeholder="Locality"
                                        value={formData.area}
                                        onChange={e => setFormData({ ...formData, area: e.target.value })}
                                    />
                                    <TextField
                                        label="PINCODE"
                                        placeholder="e.g. 400001"
                                        value={formData.pincode}
                                        onChange={e => setFormData({ ...formData, pincode: e.target.value })}
                                    />
                                </div>

                                <TextField
                                    label="CITY"
                                    placeholder="City Name"
                                    value={formData.city_name}
                                    onChange={e => setFormData({ ...formData, city_name: e.target.value })}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={submitting}
                                className="w-full min-h-[64px] rounded-2xl bg-[#D4AF37] text-white font-black uppercase tracking-widest shadow-lg mt-6 active:scale-95 transition-transform"
                            >
                                {submitting ? "LAUNCHING..." : "LAUNCH STORE"}
                            </Button>
                        </form>
                    )}

                </div>
            </div>
        </div>
    );
};

export default RegisterStore;
