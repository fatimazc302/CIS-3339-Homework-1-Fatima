// Client-side validation rules. They mirror the server's Mongoose schemas so
// users get instant feedback; the server still validates every request.

const STUDENT_ID = /^\d{1,10}$/;
const PHONE = /^(?=(?:\D*\d){7,15}\D*$)[0-9()+.\-\s]+$/;
const ZIP = /^\d{5}(?:-\d{4})?$/;
const COURSE_ID = /^[A-Z0-9][A-Z0-9 -]{1,19}$/;

export const normalizeCourseId = (value) => value.trim().replace(/\s+/g, ' ').toUpperCase();

/** Each validator returns an object of { field: message } for invalid fields only. */
export function validateStudent(values) {
  const errors = {};
  const name = values.name.trim();
  const studentId = values.studentId.trim();
  const phone = values.phone.trim();
  const zip = values.zip.trim();

  if (!name) errors.name = 'Name is required.';
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!studentId) errors.studentId = 'Student ID is required.';
  else if (!STUDENT_ID.test(studentId)) errors.studentId = 'Student ID must be 1–10 digits.';

  if (!phone) errors.phone = 'Phone number is required.';
  else if (!PHONE.test(phone)) errors.phone = 'Enter 7–15 digits, e.g. 555-1234.';

  if (!zip) errors.zip = 'ZIP code is required.';
  else if (!ZIP.test(zip)) errors.zip = 'ZIP code must be 5 digits, e.g. 77001.';

  return errors;
}

export function validateCourse(values) {
  const errors = {};
  const courseId = normalizeCourseId(values.courseId);
  const name = values.name.trim();

  if (!courseId) errors.courseId = 'Course ID is required.';
  else if (!COURSE_ID.test(courseId)) {
    errors.courseId = 'Use 2–20 letters, numbers, spaces or dashes, e.g. CIS 3339.';
  }

  if (!name) errors.name = 'Course name is required.';
  else if (name.length > 150) errors.name = 'Course name must be 150 characters or fewer.';

  return errors;
}

export function validateEnrollment(values) {
  const errors = {};
  if (!values.studentId) errors.studentId = 'Choose a student.';
  if (!values.courseId) errors.courseId = 'Choose a course.';
  return errors;
}

export function validateSearch(values) {
  return values.term.trim() ? {} : { term: 'Enter a name or student ID to search.' };
}
