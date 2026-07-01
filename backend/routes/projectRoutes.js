const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');

router
  .route('/')
  .get(protect, getProjects)
  .post(protect, authorize('Super Admin', 'HR Manager'), createProject);

router
  .route('/:id')
  .get(protect, getProjectById)
  .put(protect, authorize('Super Admin', 'HR Manager', 'Department Head'), updateProject)
  .delete(protect, authorize('Super Admin', 'HR Manager'), deleteProject);

module.exports = router;
