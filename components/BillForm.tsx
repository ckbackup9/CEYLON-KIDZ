import React, { useState, useRef, useEffect } from 'react';
import { Bill, PaymentMethod, BillStatus } from '../types';
import { analyzeInvoiceImage } from '../services/geminiService';

interface BillFormProps {
  onAdd?: (bill: Omit<Bill, 'id' | 'status'>) => void;
  onUpdate?: (bill: Bill) => void;
  initialBill?: Bill;
  onClose: () => void;
  vendorSuggestions?: string[];
  branchSuggestions?: string[];
}

const BillForm: React.FC<BillFormProps> = ({ 
  onAdd, 
  onUpdate, 
  initialBill, 
  onClose, 
  vendorSuggestions = [],
  branchSuggestions = ['Colombo HQ', 'Gampaha Branch', 'Kandy Outlet']
}) => {
  const isEditMode = !!initialBill;
  
  const [formData, setFormData] = useState({
    vendorName: '',
    invoiceNumber: '',
    branch: '',
    amount: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    paymentMethod: PaymentMethod.ONLINE_TRANSFER,
    chequeNumber: '',
    notes: ''
  });
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialBill) {
      setFormData({
        vendorName: initialBill.vendorName,
        invoiceNumber: initialBill.invoiceNumber || '',
        branch: initialBill.branch || '',
        amount: initialBill.amount.toString(),
        invoiceDate: initialBill.invoiceDate,
        dueDate: initialBill.dueDate,
        paymentMethod: initialBill.paymentMethod,
        chequeNumber: initialBill.chequeNumber || '',
        notes: initialBill.notes || ''
      });
    } else {
        setFormData(prev => ({...prev, branch: branchSuggestions[0] || ''}));
    }
  }, [initialBill, branchSuggestions]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        const data = await analyzeInvoiceImage(base64);
        setFormData({
          ...formData,
          vendorName: data.vendorName || formData.vendorName,
          invoiceNumber: data.invoiceNumber || formData.invoiceNumber,
          amount: data.amount?.toString() || formData.amount,
          invoiceDate: data.invoiceDate || formData.invoiceDate,
          dueDate: data.dueDate || formData.dueDate,
          paymentMethod: Object.values(PaymentMethod).includes(data.suggestedPaymentMethod as PaymentMethod) 
            ? data.suggestedPaymentMethod as PaymentMethod 
            : formData.paymentMethod,
          notes: data.summary || formData.notes
        });
      } catch (err) {
        console.error("AI Scan failed", err);
        alert("Failed to scan invoice. Please fill details manually.");
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vendorName || !formData.amount || !formData.dueDate) return;
    
    const baseBill = {
      vendorName: formData.vendorName,
      invoiceNumber: formData.invoiceNumber,
      branch: formData.branch,
      amount: parseFloat(formData.amount),
      invoiceDate: formData.invoiceDate,
      dueDate: formData.dueDate,
      paymentMethod: formData.paymentMethod,
      chequeNumber: formData.paymentMethod === PaymentMethod.CHEQUE ? formData.chequeNumber : undefined,
      notes: formData.notes
    };

    if (isEditMode && onUpdate && initialBill) {
      onUpdate({
        ...initialBill,
        ...baseBill
      });
    } else if (onAdd) {
      onAdd(baseBill);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className={`bg-gradient-to-r ${isEditMode ? 'from-[#FF4081] to-[#E91E63]' : 'from-[#00B4D8] to-[#0096C7]'} px-8 py-6 flex justify-between items-center`}>
          <h2 className="text-white font-black text-2xl tracking-tight">
            {isEditMode ? 'Edit Payment' : 'Add Invoice'}
          </h2>
          <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-2 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-8">
          {!isEditMode && (
            <div className="mb-8">
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning}
                className={`w-full border-2 border-dashed border-cyan-100 rounded-3xl py-6 flex flex-col items-center transition-all hover:bg-cyan-50/50 hover:border-cyan-300 group ${isScanning ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isScanning ? (
                  <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#00B4D8] mb-3"></div>
                    <span className="text-[#00B4D8] font-black text-sm uppercase tracking-widest">AI Scanning...</span>
                  </div>
                ) : (
                  <>
                    <div className="bg-cyan-50 p-4 rounded-full mb-3 group-hover:scale-110 transition-transform">
                      <svg className="w-8 h-8 text-[#00B4D8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                    <span className="text-gray-700 font-black text-sm uppercase tracking-widest">Auto-Scan Invoice</span>
                  </>
                )}
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Vendor Details</label>
                <input 
                  type="text" 
                  list="vendor-suggestions"
                  value={formData.vendorName}
                  onChange={e => setFormData({...formData, vendorName: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-cyan-400 outline-none transition-all placeholder:text-gray-300" 
                  placeholder="e.g. Ceylon Kidz Toys"
                />
                <datalist id="vendor-suggestions">
                  {vendorSuggestions.map((name, index) => (
                    <option key={index} value={name} />
                  ))}
                </datalist>
              </div>
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Invoice Number</label>
                <input 
                  type="text" 
                  value={formData.invoiceNumber}
                  onChange={e => setFormData({...formData, invoiceNumber: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-cyan-400 outline-none transition-all placeholder:text-gray-300" 
                  placeholder="INV-001"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Branch</label>
                <input 
                  type="text" 
                  list="branch-suggestions"
                  value={formData.branch}
                  onChange={e => setFormData({...formData, branch: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-cyan-400 outline-none transition-all placeholder:text-gray-300" 
                  placeholder="e.g. Colombo HQ"
                />
                <datalist id="branch-suggestions">
                  {branchSuggestions.map((branch, index) => (
                    <option key={index} value={branch} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Payment Method</label>
                <select 
                  value={formData.paymentMethod}
                  onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-cyan-400 outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value={PaymentMethod.CASH}>Cash Payment</option>
                  <option value={PaymentMethod.ONLINE_TRANSFER}>Online Transfer</option>
                  <option value={PaymentMethod.DEPOSIT}>Deposit Option</option>
                  <option value={PaymentMethod.CHEQUE}>Cheque</option>
                </select>
              </div>
            </div>

            {formData.paymentMethod === PaymentMethod.CHEQUE && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Cheque Number</label>
                <input 
                  type="text" 
                  value={formData.chequeNumber}
                  onChange={e => setFormData({...formData, chequeNumber: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-cyan-400 outline-none transition-all placeholder:text-gray-300" 
                  placeholder="CHQ-123456"
                  required={formData.paymentMethod === PaymentMethod.CHEQUE}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Total Amount</label>
                <div className="relative">
                   <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">LKR</span>
                   <input 
                    type="number" 
                    step="0.01"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: e.target.value})}
                    className="w-full bg-gray-50 border-none rounded-2xl pl-12 pr-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-cyan-400 outline-none transition-all" 
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Invoice Date</label>
                <input 
                  type="date" 
                  value={formData.invoiceDate}
                  onChange={e => setFormData({...formData, invoiceDate: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-cyan-400 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Due Date</label>
                <input 
                  type="date" 
                  value={formData.dueDate}
                  onChange={e => setFormData({...formData, dueDate: e.target.value})}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-gray-800 font-bold focus:ring-2 focus:ring-pink-400 outline-none transition-all"
                />
              </div>
            </div>

            <button 
              type="submit" 
              className={`w-full bg-gradient-to-r from-[#FF4081] to-[#E91E63] text-white font-black py-4 rounded-3xl hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg mt-4 uppercase tracking-[0.2em] text-sm`}
            >
              {isEditMode ? 'Update Payment Details' : 'Securely Save Bill'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BillForm;