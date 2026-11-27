import mongoose from 'mongoose';

export const STUDENT_ID_PATTERN = /^\d{1,10}$/;
// 7–15 digits, optionally separated by spaces, dashes, dots, parentheses or a leading +.
export const PHONE_PATTERN = /^(?=(?:\D*\d){7,15}\D*$)[0-9()+.\-\s]+$/;
export const ZIP_PATTERN = /^\d{5}(?:-\d{4})?$/;

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required.'],
      trim: true,
      match: [STUDENT_ID_PATTERN, 'Student ID must be 1–10 digits.'],
    },
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
      match: [PHONE_PATTERN, 'Phone number must contain 7–15 digits (e.g. 555-1234).'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required.'],
      trim: true,
      match: [ZIP_PATTERN, 'ZIP code must be 5 digits (or ZIP+4, e.g. 77001-1234).'],
    },
  },
  {
    timestamps: true,
    // Collections and indexes are created explicitly at startup (see db.js)
    // so the app never races against them on a brand-new database.
    autoCreate: false,
    autoIndex: false,
  },
);

// Duplicate student IDs are rejected by MongoDB itself, not just by app code.
studentSchema.index({ studentId: 1 }, { unique: true, name: 'studentId_unique' });
studentSchema.index({ name: 1 }, { name: 'name_lookup' });

export const Student = mongoose.model('Student', studentSchema);
