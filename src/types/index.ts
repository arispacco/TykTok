export interface User {
  id: string;
  username: string;
  avatarUrl: string;
  displayName: string;
}

export interface Guarantor {
  id: string;
  userId: string;
  videoId: string;
  trustScore: number;
  user: User;
}

export interface Video {
  id: string;
  sellerId: string;
  videoUrl: string;
  productName: string;
  askingPrice: number;
  seller: User;
  guarantors: Guarantor[];
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  updatedAt: string;
}

export type TransactionType =
  | 'flash_sale'
  | 'transfer'
  | 'purchase'
  | 'reward';

export interface Transaction {
  id: string;
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  type: TransactionType;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface FlashSalePayload {
  videoId: string;
  offeredPrice: number;
}

export interface FlashSaleResult {
  success: boolean;
  reason?: string;
  transactionId?: string;
  amount?: number;
  sellerId?: string;
}

export interface TransferCoinsResult {
  transaction_id: string;
}
