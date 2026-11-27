export interface Budget {
  id: string;
  userId: string;
  category: string;
  monthlyLimit: number;
  month: string; // format YYYY-MM
}
