
export enum Currency {
  IQD = 'IQD',
  USD = 'USD',
  EUR = 'EUR'
}

export enum TransactionType {
  RECEIPT = 'RECEIPT', 
  PAYMENT = 'PAYMENT', 
  EXCHANGE = 'EXCHANGE', 
  TRANSFER = 'TRANSFER', 
  INITIAL = 'INITIAL', // رصيد اولي
  CAPITAL = 'CAPITAL'  // رأس المال
}

export type AccountCategory = 'CUSTOMER' | 'EXPENSE' | 'INCOME' | 'EQUITY';

export type UserRole = 'ADMIN' | 'USER';

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
}

export interface Account {
  id: string;
  name: string;
  type: 'MAIN_BOX' | 'CUSTOMER' | 'SYSTEM';
  category: AccountCategory;
  createdAt: number;
}

export interface JournalEntry {
  id: string;
  transactionId: string;
  accountId: string;
  currency: Currency;
  amount: number;
  description: string;
  date: number;
}

export interface Transaction {
  id: string;
  serial: number;
  type: TransactionType;
  date: number;
  description: string;
  entries: JournalEntry[];
  createdByUserId: string;
}

export interface AccountBalance {
  iqd: number;
  usd: number;
  eur: number;
}

export interface ExchangeRateConfig {
  usdBuy: number;
  usdSell: number;
  eurBuy: number;
  eurSell: number;
}
