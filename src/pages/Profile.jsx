import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiUser, FiPhone, FiMail, FiCalendar, FiEdit2, FiLock, FiSave, FiX, FiCreditCard } from 'react-icons/fi';
import { walletApi } from '../api/walletApi';
import { authService } from '../services/authService';
import Loader from '../components/Loader';
import './Profile.css';

function Profile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [editForm, setEditForm] = useState({
        fullName: '',
        email: ''
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await walletApi.getProfile();
            if (response.success) {
                setProfile(response.data);
                setEditForm({
                    fullName: response.data.fullName,
                    email: response.data.email || ''
                });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateEdit = () => {
        const newErrors = {};
        if (!editForm.fullName || editForm.fullName.length < 2) {
            newErrors.fullName = 'Name must be at least 2 characters';
        }
        if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validatePassword = () => {
        const newErrors = {};
        if (!passwordForm.currentPassword) {
            newErrors.currentPassword = 'Current password is required';
        }
        if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
            newErrors.newPassword = 'New password must be at least 6 characters';
        }
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSaveProfile = async () => {
        if (!validateEdit()) return;

        setSubmitting(true);
        try {
            const response = await walletApi.updateProfile(editForm);
            if (response.success) {
                toast.success('Profile updated successfully');
                setEditing(false);
                fetchProfile();

                // Update local storage
                const user = authService.getCurrentUser();
                if (user) {
                    user.fullName = editForm.fullName;
                    user.email = editForm.email;
                    localStorage.setItem('user', JSON.stringify(user));
                }
            } else {
                toast.error(response.message || 'Failed to update profile');
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleChangePassword = async () => {
        if (!validatePassword()) return;

        setSubmitting(true);
        try {
            const response = await walletApi.changePassword(
                passwordForm.currentPassword,
                passwordForm.newPassword
            );
            if (response.success) {
                toast.success('Password changed successfully');
                setChangingPassword(false);
                setPasswordForm({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
            } else {
                toast.error(response.message || 'Failed to change password');
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const cancelEdit = () => {
        setEditing(false);
        setEditForm({
            fullName: profile?.fullName || '',
            email: profile?.email || ''
        });
        setErrors({});
    };

    const cancelPasswordChange = () => {
        setChangingPassword(false);
        setPasswordForm({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        });
        setErrors({});
    };

    if (loading) {
        return (
            <div className="page flex items-center justify-center">
                <Loader size="large" text="Loading profile..." />
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>Profile</h1>
                        <p className="text-secondary">Manage your account settings</p>
                    </div>
                </div>

                <div className="profile-layout">
                    {/* Profile Card */}
                    <div className="profile-card">
                        <div className="profile-header">
                            <div className="profile-avatar">
                                {profile?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className="profile-name">
                                <h2>{profile?.fullName}</h2>
                                <span className="profile-status">
                                    {profile?.isActive ? '● Active' : '○ Inactive'}
                                </span>
                            </div>
                        </div>

                        <div className="profile-info-grid">
                            <div className="profile-info-item">
                                <FiPhone className="info-icon" />
                                <div>
                                    <span className="info-label">Mobile</span>
                                    <span className="info-value">{profile?.mobile}</span>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <FiMail className="info-icon" />
                                <div>
                                    <span className="info-label">Email</span>
                                    <span className="info-value">{profile?.email || 'Not set'}</span>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <FiCalendar className="info-icon" />
                                <div>
                                    <span className="info-label">Member Since</span>
                                    <span className="info-value">{formatDate(profile?.createdOn)}</span>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <FiCreditCard className="info-icon" />
                                <div>
                                    <span className="info-label">Wallet Balance</span>
                                    <span className="info-value">{formatCurrency(profile?.wallet?.balance || 0)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Settings Cards */}
                    <div className="settings-column">
                        {/* Edit Profile */}
                        <div className="card settings-card">
                            <div className="settings-header">
                                <h3>
                                    <FiEdit2 /> Edit Profile
                                </h3>
                                {!editing && (
                                    <button className="btn btn-secondary" onClick={() => setEditing(true)}>
                                        Edit
                                    </button>
                                )}
                            </div>

                            {editing ? (
                                <div className="edit-form">
                                    <div className="form-group">
                                        <label className="form-label">Full Name</label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            className={`form-input ${errors.fullName ? 'error' : ''}`}
                                            value={editForm.fullName}
                                            onChange={handleEditChange}
                                        />
                                        {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            className={`form-input ${errors.email ? 'error' : ''}`}
                                            value={editForm.email}
                                            onChange={handleEditChange}
                                            placeholder="Enter email address"
                                        />
                                        {errors.email && <span className="form-error">{errors.email}</span>}
                                    </div>

                                    <div className="form-actions">
                                        <button
                                            className="btn btn-primary"
                                            onClick={handleSaveProfile}
                                            disabled={submitting}
                                        >
                                            {submitting ? <Loader size="small" /> : <><FiSave /> Save Changes</>}
                                        </button>
                                        <button className="btn btn-secondary" onClick={cancelEdit}>
                                            <FiX /> Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <p className="settings-description">
                                    Update your name and email address
                                </p>
                            )}
                        </div>

                        {/* Change Password */}
                        <div className="card settings-card">
                            <div className="settings-header">
                                <h3>
                                    <FiLock /> Change Password
                                </h3>
                                {!changingPassword && (
                                    <button className="btn btn-secondary" onClick={() => setChangingPassword(true)}>
                                        Change
                                    </button>
                                )}
                            </div>

                            {changingPassword ? (
                                <div className="edit-form">
                                    <div className="form-group">
                                        <label className="form-label">Current Password</label>
                                        <input
                                            type="password"
                                            name="currentPassword"
                                            className={`form-input ${errors.currentPassword ? 'error' : ''}`}
                                            value={passwordForm.currentPassword}
                                            onChange={handlePasswordChange}
                                            placeholder="Enter current password"
                                        />
                                        {errors.currentPassword && <span className="form-error">{errors.currentPassword}</span>}
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">New Password</label>
                                        <input
                                            type="password"
                                            name="newPassword"
                                            className={`form-input ${errors.newPassword ? 'error' : ''}`}
                                            value={passwordForm.newPassword}
                                            onChange={handlePasswordChange}
                                            placeholder="Enter new password"
                                        />
                                        {errors.newPassword && <span className="form-error">{errors.newPassword}</span>}
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Confirm New Password</label>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                                            value={passwordForm.confirmPassword}
                                            onChange={handlePasswordChange}
                                            placeholder="Confirm new password"
                                        />
                                        {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
                                    </div>

                                    <div className="form-actions">
                                        <button
                                            className="btn btn-primary"
                                            onClick={handleChangePassword}
                                            disabled={submitting}
                                        >
                                            {submitting ? <Loader size="small" /> : <><FiLock /> Update Password</>}
                                        </button>
                                        <button className="btn btn-secondary" onClick={cancelPasswordChange}>
                                            <FiX /> Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <p className="settings-description">
                                    Update your password to keep your account secure
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
