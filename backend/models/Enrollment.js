import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required.'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required.'],
    },
  },
  {
    // createdAt doubles as the enrollment date.
    timestamps: true,
    autoCreate: false,
    autoIndex: false,
  },
);

// A student can be enrolled in a given course only once.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true, name: 'student_course_unique' });
// Fast course-roster lookups and cascade deletes by course.
enrollmentSchema.index({ course: 1 }, { name: 'course_lookup' });

export const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
