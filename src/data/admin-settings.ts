export interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
  students: number;
  isPrimary: boolean;
}

export const branchesSeed: Branch[] = [
  { id: "br-1", name: "Bhubaneswar Campus", city: "Bhubaneswar", address: "Plot 21, Saheed Nagar, Odisha 751007", students: 2840, isPrimary: true },
  { id: "br-2", name: "Cuttack Centre", city: "Cuttack", address: "College Square, Cuttack, Odisha 753003", students: 1120, isPrimary: false },
  { id: "br-3", name: "Berhampur Centre", city: "Berhampur", address: "Gandhi Nagar, Berhampur, Odisha 760001", students: 860, isPrimary: false },
];

export const notificationEvents = [
  { key: "enrollment", label: "Enrollment confirmed" },
  { key: "payment", label: "Payment success" },
  { key: "exam", label: "Exam registration" },
  { key: "result", label: "Result published" },
  { key: "notes", label: "Notes uploaded" },
];

export const notificationChannels = [
  { key: "whatsapp", label: "WhatsApp" },
  { key: "sms", label: "SMS" },
  { key: "email", label: "Email" },
  { key: "in_app", label: "In-app" },
];

// Default channel matrix: event -> channel -> enabled
export const defaultNotificationMatrix: Record<string, Record<string, boolean>> = {
  enrollment: { whatsapp: true, sms: true, email: true, in_app: true },
  payment: { whatsapp: true, sms: false, email: true, in_app: true },
  exam: { whatsapp: true, sms: true, email: true, in_app: true },
  result: { whatsapp: true, sms: false, email: true, in_app: true },
  notes: { whatsapp: false, sms: false, email: true, in_app: true },
};
