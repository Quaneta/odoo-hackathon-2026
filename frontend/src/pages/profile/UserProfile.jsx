import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Shield,
  Lock,
  Trash2,
  CheckCircle,
  AlertCircle,
  Compass,
  CreditCard,
  X,
  BadgeCheck,
  Sparkles,
  Camera,
  KeyRound,
  ShieldCheck,
  Globe,
  Coins,
  Loader2,
  ChevronRight
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import authService from '../../services/authService';
import AppLayout from '../../layouts/AppLayout';

export default function UserProfile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'preferences' | 'security'

  // Profile state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const [travelStyle, setTravelStyle] = useState('Balanced');

  // Avatar image validation state
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  // Status messages for profile
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Deletion modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Sync state with current authenticated user
  useEffect(() => {
    if (user) {
      const derivedName = user.full_name || (user.first_name || user.last_name ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : user.username || '');
      setFullName(user.full_name || derivedName || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatar_url || '');
      setPreferredCurrency(user.preferred_currency || 'USD');
      setTravelStyle(user.travel_style || 'Balanced');
      setAvatarLoadError(false);
    }
  }, [user]);

  // Handle avatar URL input change
  const handleAvatarUrlChange = (e) => {
    setAvatarUrl(e.target.value);
    setAvatarLoadError(false);
  };

  // Helper for user initials fallback
  const getInitials = () => {
    if (fullName && fullName.trim().length > 0) {
      const parts = fullName.trim().split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return parts[0][0].toUpperCase();
    }
    if (user?.username) {
      return user.username[0].toUpperCase();
    }
    return 'U';
  };

  // URL Validation helper
  const isValidUrl = (string) => {
    if (!string || string.trim() === '') return true;
    try {
      const url = new URL(string);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
      return false;
    }
  };

  // Save Profile & Travel Preferences
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    // Validation
    if (avatarUrl && !isValidUrl(avatarUrl)) {
      setProfileError('Please enter a valid Avatar Photo URL (starting with http:// or https://)');
      return;
    }

    if (bio && bio.length > 500) {
      setProfileError('Bio cannot exceed 500 characters.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl.trim() || null,
        preferred_currency: preferredCurrency,
        travel_style: travelStyle,
      };

      const updatedUser = await authService.updateProfile(payload);
      setUser(updatedUser);
      setProfileSuccess('Profile & preferences saved successfully!');
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to update profile:', err);
      const errMsg = err.response?.data
        ? Object.entries(err.response.data)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
            .join(' | ')
        : 'Failed to update profile. Please try again.';
      setProfileError(errMsg);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Current password is required.');
      return;
    }
    if (!newPassword) {
      setPasswordError('New password is required.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_new_password: confirmPassword,
      });

      setPasswordSuccess('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to change password:', err);
      const errMsg = err.response?.data
        ? Object.entries(err.response.data)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
            .join(' | ')
        : 'Failed to change password. Please verify your current password.';
      setPasswordError(errMsg);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Confirm Account Deletion
  const handleConfirmDeleteAccount = async () => {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await authService.deleteAccount();
      logout();
      navigate('/login');
    } catch (err) {
      console.error('Failed to delete account:', err);
      setDeleteError('Failed to delete account. Please try again.');
      setIsDeleting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto py-4 sm:py-8 px-3 sm:px-6 lg:px-8 font-sans">
        
        {/* HERO PROFILE CARD WITH DECORATIVE GRADIENT BANNER */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100/80 overflow-hidden mb-6 transition-all duration-300 hover:shadow-lg">
          {/* Decorative Cover Gradient */}
          <div className="h-28 sm:h-36 bg-gradient-to-r from-[#0F2C59] via-[#00A896] to-[#0F2C59] relative overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none"></div>
            <div className="absolute top-2 left-4 flex items-center gap-1.5 text-white/70 text-xs font-medium tracking-wider uppercase">
              <Globe className="w-3.5 h-3.5" />
              <span>GlobeTrotter Passport</span>
            </div>
          </div>

          <div className="px-5 sm:px-8 pb-6 sm:pb-8 pt-0 relative">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 -mt-14 sm:-mt-16 mb-4">
              
              {/* AVATAR CONTAINER */}
              <div className="relative group">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl ring-4 ring-white shadow-lg overflow-hidden bg-gradient-to-br from-[#F86F03] to-[#d95c00] text-white font-bold text-3xl flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.02]">
                  {avatarUrl && !avatarLoadError ? (
                    <img
                      src={avatarUrl}
                      alt={fullName || 'User Avatar'}
                      onError={() => setAvatarLoadError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="tracking-wider">{getInitials()}</span>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full shadow-sm border border-gray-100">
                  <div className="w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white"></div>
                </div>
              </div>

              {/* PROFILE INFO SUMMARY */}
              <div className="flex-1 text-center sm:text-left space-y-1.5 pt-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-[#0F2C59] tracking-tight">
                    {fullName || user?.username || 'GlobeTrotter Explorer'}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-0.5 rounded-full shadow-xs">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Traveler
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs sm:text-sm text-gray-500 font-medium">
                  <span className="inline-flex items-center gap-1.5 hover:text-gray-700 transition">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    {email || 'No email associated'}
                  </span>
                  <span className="text-gray-300 hidden sm:inline">•</span>
                  <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold">
                    <Compass className="w-3 h-3 text-[#00A896]" />
                    {travelStyle} Traveler
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold">
                    <Coins className="w-3 h-3 text-[#F86F03]" />
                    {preferredCurrency}
                  </span>
                </div>
              </div>
            </div>

            {/* BIO QUOTE BOX */}
            {bio ? (
              <div className="mt-4 p-3.5 sm:p-4 bg-slate-50/80 rounded-xl border border-slate-100 text-sm text-gray-700 leading-relaxed max-w-3xl">
                <p className="italic text-gray-600">
                  "{bio}"
                </p>
              </div>
            ) : (
              <div className="mt-2 text-xs text-gray-400 italic">
                No bio provided yet. Add your travel story under Personal Information.
              </div>
            )}
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/80 mb-6 p-1.5 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          <button
            id="tab-profile"
            onClick={() => setActiveTab('profile')}
            className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'profile'
                ? 'bg-[#0F2C59] text-white shadow-md shadow-[#0F2C59]/15'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
            }`}
          >
            <User className={`w-4 h-4 ${activeTab === 'profile' ? 'text-teal-300' : 'text-gray-400'}`} />
            <span>Personal Info</span>
          </button>
          
          <button
            id="tab-preferences"
            onClick={() => setActiveTab('preferences')}
            className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'preferences'
                ? 'bg-[#0F2C59] text-white shadow-md shadow-[#0F2C59]/15'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
            }`}
          >
            <Compass className={`w-4 h-4 ${activeTab === 'preferences' ? 'text-teal-300' : 'text-gray-400'}`} />
            <span>Travel Preferences</span>
          </button>

          <button
            id="tab-security"
            onClick={() => setActiveTab('security')}
            className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'security'
                ? 'bg-[#0F2C59] text-white shadow-md shadow-[#0F2C59]/15'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
            }`}
          >
            <Shield className={`w-4 h-4 ${activeTab === 'security' ? 'text-teal-300' : 'text-gray-400'}`} />
            <span>Security & Account</span>
          </button>
        </div>

        {/* ACTIVE TAB CONTENT CARD */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-5 sm:p-8 transition-all">
          
          {/* PROFILE ALERTS */}
          {profileSuccess && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center justify-between shadow-xs animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <span className="font-semibold">{profileSuccess}</span>
              </div>
              <button 
                onClick={() => setProfileSuccess('')} 
                className="p-1 text-emerald-600 hover:text-emerald-900 rounded-lg hover:bg-emerald-100/50 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {profileError && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl flex items-center justify-between shadow-xs animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <span className="font-semibold">{profileError}</span>
              </div>
              <button 
                onClick={() => setProfileError('')} 
                className="p-1 text-rose-600 hover:text-rose-900 rounded-lg hover:bg-rose-100/50 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: PERSONAL INFORMATION */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#0F2C59] flex items-center gap-2">
                    <User className="w-5 h-5 text-[#00A896]" />
                    Personal Information
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Update your public traveler profile and personal details.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-100">
                  <Sparkles className="w-3 h-3 text-[#00A896]" />
                  Profile Details
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5" htmlFor="full-name-input">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      id="full-name-input"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#00A896]/30 focus:border-[#00A896] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white shadow-xs"
                    />
                  </div>
                </div>

                {/* Email (Protected Field) */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700" htmlFor="email-input">
                      Email Address
                    </label>
                    <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
                      Protected
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="email-input"
                      type="email"
                      value={email}
                      readOnly
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/80 text-gray-500 text-sm cursor-not-allowed outline-none shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700" htmlFor="bio-input">
                    Bio / Travel Philosophy
                  </label>
                  <span className={`text-xs font-semibold ${bio.length > 450 ? 'text-amber-600' : 'text-gray-400'}`}>
                    {bio.length} / 500
                  </span>
                </div>
                <textarea
                  id="bio-input"
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={500}
                  placeholder="Tell fellow travelers about your favorite destinations, travel style, or dream bucket list..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#00A896]/30 focus:border-[#00A896] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white resize-none shadow-xs"
                />
              </div>

              {/* Avatar Photo URL */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5" htmlFor="avatar-url-input">
                  Avatar Photo URL
                </label>
                <div className="relative">
                  <input
                    id="avatar-url-input"
                    type="url"
                    value={avatarUrl}
                    onChange={handleAvatarUrlChange}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#00A896]/30 focus:border-[#00A896] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white shadow-xs"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-gray-400" />
                  Enter a direct image link (HTTP/HTTPS) to customize your public traveler icon.
                </p>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  id="save-profile-btn"
                  type="submit"
                  disabled={isSavingProfile}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#00A896] hover:bg-[#008f80] active:scale-[0.98] text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow-md transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Save Profile</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: TRAVEL PREFERENCES */}
          {activeTab === 'preferences' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#0F2C59] flex items-center gap-2">
                    <Compass className="w-5 h-5 text-[#00A896]" />
                    Travel Preferences
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Customize your default currency and trip planning style for automated recommendations.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
                  <Coins className="w-3 h-3 text-[#F86F03]" />
                  Customized Rates
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                {/* Preferred Currency */}
                <div className="bg-slate-50/60 p-4 sm:p-5 rounded-xl border border-slate-200/80">
                  <label className="block text-xs sm:text-sm font-bold text-gray-800 mb-1 flex items-center gap-2" htmlFor="currency-select">
                    <Coins className="w-4 h-4 text-[#00A896]" />
                    Preferred Currency
                  </label>
                  <p className="text-xs text-gray-500 mb-3">
                    Used to calculate budget charts and expense totals across your trips.
                  </p>
                  <div className="relative">
                    <select
                      id="currency-select"
                      value={preferredCurrency}
                      onChange={(e) => setPreferredCurrency(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#00A896]/30 focus:border-[#00A896] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white cursor-pointer shadow-xs font-medium"
                    >
                      <option value="INR">INR (₹) - Indian Rupee</option>
                      <option value="USD">USD ($) - US Dollar</option>
                      <option value="EUR">EUR (€) - Euro</option>
                      <option value="GBP">GBP (£) - British Pound</option>
                      <option value="AUD">AUD ($) - Australian Dollar</option>
                      <option value="CAD">CAD ($) - Canadian Dollar</option>
                      <option value="JPY">JPY (¥) - Japanese Yen</option>
                    </select>
                  </div>
                </div>

                {/* Travel Style */}
                <div className="bg-slate-50/60 p-4 sm:p-5 rounded-xl border border-slate-200/80">
                  <label className="block text-xs sm:text-sm font-bold text-gray-800 mb-1 flex items-center gap-2" htmlFor="travel-style-select">
                    <Compass className="w-4 h-4 text-[#F86F03]" />
                    Travel Style
                  </label>
                  <p className="text-xs text-gray-500 mb-3">
                    Adapts AI itinerary pace and suggested activity budgets.
                  </p>
                  <div className="relative">
                    <select
                      id="travel-style-select"
                      value={travelStyle}
                      onChange={(e) => setTravelStyle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#00A896]/30 focus:border-[#00A896] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white cursor-pointer shadow-xs font-medium"
                    >
                      <option value="Budget">Budget Explorer (Smart spending & local transit)</option>
                      <option value="Balanced">Balanced (Comfortable hotels & highlights)</option>
                      <option value="Luxury">Luxury (Premium dining & stays)</option>
                      <option value="Adventure">Adventure (Outdoor & nature activities)</option>
                      <option value="Relaxed">Relaxed (Slow travel & leisure)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  id="save-preferences-btn"
                  type="submit"
                  disabled={isSavingProfile}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#00A896] hover:bg-[#008f80] active:scale-[0.98] text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow-md transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Preferences...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Save Preferences</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: SECURITY & ACCOUNT */}
          {activeTab === 'security' && (
            <div className="space-y-8">
              {/* Change Password */}
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#0F2C59] flex items-center gap-2">
                      <Lock className="w-5 h-5 text-[#0F2C59]" />
                      Security & Password
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Ensure your account remains safe with a strong, distinct password.
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                    <KeyRound className="w-3 h-3 text-[#0F2C59]" />
                    Credentials
                  </span>
                </div>

                {passwordSuccess && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center justify-between shadow-xs animate-fadeIn">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <span className="font-semibold">{passwordSuccess}</span>
                    </div>
                    <button 
                      onClick={() => setPasswordSuccess('')} 
                      className="p-1 text-emerald-600 hover:text-emerald-900 rounded-lg hover:bg-emerald-100/50 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {passwordError && (
                  <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl flex items-center justify-between shadow-xs animate-fadeIn">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <span className="font-semibold">{passwordError}</span>
                    </div>
                    <button 
                      onClick={() => setPasswordError('')} 
                      className="p-1 text-rose-600 hover:text-rose-900 rounded-lg hover:bg-rose-100/50 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="space-y-4 max-w-xl">
                  {/* Current Password */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5" htmlFor="current-password-input">
                      Current Password
                    </label>
                    <input
                      id="current-password-input"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      placeholder="Enter your current password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#0F2C59]/30 focus:border-[#0F2C59] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white shadow-xs"
                    />
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5" htmlFor="new-password-input">
                      New Password
                    </label>
                    <input
                      id="new-password-input"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="Enter new password (min. 6 characters)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#0F2C59]/30 focus:border-[#0F2C59] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white shadow-xs"
                    />
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5" htmlFor="confirm-password-input">
                      Confirm New Password
                    </label>
                    <input
                      id="confirm-password-input"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder="Confirm new password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#0F2C59]/30 focus:border-[#0F2C59] hover:border-gray-400 outline-none transition text-gray-900 text-sm bg-white shadow-xs"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="change-password-btn"
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="w-full sm:w-auto px-6 py-2.5 bg-[#0F2C59] hover:bg-[#0a1e3f] active:scale-[0.98] text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow-md transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isUpdatingPassword ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>Update Password</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* DANGER ZONE: ACCOUNT DELETION */}
              <div className="pt-6 border-t border-gray-200">
                <div className="bg-gradient-to-br from-red-50/80 to-rose-50/40 rounded-2xl p-5 sm:p-6 border border-red-200/80 space-y-3">
                  <div className="flex items-center gap-2.5 text-red-900">
                    <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-red-900">Danger Zone — Delete Account</h3>
                      <p className="text-xs text-red-600/90 font-medium">Permanent action with irreversible consequences</p>
                    </div>
                  </div>
                  
                  <p className="text-xs text-red-700/90 leading-relaxed max-w-2xl">
                    Deleting your account will permanently remove your profile, customized itineraries, budget records, and travel preferences.
                  </p>

                  <div className="pt-2">
                    <button
                      id="delete-account-trigger-btn"
                      onClick={() => setShowDeleteModal(true)}
                      className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow-md transition-all duration-150 flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete Account</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* DELETE ACCOUNT CONFIRMATION MODAL */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 space-y-4 transform transition-all animate-scaleUp">
              <div className="flex items-center gap-3.5 text-red-600">
                <div className="w-11 h-11 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Delete Account?</h3>
                  <p className="text-xs text-red-600 font-semibold">This action cannot be undone</p>
                </div>
              </div>

              <p className="text-sm text-gray-600 leading-relaxed">
                Are you sure you want to permanently delete your account? All your multi-city travel plans, itineraries, and preferences will be permanently erased.
              </p>

              {deleteError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
                  {deleteError}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  id="cancel-delete-btn"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm rounded-xl transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  id="confirm-delete-account-btn"
                  onClick={handleConfirmDeleteAccount}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Permanently Delete</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

