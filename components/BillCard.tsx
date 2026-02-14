import React from 'react';
import { Bill, BillStatus, PaymentMethod } from '../types';

interface BillCardProps {
  bill: Bill;
  onStatusChange: (id: string, status: BillStatus) => void;
  onEdit: () => void;
}

const BillCard: React.FC<BillCardProps> = ({ bill, onStatusChange, onEdit }) => {
  const getDerivedStatus = (): BillStatus => {
    if (bill.status === BillStatus.PAID) return BillStatus.PAID;
    const today = new Date().toISOString().split('T')[0];
    return bill.dueDate < today ? BillStatus.OVERDUE : BillStatus.PENDING;
  };

  const derivedStatus = getDerivedStatus();

  const getStatusColor = (status: BillStatus) => {
    switch (status) {
      case BillStatus.PAID: return 'bg-green-100 text-green-700';
      case BillStatus.OVERDUE: return 'bg-pink-100 text-pink-700';
      default: return 'bg-[#D1F3FF] text-[#0096C7]';
    }
  };

  return (
    <div className="bg-[#F8F9FA] rounded-[3.5rem] p-10 shadow-sm border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group relative">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h3 className="font-black text-2xl text-[#212529] group-hover:text-[#00B4D8] transition-colors tracking-tight">{bill.vendorName}</h3>
          <div className="flex flex-col text-[11px] font-black text-[#ADB5BD] mt-3 space-y-1 uppercase tracking-[0.15em]">
            <p>INV DATE: <span className="text-[#495057] ml-1">{bill.invoiceDate}</span></p>
            {bill.invoiceNumber && <p>INV #: <span className="text-[#495057] ml-1">{bill.invoiceNumber}</span></p>}
            {bill.branch && <p className="text-[#00B4D8] mt-1 font-black">BRANCH: {bill.branch}</p>}
          </div>
        </div>
        <div className="flex flex-col items-end space-y-4">
          <span className={`px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest ${getStatusColor(derivedStatus)}`}>
            {derivedStatus}
          </span>
          <button 
            onClick={onEdit}
            className="p-3 text-gray-300 hover:text-[#FF4081] hover:bg-pink-50 rounded-2xl transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-50 shadow-sm">
          <p className="text-[10px] text-[#ADB5BD] font-black uppercase tracking-[0.15em] mb-2">Amount</p>
          <p className="font-black text-2xl text-[#212529] tracking-tighter">LKR {bill.amount.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-gray-50 shadow-sm">
          <p className="text-[10px] text-[#ADB5BD] font-black uppercase tracking-[0.15em] mb-2">Due Date</p>
          <p className="font-black text-lg text-[#495057] tracking-tight">{bill.dueDate}</p>
        </div>
      </div>

      <div className="pt-8 border-t border-gray-200 flex items-center justify-between">
        <div className="flex flex-col items-start">
          <div className="flex items-center space-x-3">
             <div className="p-2.5 bg-[#E7F5FF] rounded-2xl text-[#228BE6]">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
             </div>
             <span className="text-xs font-black text-[#495057] uppercase tracking-wide">{bill.paymentMethod}</span>
          </div>
          {bill.paymentMethod === PaymentMethod.CHEQUE && bill.chequeNumber && (
            <span className="text-[10px] font-black text-[#228BE6] mt-3 uppercase tracking-[0.2em] bg-[#E7F5FF] px-3 py-1 rounded-lg">
              CHQ: {bill.chequeNumber}
            </span>
          )}
        </div>
        
        {bill.status === BillStatus.PAID ? (
          <button 
            onClick={() => onStatusChange(bill.id, BillStatus.PENDING)}
            className="text-[11px] font-black text-[#ADB5BD] hover:text-[#FF4081] uppercase tracking-[0.2em] bg-white px-5 py-3 rounded-2xl transition-all shadow-sm border border-gray-100"
          >
            Mark Unpaid
          </button>
        ) : (
          <button 
            onClick={() => onStatusChange(bill.id, BillStatus.PAID)}
            className="text-[11px] font-black text-[#FF4081] hover:text-white hover:bg-[#FF4081] uppercase tracking-[0.2em] bg-[#FFF0F6] px-6 py-3 rounded-2xl transition-all shadow-sm active:scale-95"
          >
            Pay Now
          </button>
        )}
      </div>
    </div>
  );
};

export default BillCard;