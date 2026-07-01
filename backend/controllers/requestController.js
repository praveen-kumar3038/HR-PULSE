const ResourceRequest = require('../models/ResourceRequest');
const Notification = require('../models/Notification');

// @desc    Get all resource requests with filters and search
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res) => {
  const { search, department, priority, status } = req.query;
  let query = {};

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  if (department && department !== 'All') {
    query.department = department;
  }

  if (priority && priority !== 'All') {
    query.priority = priority;
  }

  if (status && status !== 'All') {
    query.status = status;
  }

  try {
    const requests = await ResourceRequest.find(query).populate('requestedBy', 'name email role');
    res.json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get resource request by ID
// @route   GET /api/requests/:id
// @access  Private
const getRequestById = async (req, res) => {
  try {
    const request = await ResourceRequest.findById(req.params.id).populate('requestedBy', 'name email role');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Resource request not found' });
    }
    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new resource request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res) => {
  const { title, department, priority, requiredSkills, project, quantity, description } = req.body;

  try {
    const request = await ResourceRequest.create({
      title,
      department,
      priority,
      requiredSkills: typeof requiredSkills === 'string' ? requiredSkills.split(',').map(s => s.trim()) : requiredSkills,
      project,
      quantity,
      description,
      requestedBy: req.user._id,
      status: 'Pending',
    });

    // Create system notification for HR Managers and Admin
    await Notification.create({
      message: `New resource request "${title}" created by ${req.user.name} for ${department} department.`,
      type: 'info',
      targetRole: 'HR Manager',
    });

    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update resource request (general fields)
// @route   PUT /api/requests/:id
// @access  Private
const updateRequest = async (req, res) => {
  try {
    let request = await ResourceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Resource request not found' });
    }

    // Only creator or HR Manager/Admin can update
    if (request.requestedBy.toString() !== req.user._id.toString() && !['Super Admin', 'HR Manager'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this request' });
    }

    if (req.body.requiredSkills && typeof req.body.requiredSkills === 'string') {
      req.body.requiredSkills = req.body.requiredSkills.split(',').map(s => s.trim());
    }

    request = await ResourceRequest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update resource request status (Approve/Reject/In Progress)
// @route   PATCH /api/requests/:id/status
// @access  Private (Admin, HR Manager)
const updateRequestStatus = async (req, res) => {
  const { status } = req.body;

  if (!['Pending', 'Approved', 'Rejected', 'In Progress'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status type' });
  }

  try {
    const request = await ResourceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Resource request not found' });
    }

    request.status = status;
    await request.save();

    // Create notification for the user who created it
    let notificationType = 'info';
    if (status === 'Approved') notificationType = 'success';
    if (status === 'Rejected') notificationType = 'danger';

    await Notification.create({
      message: `Resource request "${request.title}" status has been updated to "${status}".`,
      type: notificationType,
      targetUser: request.requestedBy,
    });

    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete resource request
// @route   DELETE /api/requests/:id
// @access  Private
const deleteRequest = async (req, res) => {
  try {
    const request = await ResourceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Resource request not found' });
    }

    // Only creator or HR Manager/Admin can delete
    if (request.requestedBy.toString() !== req.user._id.toString() && !['Super Admin', 'HR Manager'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this request' });
    }

    await ResourceRequest.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Resource request deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest,
  updateRequestStatus,
  deleteRequest,
};
