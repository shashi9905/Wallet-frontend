import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiMinusCircle, FiCreditCard, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { walletApi } from '../api/walletApi';
import Loader from '../components/Loader';
import './UseWallet.css';

function UseWallet() {
    const navigate = useNavigate();
    const [wallet, setWallet] = useState(null);
    const [amount, setAmount] = useState('');
    const [narration, setNarration] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [txnDetails, setTxnDetails] = useState(null);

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

    const handleSubmit = async (e) => {
        e.preventDefault();

        const numAmount = parseFloat(amount);
        if (!numAmount || numAmount < 1) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (numAmount > (wallet?.availableBalance || 0)) {
            toast.error('Insufficient balance');
            return;
        }

        setSubmitting(true);
        try {
            const response = await walletApi.debit(numAmount, narration || 'Wallet usage');

            if (response.success) {
                setSuccess(true);
                setTxnDetails({
                    txnRefNo: response.txnRefNo,
                    amount: numAmount,
                    newBalance: response.newBalance
                });
                toast.success('Transaction successful!');
            } else {
                toast.error(response.message || 'Transaction failed');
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
                        <div className="success-card debit-success">
                            <div className="success-icon debit">
                                <FiCheckCircle />
                            </div>
                            <h2>Transaction Successful!</h2>
                            <p className="success-amount">{formatCurrency(txnDetails?.amount || 0)}</p>
                            <p className="success-message">has been debited from your wallet</p>

                            <div className="success-details">
                                <div className="detail-row">
                                    <span>Transaction ID</span>
                                    <span>{txnDetails?.txnRefNo}</span>
                                </div>
                                <div className="detail-row">
                                    <span>Remaining Balance</span>
                                    <span className="remaining-balance">{formatCurrency(txnDetails?.newBalance || 0)}</span>
                                </div>
                            </div>

                            <div className="success-actions">
                                <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                                    Go to Dashboard
                                </button>
                                <button className="btn btn-secondary" onClick={() => navigate('/transactions')}>
                                    View Transactions
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const availableBalance = wallet?.availableBalance || 0;
    const numAmount = parseFloat(amount) || 0;
    const isInsufficientBalance = numAmount > availableBalance;

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>Use Wallet</h1>
                        <p className="text-secondary">Pay or transfer from your wallet</p>
                    </div>
                </div>

                <div className="use-wallet-layout">
                    <div className="use-wallet-form-container">
                        <div className="card">
                            <div className="balance-display">
                                <div className="balance-info">
                                    <FiCreditCard />
                                    <div>
                                        <span className="balance-label">Available Balance</span>
                                        <span className="balance-value">{formatCurrency(availableBalance)}</span>
                                    </div>
                                </div>
                                {wallet?.holdAmount > 0 && (
                                    <div className="hold-info">
                                        <FiAlertCircle />
                                        <span>{formatCurrency(wallet.holdAmount)} on hold</span>
                                    </div>
                                )}
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Amount to Debit</label>
                                    <div className="amount-input-wrapper">
                                        <span className="currency-symbol">₹</span>
                                        <input
                                            type="text"
                                            className={`form-input amount-input ${isInsufficientBalance ? 'error' : ''}`}
                                            placeholder="0"
                                            value={amount}
                                            onChange={handleAmountChange}
                                            maxLength={6}
                                        />
                                    </div>
                                    {isInsufficientBalance && (
                                        <span className="form-error">Insufficient balance</span>
                                    )}
                                </div>

                                {amount && !isInsufficientBalance && (
                                    <div className="balance-after">
                                        <span>Balance after transaction:</span>
                                        <span className="after-value">{formatCurrency(availableBalance - numAmount)}</span>
                                    </div>
                                )}

                                <div className="form-group">
                                    <label className="form-label">Description (Optional)</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="What's this payment for?"
                                        value={narration}
                                        onChange={(e) => setNarration(e.target.value)}
                                        maxLength={255}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-danger btn-block btn-lg"
                                    disabled={submitting || !amount || isInsufficientBalance}
                                >
                                    {submitting ? (
                                        <Loader size="small" />
                                    ) : (
                                        <>
                                            <FiMinusCircle />
                                            Pay {amount ? formatCurrency(numAmount) : ''}
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="use-wallet-info">
                        <div className="info-card">
                            <h3>⚠️ Important</h3>
                            <ul className="info-list">
                                <li>Transactions cannot be reversed</li>
                                <li>Make sure the amount is correct before confirming</li>
                                <li>You can only use your available balance</li>
                                <li>Hold amounts cannot be used for transactions</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UseWallet;
