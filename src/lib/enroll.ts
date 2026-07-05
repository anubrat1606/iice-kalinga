/**
 * Shared student-enrolment core. Creates the login account + student record and
 * dispatches portal credentials. Used by both the admin lead-conversion flow and
 * the public pay-and-enrol flow so the two paths stay in lockstep.
 *
 * Callers must have an active Mongoose connection (await connectDB()) first.
 */

export interface EnrollInput {
  name: string;
  email: string;
  phone?: string;
  city?: string;
  course: string;
  batch?: string;
  feesTotal: number;
  feesPaid: number;
}

export interface EnrollResult {
  ok: boolean;
  duplicate?: boolean;
  studentId?: string;
  rawPassword?: string;
  message?: string;
}

export async function enrollStudent(input: EnrollInput): Promise<EnrollResult> {
  const { Student } = await import("@/models/Student");
  const { User } = await import("@/models/User");
  const { hashPassword } = await import("@/lib/auth/password");

  const email = input.email.toLowerCase().trim();
  if (!email) return { ok: false, message: "Email is required." };

  const existing = await Student.findOne({ email });
  if (existing) {
    return { ok: false, duplicate: true, studentId: existing.studentId, message: "A student with this email already exists." };
  }

  const rand = Math.floor(1000 + Math.random() * 8999);
  const studentId = `STU-${rand}`;
  const rawPassword = `IICE@${studentId}`;

  let userDoc = await User.findOne({ email });
  if (!userDoc) {
    userDoc = await User.create({
      name: input.name,
      email,
      passwordHash: await hashPassword(rawPassword),
      role: "student",
      status: "active",
      emailVerified: true,
    });
  } else {
    userDoc.role = "student";
    userDoc.status = "active";
    userDoc.emailVerified = true;
    userDoc.passwordHash = await hashPassword(rawPassword);
    await userDoc.save();
  }

  await Student.create({
    studentId,
    name: input.name,
    email,
    phone: input.phone || "",
    city: input.city || "",
    course: input.course,
    batch: input.batch || "Unassigned",
    status: "active",
    attendance: 100,
    feesTotal: input.feesTotal,
    feesPaid: input.feesPaid,
    courses: [input.course],
    user: userDoc._id,
  });

  return { ok: true, studentId, rawPassword };
}

/** Send portal login credentials to a freshly-enrolled student over SMS + email. */
export async function sendCredentials(opts: {
  name: string;
  email: string;
  phone?: string;
  course: string;
  studentId: string;
  rawPassword: string;
}) {
  const { sendSMS, sendEmail } = await import("@/lib/notifications");
  const { name, email, phone, course, studentId, rawPassword } = opts;
  const sms = `Welcome to IICE Kalinga! Your portal is ready.\nRoll No: ${studentId}\nEmail: ${email}\nPassword: ${rawPassword}\nLogin: https://iicekalinga.edu.in/login`;
  const html = `<p>Dear ${name},</p><p>You have been enrolled in <strong>${course}</strong> at IICE Kalinga.</p><p><b>Portal Login Details:</b><br/>Email: ${email}<br/>Password: <code>${rawPassword}</code><br/>Roll No: ${studentId}</p><p>Please change your password after first login.</p><p>— IICE Kalinga, Bhilai, Chhattisgarh 490006</p>`;
  await Promise.allSettled([
    phone ? sendSMS(phone, sms) : Promise.resolve(),
    sendEmail(email, "Welcome to IICE Kalinga — Your Portal Login", html),
  ]);
}
