// Shapes database documents into the JSON the frontend receives. Works with
// both Mongoose documents and plain `.lean()` objects.

export function serializeStudent(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    studentId: doc.studentId,
    name: doc.name,
    phone: doc.phone,
    zip: doc.zip,
    createdAt: doc.createdAt,
  };
}

export function serializeCourse(doc, enrollmentCount = undefined) {
  if (!doc) return null;
  const course = {
    id: String(doc._id),
    courseId: doc.courseId,
    name: doc.name,
    createdAt: doc.createdAt,
  };
  if (enrollmentCount !== undefined) course.enrollmentCount = enrollmentCount;
  return course;
}

export function serializeEnrollment(doc, { student, course } = {}) {
  return {
    id: String(doc._id),
    enrolledAt: doc.createdAt,
    student: serializeStudent(student ?? doc.student),
    course: serializeCourse(course ?? doc.course),
  };
}
