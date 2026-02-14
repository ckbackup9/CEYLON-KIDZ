import React, { useState, useEffect } from 'react';
import { Bill, BillStatus, PaymentMethod } from './types';
import BillCard from './components/BillCard';
import BillForm from './components/BillForm';
import ThinkingAssistant from './components/ThinkingAssistant';

const App: React.FC = () => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [statusFilter, setStatusFilter] = useState<BillStatus | 'ALL'>('ALL');
  const [companyFilter, setCompanyFilter] = useState<string | 'ALL'>('ALL');
  const [showStatusList, setShowStatusList] = useState(false);
  const [showCompanyList, setShowCompanyList] = useState(false);
  // Kept searchQuery state in case it's used elsewhere, but removing the input from UI
  const [searchQuery, setSearchQuery] = useState('');

  const branchOptions = ['Colombo HQ', 'Gampaha Branch', 'Kandy Outlet', 'Galle Center', 'Jaffna Office'];

  // Load sample data
  useEffect(() => {
    const samples: Bill[] = [
      {
        id: '1',
        vendorName: 'Toy Supplier Global',
        invoiceNumber: 'TSG-2024-001',
        branch: 'COLOMBO HQ',
        amount: 125000.00,
        invoiceDate: '2024-03-20',
        dueDate: '2026-02-15',
        paymentMethod: PaymentMethod.CASH,
        status: BillStatus.PENDING
      },
      {
        id: '2',
        vendorName: 'Tasmo Toy',
        invoiceNumber: 'TT-9982',
        branch: 'GAMPAHA BRANCH',
        amount: 35720.00,
        invoiceDate: '2024-03-15',
        dueDate: '2026-02-11',
        paymentMethod: PaymentMethod.DEPOSIT,
        status: BillStatus.OVERDUE
      },
      {
        id: '3',
        vendorName: 'NGC toy pvt ltd',
        invoiceNumber: 'NGC-2026-X',
        branch: 'KANDY OUTLET',
        amount: 125000.00,
        invoiceDate: '2026-02-05',
        dueDate: '2026-02-15',
        paymentMethod: PaymentMethod.CHEQUE,
        chequeNumber: 'CHQ-778899',
        status: BillStatus.PENDING
      }
    ];
    setBills(samples);
  }, []);

  const handleAddBill = (newBill: Omit<Bill, 'id' | 'status'>) => {
    const bill: Bill = {
      ...newBill,
      id: Math.random().toString(36).substr(2, 9),
      status: BillStatus.PENDING
    };
    setBills(prev => [bill, ...prev]);
  };

  const handleUpdateBill = (updatedBill: Bill) => {
    setBills(prev => prev.map(b => b.id === updatedBill.id ? updatedBill : b));
    setEditingBill(null);
  };

  const handleStatusChange = (id: string, status: BillStatus) => {
    setBills(prev => prev.map(b => b.id === id ? { ...b, status } : b));
  };

  const getDerivedStatus = (bill: Bill): BillStatus => {
    if (bill.status === BillStatus.PAID) return BillStatus.PAID;
    const today = new Date().toISOString().split('T')[0];
    return bill.dueDate < today ? BillStatus.OVERDUE : BillStatus.PENDING;
  };

  // Summary Calculations
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthlyBills = bills.filter(b => b.invoiceDate.startsWith(currentMonthStr));
  const monthlyTotal = monthlyBills.reduce((acc, b) => acc + b.amount, 0);
  const monthlyPaid = monthlyBills.filter(b => b.status === BillStatus.PAID).reduce((acc, b) => acc + b.amount, 0);
  const totalPendingAmount = bills.filter(b => b.status !== BillStatus.PAID).reduce((acc, b) => acc + b.amount, 0);

  // Detail counts for Unpaid Invoices box
  const unpaidBillsCount = bills.filter(b => getDerivedStatus(b) !== BillStatus.PAID).length;
  const pendingCount = bills.filter(b => getDerivedStatus(b) === BillStatus.PENDING).length;
  const overdueCount = bills.filter(b => getDerivedStatus(b) === BillStatus.OVERDUE).length;

  const vendorSuggestions = Array.from(new Set(bills.map(b => b.vendorName)));
  const companyCounts = bills.reduce((acc, b) => {
    acc[b.vendorName] = (acc[b.vendorName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const companyPending = bills.reduce((acc, b) => {
    if (b.status !== BillStatus.PAID) {
      acc[b.vendorName] = (acc[b.vendorName] || 0) + b.amount;
    }
    return acc;
  }, {} as Record<string, number>);

  const sortedCompanyPending = (Object.entries(companyPending) as [string, number][])
    .sort(([, a], [, b]) => b - a);

  const filteredBills = bills.filter(bill => {
    const matchesStatus = statusFilter === 'ALL' || getDerivedStatus(bill) === statusFilter;
    const matchesCompany = companyFilter === 'ALL' || bill.vendorName === companyFilter;
    const matchesSearch = bill.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (bill.invoiceNumber || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesCompany && matchesSearch;
  });

  return (
    <div className="min-h-screen pb-20 bg-white">
      {/* Header */}
      <header className="px-10 py-5 flex justify-between items-center bg-white sticky top-0 z-40">
        <div className="flex items-center group cursor-pointer">
          <div className="h-12 flex items-center">
            <span className="text-2xl font-black bg-gradient-to-r from-[#00D2FF] to-[#FF4081] bg-clip-text text-transparent tracking-tighter uppercase">CEYLON KIDZ</span>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <button 
            onClick={() => setShowAddForm(true)}
            className="bg-[#FF4081] text-white px-8 py-3.5 rounded-2xl font-black hover:bg-[#E91E63] transition-all shadow-[0_10px_20px_rgba(255,64,129,0.3)] active:scale-95 flex items-center space-x-2 text-sm uppercase tracking-wider"
          >
            <span className="text-xl leading-none">+</span>
            <span>New Payment</span>
          </button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-10 pt-10">
        
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-14">
          <div className="bg-[#F8F9FA] p-10 rounded-[3rem] min-h-[280px] flex flex-col justify-center border border-gray-50/50">
            <p className="text-[#ADB5BD] text-xs font-black uppercase tracking-[0.2em] mb-4">Total Pending</p>
            <h2 className="text-[3.5rem] font-black text-[#00B4D8] tracking-tighter leading-tight">
              LKR {totalPendingAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
          </div>
          
          <div className="bg-[#F8F9FA] p-10 rounded-[3rem] min-h-[280px] flex flex-col justify-center border border-gray-50/50">
            <p className="text-[#ADB5BD] text-xs font-black uppercase tracking-[0.2em] mb-4">Unpaid Invoices</p>
            <div className="flex items-baseline space-x-6">
              <h2 className="text-[8rem] font-black text-[#212529] tracking-tighter leading-tight">
                {unpaidBillsCount}
              </h2>
              <div className="flex flex-col mb-6 space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-[#00B4D8]"></div>
                  <span className="text-[10px] font-black text-[#ADB5BD] uppercase tracking-widest">Pending: {pendingCount}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-[#FF4081]"></div>
                  <span className="text-[10px] font-black text-[#ADB5BD] uppercase tracking-widest">Overdue: {overdueCount}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#00B4D8] via-[#0096C7] to-[#FF4081] p-10 rounded-[3rem] shadow-2xl text-white relative overflow-hidden min-h-[280px]">
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Monthly Total Summary</p>
                  <p className="text-3xl font-black tracking-tight">LKR {monthlyTotal.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Paid This Month</p>
                  <p className="text-3xl font-black text-cyan-200 tracking-tight">LKR {monthlyPaid.toLocaleString()}</p>
                </div>
              </div>

              <div>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Company Pending Summary</p>
                <div className="space-y-2">
                  {sortedCompanyPending.map(([name, amount]) => (
                    <div key={name} className="flex justify-between items-center bg-white/10 rounded-2xl px-5 py-2.5 backdrop-blur-xl border border-white/5">
                      <span className="text-[11px] font-black tracking-wide truncate pr-4">{name}</span>
                      <span className="text-[11px] font-black text-white/90">LKR {amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="space-y-6 mb-16 px-2">
          
          {/* Status Row */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                setStatusFilter('ALL');
                setShowStatusList(!showStatusList);
              }}
              className={`px-8 py-3 rounded-2xl text-xs font-black transition-all shadow-md ${statusFilter === 'ALL' ? 'bg-[#00B4D8] text-white ring-4 ring-cyan-100' : 'bg-[#F1F3F5] text-[#ADB5BD]'}`}
            >
              All Payments
            </button>
            
            {(showStatusList || statusFilter !== 'ALL') && (
              <div className="flex items-center space-x-3 border-2 border-[#D0EBFF] rounded-[2rem] px-4 py-2 bg-[#F8FBFE] animate-in fade-in slide-in-from-left-4 duration-300">
                {[BillStatus.PENDING, BillStatus.PAID, BillStatus.OVERDUE].map(f => (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-6 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap ${statusFilter === f ? 'bg-white text-[#00B4D8] shadow-md ring-2 ring-[#00B4D8]' : 'text-[#ADB5BD] hover:text-[#00B4D8]'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Company Row */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                setCompanyFilter('ALL');
                setShowCompanyList(!showCompanyList);
              }}
              className={`px-8 py-3 rounded-2xl text-xs font-black transition-all shadow-md ${companyFilter === 'ALL' ? 'bg-[#FF4081] text-white ring-4 ring-pink-100' : 'bg-[#F1F3F5] text-[#ADB5BD]'}`}
            >
              All Companies ({bills.length})
            </button>
            
            {(showCompanyList || companyFilter !== 'ALL') && (
              <div className="flex items-center space-x-3 border-2 border-[#D0EBFF] rounded-[2rem] px-4 py-2 bg-[#F8FBFE] animate-in fade-in slide-in-from-left-4 duration-300">
                {Object.entries(companyCounts).map(([name, count]) => (
                  <button
                    key={name}
                    onClick={() => setCompanyFilter(name)}
                    className={`px-6 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap ${companyFilter === name ? 'bg-white text-[#FF4081] shadow-md ring-2 ring-[#FF4081]' : 'text-[#ADB5BD] hover:text-[#FF4081]'}`}
                  >
                    {name} <span className="opacity-50 font-medium text-[10px] ml-1">({count})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bill Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filteredBills.map(bill => (
            <BillCard 
              key={bill.id} 
              bill={bill} 
              onStatusChange={handleStatusChange} 
              onEdit={() => setEditingBill(bill)}
            />
          ))}
          {filteredBills.length === 0 && (
            <div className="col-span-full py-40 flex flex-col items-center justify-center text-[#ADB5BD] bg-[#F8F9FA] rounded-[4rem] border border-dashed border-[#DEE2E6]">
              <p className="text-xl font-black mb-4 tracking-tight">No records match your filters</p>
              <button 
                onClick={() => {setStatusFilter('ALL'); setCompanyFilter('ALL'); setSearchQuery(''); setShowStatusList(false); setShowCompanyList(false);}} 
                className="text-[#FF4081] font-black uppercase tracking-widest text-xs hover:underline"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Forms */}
      {showAddForm && (
        <BillForm 
          onAdd={handleAddBill} 
          onClose={() => setShowAddForm(false)} 
          vendorSuggestions={vendorSuggestions}
          branchSuggestions={branchOptions}
        />
      )}
      {editingBill && (
        <BillForm 
          initialBill={editingBill} 
          onUpdate={handleUpdateBill} 
          onClose={() => setEditingBill(null)} 
          vendorSuggestions={vendorSuggestions}
          branchSuggestions={branchOptions}
        />
      )}

      <ThinkingAssistant />
    </div>
  );
};

export default App;