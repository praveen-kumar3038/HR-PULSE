const Project = require('../models/Project');
const Employee = require('../models/Employee');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  const { department, status } = req.query;
  let query = {};

  if (department && department !== 'All') {
    query.department = department;
  }

  if (status && status !== 'All') {
    query.status = status;
  }

  try {
    const projects = await Project.find(query).populate('teamMembers', 'name email role status');
    res.json({ success: true, count: projects.length, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('teamMembers', 'name email role status skills');
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private (Admin, HR Manager)
const createProject = async (req, res) => {
  const { name, description, deadline, department, teamMembers, status, progress } = req.body;

  try {
    const projectExists = await Project.findOne({ name });
    if (projectExists) {
      return res.status(400).json({ success: false, message: 'Project name already exists' });
    }

    const project = await Project.create({
      name,
      description,
      deadline,
      department,
      teamMembers: teamMembers || [],
      status: status || 'Planning',
      progress: progress || 0,
    });

    // If team members are specified, update their currentProject field in Employee schema
    if (teamMembers && teamMembers.length > 0) {
      await Employee.updateMany(
        { _id: { $in: teamMembers } },
        { currentProject: project._id }
      );
    }

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin, HR Manager, Department Head)
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const originalMembers = project.teamMembers.map(m => m.toString());
    const newMembers = req.body.teamMembers ? req.body.teamMembers.map(m => m.toString()) : originalMembers;

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Update employees who were removed
    const removedMembers = originalMembers.filter(m => !newMembers.includes(m));
    if (removedMembers.length > 0) {
      await Employee.updateMany(
        { _id: { $in: removedMembers }, currentProject: project._id },
        { currentProject: null }
      );
    }

    // Update employees who were added
    const addedMembers = newMembers.filter(m => !originalMembers.includes(m));
    if (addedMembers.length > 0) {
      await Employee.updateMany(
        { _id: { $in: addedMembers } },
        { currentProject: project._id }
      );
    }

    res.json({ success: true, data: updatedProject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin, HR Manager)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Set all team members current project to null
    await Employee.updateMany(
      { currentProject: project._id },
      { currentProject: null }
    );

    await Project.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Project removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
