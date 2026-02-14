export enum PaymentMethod {
  CASH = 'Cash Payment',
  ONLINE_TRANSFER = 'Online Transfer',
  DEPOSIT = 'Deposit Option',
  CHEQUE = 'Cheque'
}

export enum BillStatus {
  PENDING = 'Pending',
  PAID = 'Paid',
  OVERDUE = 'Overdue'
}

export interface Bill {
  id: string;
  vendorName: string;
  invoiceNumber: string;
  branch: string;
  amount: number;
  invoiceDate: string;
  dueDate: string;
  paymentMethod: PaymentMethod;
  chequeNumber?: string;
  status: BillStatus;
  notes?: string;
  imageUrl?: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}