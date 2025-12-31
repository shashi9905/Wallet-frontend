import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiCreditCard, FiPlusCircle, FiMinusCircle, FiList, FiTrendingUp, FiTrendingDown, FiDollarSign } from 'react-icons/fi';
import { walletApi } from '../api/walletApi';
import { authService } from '../services/authService';
import Loader from '../components/Loader';
import './Dashboard.css';

function Dashboard() {
    const [wallet, setWallet] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = authService.getCurrentUser();

    
    const fetchData = async () => {
        try {
            const [walletRes, txnRes] = await Promise.all([
                walletApi.getBalance(),
                walletApi.getTransactions(1, 5)
            ]);
            
            if (walletRes.success) {
                setWallet(walletRes.data);
            }
            
            if (txnRes.success) {
                setTransactions(txnRes.data.transactions);
            }
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };
    
    useEffect(() => {
        fetchData();
    }, []);
    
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
                <Loader size="large" text="Loading dashboard..." />
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                {/* Welcome Section */}
                <div className="dashboard-header">
                    <div className="welcome-section">
                        <h1>Welcome back, {user?.fullName?.split(' ')[0] || 'User'}! 👋</h1>
                        <p className="text-secondary">Here's your wallet overview</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card balance-card">
                        <div className="stat-icon">
                            <FiCreditCard />
                        </div>
                        <div className="stat-value amount-lg">
                            {formatCurrency(wallet?.balance || 0)}
                        </div>
                        <div className="stat-label">Total Balance</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                            <FiDollarSign />
                        </div>
                        <div className="stat-value">
                            {formatCurrency(wallet?.availableBalance || 0)}
                        </div>
                        <div className="stat-label">Available Balance</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                            <FiTrendingDown />
                        </div>
                        <div className="stat-value">
                            {formatCurrency(wallet?.holdAmount || 0)}
                        </div>
                        <div className="stat-label">Hold Amount</div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="section">
                    <h2 className="section-title">Quick Actions</h2>
                    <div className="quick-actions">
                        <Link to="/add-money" className="action-card">
                            <div className="action-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                <FiPlusCircle />
                            </div>
                            <span className="action-title">Add Money</span>
                        </Link>

                        <Link to="/use-wallet" className="action-card">
                            <div className="action-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                                <FiMinusCircle />
                            </div>
                            <span className="action-title">Use Wallet</span>
                        </Link>

                        <Link to="/transactions" className="action-card">
                            <div className="action-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
                                <FiList />
                            </div>
                            <span className="action-title">Transactions</span>
                        </Link>

                        <Link to="/wallet" className="action-card">
                            <div className="action-icon">
                                <FiCreditCard />
                            </div>
                            <span className="action-title">My Wallet</span>
                        </Link>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="section">
                    <div className="section-header">
                        <h2 className="section-title">Recent Transactions</h2>
                        <Link to="/transactions" className="btn btn-secondary">View All</Link>
                    </div>

                    {transactions.length === 0 ? (
                        <div className="card text-center" style={{ padding: '3rem' }}>
                            <FiList style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '1rem' }} />
                            <p className="text-muted">No transactions yet</p>
                            <Link to="/add-money" className="btn btn-primary mt-2">Add Money to Start</Link>
                        </div>
                    ) : (
                        <div className="transactions-list">
                            {transactions.map((txn) => (
                                <div key={txn.txnId} className="transaction-item">
                                    <div className="txn-icon">
                                        {txn.txnType === 'CREDIT' ? (
                                            <FiTrendingUp style={{ color: '#10b981' }} />
                                        ) : (
                                            <FiTrendingDown style={{ color: '#ef4444' }} />
                                        )}
                                    </div>
                                    <div className="txn-details">
                                        <div className="txn-narration">{txn.narration || txn.txnType}</div>
                                        <div className="txn-date">{formatDate(txn.createdOn)}</div>
                                    </div>
                                    <div className="txn-amount">
                                        <span className={`amount ${txn.txnType === 'CREDIT' ? 'amount-credit' : 'amount-debit'}`}>
                                            {txn.txnType === 'CREDIT' ? '+' : '-'}{formatCurrency(txn.amount)}
                                        </span>
                                        <span className={`badge badge-${txn.txnType.toLowerCase()}`}>{txn.txnType}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;









