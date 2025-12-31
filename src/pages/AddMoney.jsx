import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiPlusCircle, FiCreditCard, FiDollarSign, FiCheckCircle } from 'react-icons/fi';
import { walletApi } from '../api/walletApi';
import Loader from '../components/Loader';
import './AddMoney.css';

function AddMoney() {
    const navigate = useNavigate();
    const [wallet, setWallet] = useState(null);
    const [amount, setAmount] = useState('');
    const [gateway, setGateway] = useState('Direct');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [txnDetails, setTxnDetails] = useState(null);

    const quickAmounts = [100, 500, 1000, 2000, 5000, 10000];

    useEffect(() => {
        fetchWallet();
    }, []);

    const fetchWallet = async () => {
        try {
            const response = await walletApi.getBalance();
            if (response.success) {
                setWallet(response.data);
            }
        } catch (error) {
            console.error('Error fetching wallet:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(value);
    };

    const handleAmountChange = (e) => {
        const value = e.target.value.replace(/[^0-9]/g, '');
        setAmount(value);
    };

    const handleQuickAmount = (value) => {
        setAmount(value.toString());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const numAmount = parseFloat(amount);
        if (!numAmount || numAmount < 1) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (numAmount > 100000) {
            toast.error('Maximum topup amount is ₹1,00,000');
            return;
        }

        setSubmitting(true);
        try {
            const response = await walletApi.topup(numAmount, gateway);

            if (response.success) {
                setSuccess(true);
                setTxnDetails({
                    txnRefNo: response.txnRefNo,
                    amount: numAmount,
                    newBalance: response.newBalance
                });
                toast.success('Money added successfully!');
            } else {
                toast.error(response.message || 'Failed to add money');
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="page flex items-center justify-center">
                <Loader size="large" text="Loading..." />
            </div>
        );
    }

    if (success) {
        return (
            <div className="page">
                <div className="container">
                    <div className="success-container">
                        <div className="success-card">
                            <div className="success-icon">
                                <FiCheckCircle />
                            </div>
                            <h2>Payment Successful!</h2>
                            <p className="success-amount">{formatCurrency(txnDetails?.amount || 0)}</p>
                            <p className="success-message">has been added to your wallet</p>

                            <div className="success-details">
                                <div className="detail-row">
                                    <span>Transaction ID</span>
                                    <span>{txnDetails?.txnRefNo}</span>
                                </div>
                                <div className="detail-row">
                                    <span>New Balance</span>
                                    <span className="new-balance">{formatCurrency(txnDetails?.newBalance || 0)}</span>
                                </div>
                            </div>

                            <div className="success-actions">
                                <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                                    Go to Dashboard
                                </button>
                                <button className="btn btn-secondary" onClick={() => {
                                    setSuccess(false);
                                    setAmount('');
                                    fetchWallet();
                                }}>
                                    Add More Money
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>Add Money</h1>
                        <p className="text-secondary">Top up your wallet balance</p>
                    </div>
                </div>

                <div className="add-money-layout">
                    <div className="add-money-form-container">
                        <div className="card">
                            <div className="current-balance">
                                <FiCreditCard />
                                <div>
                                    <span className="balance-label">Current Balance</span>
                                    <span className="balance-value">{formatCurrency(wallet?.balance || 0)}</span>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Enter Amount</label>
                                    <div className="amount-input-wrapper">
                                        <span className="currency-symbol">₹</span>
                                        <input
                                            type="text"
                                            className="form-input amount-input"
                                            placeholder="0"
                                            value={amount}
                                            onChange={handleAmountChange}
                                            maxLength={6}
                                        />
                                    </div>
                                </div>

                                <div className="quick-amounts">
                                    {quickAmounts.map((val) => (
                                        <button
                                            key={val}
                                            type="button"
                                            className={`quick-amount-btn ${amount === val.toString() ? 'active' : ''}`}
                                            onClick={() => handleQuickAmount(val)}
                                        >
                                            ₹{val.toLocaleString('en-IN')}
                                        </button>
                                    ))}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Payment Gateway</label>
                                    <div className="gateway-options">
                                        {['Direct', 'Razorpay', 'Cashfree', 'InstantPay'].map((gw) => (
                                            <label key={gw} className={`gateway-option ${gateway === gw ? 'active' : ''}`}>
                                                <input
                                                    type="radio"
                                                    name="gateway"
                                                    value={gw}
                                                    checked={gateway === gw}
                                                    onChange={(e) => setGateway(e.target.value)}
                                                />
                                                <span>{gw}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-success btn-block btn-lg"
                                    disabled={submitting || !amount}
                                >
                                    {submitting ? (
                                        <Loader size="small" />
                                    ) : (
                                        <>
                                            <FiPlusCircle />
                                            Add {amount ? formatCurrency(parseFloat(amount)) : 'Money'}
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="add-money-info">
                        <div className="info-card">
                            <h3>💡 Tips</h3>
                            <ul className="info-list">
                                <li>Minimum topup amount is ₹1</li>
                                <li>Maximum topup amount is ₹1,00,000</li>
                                <li>Funds are added instantly to your wallet</li>
                                <li>All transactions are secure and encrypted</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddMoney;
