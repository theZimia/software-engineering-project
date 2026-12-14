// config/studentRules.js
// ------------------------------------------------------------------
// THE ONE PLACE to change how student IDs and passwords are validated.
//
// IMPORTANT: this is *demonstration-level* validation. We do not have access
// to the university's student database, e-mail verification or OTP service,
// so the system only checks that the ID LOOKS like a student ID. The generated
// e-mail address is NOT proof that the person is really enrolled.
//
// If the university uses a different ID format, edit STUDENT_ID_PATTERN below
// (and the message). The React registration form reads these rules from the API
// (GET /api/auth/student-rules), so the frontend updates automatically.
// ------------------------------------------------------------------

// Example of a valid ID: 241400055  (exactly nine digits)
export const STUDENT_ID_PATTERN = /^\d{9}$/;
export const STUDENT_ID_MESSAGE = 'Student ID must be exactly 9 digits (example: 241400055).';

// The e-mail is generated automatically: <studentId>@<domain>
export const UNIVERSITY_EMAIL_DOMAIN = 'easternuni.edu.bd';

export const FULL_NAME_MIN_LENGTH = 2;
export const FULL_NAME_MAX_LENGTH = 100;

export const PASSWORD_MIN_LENGTH = 8;
// bcrypt silently ignores everything after 72 bytes, so longer passwords are refused.
export const PASSWORD_MAX_LENGTH = 72;

export function buildUniversityEmail(studentId) {
  return `${studentId}@${UNIVERSITY_EMAIL_DOMAIN}`;
}
