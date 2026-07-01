const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a project name'],
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    teamMembers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
      }
    ],
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    deadline: {
      type: Date,
      required: [true, 'Please add a deadline'],
    },
    department: {
      type: String,
      required: [true, 'Please specify the department'],
      enum: ['Engineering', 'HR', 'Marketing', 'Sales', 'Product', 'Finance'],
    },
    status: {
      type: String,
      enum: ['Planning', 'Active', 'Completed', 'Delayed'],
      default: 'Planning',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Project', projectSchema);
