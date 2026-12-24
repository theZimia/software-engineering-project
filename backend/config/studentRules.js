// config/studentRules.js
// ------------------------------------------------------------------
// THE ONE PLACE to change how student IDs and passwords are validated.
//
// Only Boss's batch can register/login: student IDs 241400001 to 241400060.
// Login username is the university email, password is the student ID.
// Three admins: IDs ending 33, 46 and 55, admin password is 'admin'.
// ------------------------------------------------------------------

// Example of a valid ID: 241400055  (batch serial 001 to 060 only)
export const STUDENT_ID_PATTERN = /^241400(00[1-9]|0[1-5][0-9]|060)$/;
export const STUDENT_ID_MESSAGE = 'Only student IDs 241400001 to 241400060 can register.';

// The e-mail is generated automatically: <studentId>@<domain>
export const UNIVERSITY_EMAIL_DOMAIN = 'easternuni.edu.bd';

export const FULL_NAME_MIN_LENGTH = 2;
export const FULL_NAME_MAX_LENGTH = 100;

export const PASSWORD_MIN_LENGTH = 8;
// bcrypt silently ignores everything after 72 bytes, so longer passwords are refused.
export const PASSWORD_MAX_LENGTH = 72;

// The three admin student IDs.
export const ADMIN_STUDENT_IDS = ['241400033', '241400046', '241400055'];

export function buildUniversityEmail(studentId) {
  return `${studentId}@${UNIVERSITY_EMAIL_DOMAIN}`;
}

export function isValidStudentId(studentId) {
  return STUDENT_ID_PATTERN.test(studentId || '');
}
