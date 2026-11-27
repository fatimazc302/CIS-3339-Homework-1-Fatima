import mongoose from 'mongoose';

export const COURSE_ID_PATTERN = /^[A-Z0-9][A-Z0-9 -]{1,19}$/;

/**
 * Normalizes a course ID so "cis  3339" and "CIS 3339" are treated as the
 * same course: trims, collapses internal whitespace and uppercases.
 */
export function normalizeCourseId(value) {
  if (typeof value !== 'string') return value;
  return value.trim().replace(/\s+/g, ' ').toUpperCase();
}

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required.'],
      set: normalizeCourseId,
      match: [
        COURSE_ID_PATTERN,
        'Course ID must be 2–20 letters, numbers, spaces or dashes (e.g. CIS 3339).',
      ],
    },
    name: {
      type: String,
      required: [true, 'Course name is required.'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer.'],
    },
  },
  {
    timestamps: true,
    autoCreate: false,
    autoIndex: false,
  },
);

courseSchema.index({ courseId: 1 }, { unique: true, name: 'courseId_unique' });

export const Course = mongoose.model('Course', courseSchema);
