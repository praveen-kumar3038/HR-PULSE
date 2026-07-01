const mongoose = require('mongoose');

const resourceRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a request title'],
    },
    department: {
      type: String,
      required: [true, 'Please select a department'],
      enum: ['Engineering', 'HR', 'Marketing', 'Sales', 'Product', 'Finance'],
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    requiredSkills: {
      type: [String],
      required: [true, 'Please add required skills'],
    },
    project: {
      type: String,
      required: [true, 'Please specify the project assignment name'],
    },
    quantity: {
      type: Number,
      default: 1,
    },
    description: {
      type: String,
      required: [true, 'Please enter resource request description'],
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'In Progress'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ResourceRequest', resourceRequestSchema);
