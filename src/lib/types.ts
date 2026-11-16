export interface Profile {
  id: string;
  full_name: string;
  telegram_id: string | null;
  tradingview_username: string | null;
  broker: 'Exness' | 'Quotex';
  broker_uid: string;
  status: 'Pending' | 'Active';
  trade_volume: number;
  commission_rate: number;
  cashback_balance: number;
  indicator_access: boolean;
  created_at: string;
}

export interface WithdrawRequest {
  id: string;
  user_id: string;
  amount: number;
  binance_pay_id: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  admin_note: string | null;
  processed_at: string | null;
  created_at: string;
}
