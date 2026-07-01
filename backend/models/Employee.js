const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add employee name'],
    },
    email: {
      type: String,
      required: [true, 'Please add employee email'],
      unique: true,
    },
    phone: {
      type: String,
      required: [true, 'Please add phone number'],
    },
    department: {
      type: String,
      required: [true, 'Please specify department'],
      enum: ['Engineering', 'HR', 'Marketing', 'Sales', 'Product', 'Finance'],
    },
    role: {
      type: String,
      required: [true, 'Please specify role/title'],
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      required: [true, 'Please add years of experience'],
    },
    experienceDetails: [
      {
        company: String,
        role: String,
        duration: String,
      }
    ],
    currentProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    status: {
      type: String,
      enum: ['Active', 'On Leave', 'Suspended', 'Terminated'],
      default: 'Active',
    },
    joinedDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Employee', employeeSchema);
