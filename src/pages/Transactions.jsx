import { useState, useEffect } from 'react';
import { FiList, FiTrendingUp, FiTrendingDown, FiSearch, FiFilter, FiChevronLeft, FiChevronRight, FiDownload } from 'react-icons/fi';
import { walletApi } from '../api/walletApi';
import Loader from '../components/Loader';
import './Transactions.css';

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [filter, setFilter] = useState('all'); // all, credit, debit
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchTransactions();
    }, [page]);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const response = await walletApi.getTransactions(page, pageSize);
            if (response.success) {
                setTransactions(response.data.transactions);
                setTotalCount(response.data.totalCount);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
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
            year: 'numeric'
        });
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    const filteredTransactions = transactions.filter(txn => {
        const matchesFilter = filter === 'all' || txn.txnType.toLowerCase() === filter;
        const matchesSearch = searchTerm === '' ||
            txn.txnRefNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (txn.narration && txn.narration.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesFilter && matchesSearch;
    });

    const exportToCSV = () => {
        if (transactions.length === 0) return;

        const headers = ['Date', 'Time', 'Reference', 'Type', 'Amount', 'Opening Balance', 'Closing Balance', 'Status', 'Description'];
        const rows = transactions.map(txn => [
            formatDate(txn.createdOn),
            formatTime(txn.createdOn),
            txn.txnRefNo,
            txn.txnType,
            txn.amount,
            txn.openingBalance,
            txn.closingBalance,
            txn.status,
            txn.narration || ''
        ]);

        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1>Transactions</h1>
                        <p className="text-secondary">View your transaction history</p>
                    </div>
                    <button className="btn btn-secondary" onClick={exportToCSV} disabled={transactions.length === 0}>
                        <FiDownload />
                        Export CSV
                    </button>
                </div>

                {/* Filters */}
                <div className="filters-bar">
                    <div className="search-box">
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search by reference or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>

                    <div className="filter-tabs">
                        <button
                            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            <FiList /> All
                        </button>
                        <button
                            className={`filter-tab ${filter === 'credit' ? 'active' : ''}`}
                            onClick={() => setFilter('credit')}
                        >
                            <FiTrendingUp /> Credits
                        </button>
                        <button
                            className={`filter-tab ${filter === 'debit' ? 'active' : ''}`}
                            onClick={() => setFilter('debit')}
                        >
                            <FiTrendingDown /> Debits
                        </button>
                    </div>
                </div>

                {/* Transactions List */}
                {loading ? (
                    <div className="loading-container">
                        <Loader size="large" text="Loading transactions..." />
                    </div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="empty-state">
                        <FiList className="empty-icon" />
                        <h3>No transactions found</h3>
                        <p className="text-muted">
                            {searchTerm || filter !== 'all'
                                ? 'Try adjusting your filters'
                                : 'Your transactions will appear here'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="table-container desktop-table">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Date & Time</th>
                                        <th>Reference</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Balance</th>
                                        <th>Status</th>
                                        <th>Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTransactions.map((txn) => (
                                        <tr key={txn.txnId}>
                                            <td>
                                                <div className="date-cell">
                                                    <span className="date">{formatDate(txn.createdOn)}</span>
                                                    <span className="time">{formatTime(txn.createdOn)}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <code className="txn-ref">{txn.txnRefNo}</code>
                                            </td>
                                            <td>
                                                <span className={`badge badge-${txn.txnType.toLowerCase()}`}>
                                                    {txn.txnType === 'CREDIT' ? <FiTrendingUp /> : <FiTrendingDown />}
                                                    {txn.txnType}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`amount ${txn.txnType === 'CREDIT' ? 'amount-credit' : 'amount-debit'}`}>
                                                    {txn.txnType === 'CREDIT' ? '+' : '-'}{formatCurrency(txn.amount)}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="balance-cell">
                                                    <span className="opening">{formatCurrency(txn.openingBalance)}</span>
                                                    <span className="arrow">→</span>
                                                    <span className="closing">{formatCurrency(txn.closingBalance)}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`badge badge-${txn.status.toLowerCase()}`}>
                                                    {txn.status}
                                                </span>
                                            </td>
                                            <td className="narration">{txn.narration || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile List */}
                        <div className="mobile-transactions">
                            {filteredTransactions.map((txn) => (
                                <div key={txn.txnId} className="mobile-txn-card">
                                    <div className="mobile-txn-header">
                                        <div className="mobile-txn-icon">
                                            {txn.txnType === 'CREDIT' ? (
                                                <FiTrendingUp style={{ color: '#10b981' }} />
                                            ) : (
                                                <FiTrendingDown style={{ color: '#ef4444' }} />
                                            )}
                                        </div>
                                        <div className="mobile-txn-info">
                                            <span className="mobile-txn-narration">{txn.narration || txn.txnType}</span>
                                            <span className="mobile-txn-date">{formatDate(txn.createdOn)} • {formatTime(txn.createdOn)}</span>
                                        </div>
                                        <div className="mobile-txn-amount">
                                            <span className={`amount ${txn.txnType === 'CREDIT' ? 'amount-credit' : 'amount-debit'}`}>
                                                {txn.txnType === 'CREDIT' ? '+' : '-'}{formatCurrency(txn.amount)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="mobile-txn-details">
                                        <div className="mobile-detail">
                                            <span>Ref:</span>
                                            <code>{txn.txnRefNo}</code>
                                        </div>
                                        <div className="mobile-detail">
                                            <span>Balance:</span>
                                            <span>{formatCurrency(txn.closingBalance)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="pagination">
                                <button
                                    className="pagination-btn"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                >
                                    <FiChevronLeft /> Previous
                                </button>

                                <div className="pagination-info">
                                    Page {page} of {totalPages}
                                </div>

                                <button
                                    className="pagination-btn"
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                >
                                    Next <FiChevronRight />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default Transactions;
