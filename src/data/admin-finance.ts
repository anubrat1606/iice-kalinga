export type TxnType = "payment" | "refund" | "scholarship" | "discount";
export type TxnStatus = "success" | "pending" | "refunded";

export interface Transaction {
  id: string;
  student: string;
  course: string;
  amount: number;
  type: TxnType;
  method: "Razorpay" | "UPI" | "Card" | "Net Banking" | "Cash";
  status: TxnStatus;
  date: string;
}

export const financeSummary = {
  revenue: 28640000,
  collected: 24180000,
  outstanding: 4460000,
  refunds: 186000,
};

export const txnTypeMeta: Record<TxnType, { label: string; badge: string }> = {
  payment: { label: "Payment", badge: "bg-success/12 text-success" },
  refund: { label: "Refund", badge: "bg-destructive/12 text-destructive" },
  scholarship: { label: "Scholarship", badge: "bg-info/12 text-info" },
  discount: { label: "Discount", badge: "bg-violet-500/12 text-violet-500" },
};

export const txnStatusMeta: Record<TxnStatus, { label: string; badge: string; dot: string }> = {
  success: { label: "Success", badge: "bg-success/12 text-success", dot: "bg-success" },
  pending: { label: "Pending", badge: "bg-warning/15 text-warning", dot: "bg-warning" },
  refunded: { label: "Refunded", badge: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
};

export const transactions: Transaction[] = [
  { id: "TXN-90341", student: "Rahul Jena", course: "Full-Stack Web Development", amount: 64000, type: "payment", method: "Razorpay", status: "success", date: "16 Jun 2026" },
  { id: "TXN-90338", student: "Ananya Pradhan", course: "UI/UX & Product Design", amount: 24000, type: "payment", method: "UPI", status: "pending", date: "16 Jun 2026" },
  { id: "TXN-90330", student: "Kunal Das", course: "Data Science & ML", amount: 82000, type: "payment", method: "Card", status: "success", date: "15 Jun 2026" },
  { id: "TXN-90322", student: "M. Das", course: "Digital Marketing & Growth", amount: 12000, type: "scholarship", method: "Razorpay", status: "success", date: "14 Jun 2026" },
  { id: "TXN-90315", student: "Sneha Acharya", course: "Financial Analytics & Fintech", amount: 29000, type: "payment", method: "Net Banking", status: "success", date: "13 Jun 2026" },
  { id: "TXN-90309", student: "Pratik Mishra", course: "Digital Marketing & Growth", amount: 8000, type: "refund", method: "Razorpay", status: "refunded", date: "12 Jun 2026" },
  { id: "TXN-90301", student: "Aditya Panda", course: "Cloud & DevOps Engineering", amount: 72000, type: "payment", method: "Razorpay", status: "success", date: "11 Jun 2026" },
  { id: "TXN-90295", student: "Riya Mohapatra", course: "UI/UX & Product Design", amount: 5000, type: "discount", method: "UPI", status: "success", date: "10 Jun 2026" },
  { id: "TXN-90288", student: "Soumya Ranjan", course: "Cloud & DevOps Engineering", amount: 36000, type: "payment", method: "Card", status: "pending", date: "09 Jun 2026" },
  { id: "TXN-90280", student: "Sasmita Rout", course: "Full-Stack Web Development", amount: 64000, type: "payment", method: "Razorpay", status: "success", date: "08 Jun 2026" },
  { id: "TXN-90274", student: "Manoj Patra", course: "Data Science & ML", amount: 41000, type: "payment", method: "Net Banking", status: "success", date: "07 Jun 2026" },
  { id: "TXN-90261", student: "Itishree Sahoo", course: "Digital Marketing & Growth", amount: 36000, type: "payment", method: "UPI", status: "success", date: "06 Jun 2026" },
];

export const outstandingPayments = [
  { student: "Soumya Ranjan", course: "Cloud & DevOps Engineering", due: 36000, dueDate: "30 Jun 2026" },
  { student: "Riya Mohapatra", course: "UI/UX & Product Design", due: 24000, dueDate: "28 Jun 2026" },
  { student: "Sneha Acharya", course: "Financial Analytics & Fintech", due: 29000, dueDate: "02 Jul 2026" },
  { student: "Manoj Patra", course: "Data Science & ML", due: 41000, dueDate: "05 Jul 2026" },
];
