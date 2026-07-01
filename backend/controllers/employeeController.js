const Employee = require('../models/Employee');

// @desc    Get all employees with filters and search
// @route   GET /api/employees
// @access  Private
const getEmployees = async (req, res) => {
  const { search, department, skill, status } = req.query;
  let query = {};

  // Search by name or email
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  // Filter by department
  if (department && department !== 'All') {
    query.department = department;
  }

  // Filter by status
  if (status && status !== 'All') {
    query.status = status;
  }

  // Filter by skills
  if (skill) {
    query.skills = { $in: [new RegExp(skill, 'i')] };
  }

  try {
    const employees = await Employee.find(query).populate('currentProject', 'name');
    res.json({ success: true, count: employees.length, data: employees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get employee by ID
// @route   GET /api/employees/:id
// @access  Private
const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('currentProject', 'name');
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.json({ success: true, data: employee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new employee
// @route   POST /api/employees
// @access  Private (Admin, HR, Recruiter)
const createEmployee = async (req, res) => {
  try {
    const { name, email, phone, department, role, skills, experienceYears, experienceDetails, currentProject, status } = req.body;

    const employeeExists = await Employee.findOne({ email });
    if (employeeExists) {
      return res.status(400).json({ success: false, message: 'Employee email already registered' });
    }

    const employee = await Employee.create({
      name,
      email,
      phone,
      department,
      role,
      skills: skills || [],
      experienceYears,
      experienceDetails: experienceDetails || [],
      currentProject: currentProject || null,
      status: status || 'Active',
    });

    res.status(201).json({ success: true, data: employee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (Admin, HR)
const updateEmployee = async (req, res) => {
  try {
    let employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: employee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Admin, HR)
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    await Employee.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Employee removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
