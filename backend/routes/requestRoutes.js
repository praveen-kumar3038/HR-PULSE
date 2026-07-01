const express = require('express');
const router = express.Router();
const {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest,
  updateRequestStatus,
  deleteRequest,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

router
  .route('/')
  .get(protect, getRequests)
  .post(protect, createRequest);

router
  .route('/:id')
  .get(protect, getRequestById)
  .put(protect, updateRequest)
  .delete(protect, deleteRequest);

router
  .route('/:id/status')
  .patch(protect, authorize('Super Admin', 'HR Manager'), updateRequestStatus);

module.exports = router;
