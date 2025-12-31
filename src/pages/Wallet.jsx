import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiCreditCard, FiPlusCircle, FiMinusCircle, FiRefreshCw, FiShield, FiClock } from 'react-icons/fi';
import { walletApi } from '../api/walletApi';
import Loader from '../components/Loader';
import './Wallet.css';

function Wallet() {
    const [wallet, setWallet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchWallet();
    }, []);

    const fetchWallet = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const response = await walletApi.getBalance();
            if (response.success) {
                setWallet(response.data);
            }
        } catch (error) {
            console.error('Error fetching wallet:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="page flex items-center justify-center">
                <Loader size="large" text="Loading wallet..." />
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>My Wallet</h1>
                        <p className="text-secondary">Manage your wallet balance</p>
                    </div>
                    <button
                        className="btn btn-secondary"
                        onClick={() => fetchWallet(true)}
                        disabled={refreshing}
                    >
                        <FiRefreshCw className={refreshing ? 'spin' : ''} />
                        Refresh
                    </button>
                </div>

                {/* Wallet Card */}
                <div className="wallet-card-container">
                    <div className="wallet-visual-card">
                        <div className="wallet-card-header">
                            <div className="wallet-chip"></div>
                            <FiCreditCard className="wallet-card-icon" />
                        </div>
                        <div className="wallet-card-balance">
                            <span className="balance-label">Available Balance</span>
                            <span className="balance-value">{formatCurrency(wallet?.availableBalance || 0)}</span>
                        </div>
                        <div className="wallet-card-footer">
                            <div className="wallet-card-id">
                                Wallet ID: {wallet?.walletId || 'N/A'}
                            </div>
                            <div className="wallet-card-updated">
                                <FiClock /> {formatDate(wallet?.lastUpdated)}
                            </div>
                        </div>
                        <div className="wallet-card-glow"></div>
                    </div>
                </div>

                {/* Balance Details */}
                <div className="balance-grid">
                    <div className="balance-item">
                        <div className="balance-item-icon total">
                            <FiCreditCard />
                        </div>
                        <div className="balance-item-info">
                            <span className="balance-item-label">Total Balance</span>
                            <span className="balance-item-value">{formatCurrency(wallet?.balance || 0)}</span>
                        </div>
                    </div>

                    <div className="balance-item">
                        <div className="balance-item-icon available">
                            <FiShield />
                        </div>
                        <div className="balance-item-info">
                            <span className="balance-item-label">Available Balance</span>
                            <span className="balance-item-value">{formatCurrency(wallet?.availableBalance || 0)}</span>
                        </div>
                    </div>

                    <div className="balance-item">
                        <div className="balance-item-icon hold">
                            <FiClock />
                        </div>
                        <div className="balance-item-info">
                            <span className="balance-item-label">On Hold</span>
                            <span className="balance-item-value">{formatCurrency(wallet?.holdAmount || 0)}</span>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="wallet-actions">
                    <Link to="/add-money" className="wallet-action-btn add">
                        <FiPlusCircle />
                        <span>Add Money</span>
                    </Link>
                    <Link to="/use-wallet" className="wallet-action-btn use">
                        <FiMinusCircle />
                        <span>Use Wallet</span>
                    </Link>
                </div>

                {/* Info Section */}
                <div className="info-card">
                    <h3>About Your Wallet</h3>
                    <ul className="info-list">
                        <li>
                            <FiShield className="info-icon" />
                            <span>Your wallet balance is secured with bank-grade encryption</span>
                        </li>
                        <li>
                            <FiClock className="info-icon" />
                            <span>Hold amounts are temporary blocks for pending transactions</span>
                        </li>
                        <li>
                            <FiCreditCard className="info-icon" />
                            <span>Available balance = Total balance - Hold amount</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default Wallet;






























