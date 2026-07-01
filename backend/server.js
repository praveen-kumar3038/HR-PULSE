const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/employees', require('./routes/employeeRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Basic health check route
app.get('/', (req, res) => {
  res.send('HR Pulse API is running...');
});

// Seeding logic
const seedDatabase = async () => {
  try {
    const User = require('./models/User');
    const Employee = require('./models/Employee');
    const Project = require('./models/Project');
    const ResourceRequest = require('./models/ResourceRequest');
    const Notification = require('./models/Notification');

    const usersCount = await User.countDocuments();
    if (usersCount === 0) {
      console.log('No users found. Seeding initial data...');

      // 1. Create Users
      const superAdmin = await User.create({
        name: 'Alex Mercer',
        email: 'admin@hrpulse.com',
        password: 'password123',
        role: 'Super Admin',
      });

      const hrManager = await User.create({
        name: 'Sarah Connor',
        email: 'hr@hrpulse.com',
        password: 'password123',
        role: 'HR Manager',
      });

      const recruiter = await User.create({
        name: 'Peter Parker',
        email: 'recruiter@hrpulse.com',
        password: 'password123',
        role: 'Recruiter',
      });

      const deptHead = await User.create({
        name: 'Bruce Wayne',
        email: 'engineering@hrpulse.com',
        password: 'password123',
        role: 'Department Head',
      });

      const employeeUser = await User.create({
        name: 'Clark Kent',
        email: 'employee@hrpulse.com',
        password: 'password123',
        role: 'Employee',
      });

      console.log('Seeded users.');

      // 2. Create Projects
      const projectAlpha = await Project.create({
        name: 'Project Alpha',
        description: 'Next-generation cloud optimization portal.',
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        department: 'Engineering',
        status: 'Active',
        progress: 65,
      });

      const projectBeta = await Project.create({
        name: 'Project Beta',
        description: 'Customer loyalty web app rewrite in React.',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        department: 'Product',
        status: 'Planning',
        progress: 15,
      });

      const projectGamma = await Project.create({
        name: 'Salesforce Integration',
        description: 'Integrating internal pipeline tools with Salesforce API.',
        deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
        department: 'Sales',
        status: 'Completed',
        progress: 100,
      });

      console.log('Seeded projects.');

      // 3. Create Employees
      const emp1 = await Employee.create({
        name: 'Tony Stark',
        email: 'tony@stark.com',
        phone: '+1 (555) 019-2834',
        department: 'Engineering',
        role: 'Senior Principal Engineer',
        skills: ['React', 'Node.js', 'MongoDB', 'AWS', 'Kubernetes'],
        experienceYears: 12,
        experienceDetails: [
          { company: 'Stark Industries', role: 'CTO', duration: '8 years' },
          { company: 'Shield Tech', role: 'Senior Developer', duration: '4 years' }
        ],
        currentProject: projectAlpha._id,
        status: 'Active',
        joinedDate: new Date('2025-01-15'),
      });

      const emp2 = await Employee.create({
        name: 'Natasha Romanoff',
        email: 'natasha@shield.com',
        phone: '+1 (555) 014-9988',
        department: 'HR',
        role: 'Lead HR Operations',
        skills: ['Employee Relations', 'Conflict Resolution', 'Onboarding', 'Talent Acquisition'],
        experienceYears: 8,
        experienceDetails: [
          { company: 'KGB Logistics', role: 'HR Manager', duration: '5 years' }
        ],
        status: 'Active',
        joinedDate: new Date('2025-03-20'),
      });

      const emp3 = await Employee.create({
        name: 'Steve Rogers',
        email: 'steve@cap.com',
        phone: '+1 (555) 011-1941',
        department: 'Product',
        role: 'Principal Product Manager',
        skills: ['Agile Roadmap', 'Jira', 'UI/UX Strategy', 'Resource Management'],
        experienceYears: 10,
        experienceDetails: [
          { company: 'US Military', role: 'Operations Chief', duration: '6 years' }
        ],
        currentProject: projectBeta._id,
        status: 'Active',
        joinedDate: new Date('2025-02-10'),
      });

      const emp4 = await Employee.create({
        name: 'Wanda Maximoff',
        email: 'wanda@magic.com',
        phone: '+1 (555) 012-7485',
        department: 'Engineering',
        role: 'Full Stack Engineer',
        skills: ['React', 'CSS3', 'Framer Motion', 'Redux'],
        experienceYears: 3,
        experienceDetails: [
          { company: 'Sokovia Tech', role: 'Junior Engineer', duration: '2 years' }
        ],
        currentProject: projectAlpha._id,
        status: 'Active',
        joinedDate: new Date('2025-04-05'),
      });

      const emp5 = await Employee.create({
        name: 'Bruce Banner',
        email: 'bruce@gamma.com',
        phone: '+1 (555) 016-8347',
        department: 'Engineering',
        role: 'DevOps & Backend Engineer',
        skills: ['Docker', 'Kubernetes', 'Python', 'Go', 'AWS'],
        experienceYears: 9,
        experienceDetails: [
          { company: 'Culver University', role: 'System Admin', duration: '4 years' }
        ],
        status: 'On Leave',
        joinedDate: new Date('2025-01-20'),
      });

      // Update projectAlpha team members
      projectAlpha.teamMembers = [emp1._id, emp4._id];
      await projectAlpha.save();

      // Update projectBeta team members
      projectBeta.teamMembers = [emp3._id];
      await projectBeta.save();

      console.log('Seeded employees.');

      // 4. Seed Resource Requests
      await ResourceRequest.create({
        title: 'Senior React Developer Needed',
        department: 'Engineering',
        priority: 'High',
        requiredSkills: ['React', 'Redux', 'Tailwind CSS', 'TypeScript'],
        project: 'Project Beta',
        quantity: 2,
        description: 'Need two senior React developers to accelerate the migration of our front-end portal.',
        requestedBy: deptHead._id,
        status: 'Pending',
      });

      await ResourceRequest.create({
        title: 'DevOps Specialist',
        department: 'Engineering',
        priority: 'Critical',
        requiredSkills: ['Terraform', 'AWS', 'CI/CD Pipelines', 'Docker'],
        project: 'Project Alpha',
        quantity: 1,
        description: 'Immediate requirement for a DevOps expert to rebuild deploy pipelines and secure AWS cluster.',
        requestedBy: deptHead._id,
        status: 'Approved',
      });

      await ResourceRequest.create({
        title: 'Product Design Intern',
        department: 'Product',
        priority: 'Low',
        requiredSkills: ['Figma', 'Wireframing', 'Prototyping'],
        project: 'Project Beta',
        quantity: 1,
        description: 'Looking for a product design intern to support mockup revisions.',
        requestedBy: employeeUser._id,
        status: 'Rejected',
      });

      console.log('Seeded resource requests.');

      // 5. Seed Notifications
      await Notification.create({
        message: 'System Welcome: HR Pulse platform is fully online and ready.',
        type: 'success',
        targetRole: 'All',
      });

      await Notification.create({
        message: 'Alert: DevOps Specialist request has been APPROVED by HR Manager.',
        type: 'info',
        targetRole: 'Department Head',
      });

      await Notification.create({
        message: 'Attention: Product Design Intern request was REJECTED.',
        type: 'danger',
        targetUser: employeeUser._id,
      });

      console.log('Seeded notifications.');
      console.log('Database Seeding Complete!');
    }
  } catch (error) {
    console.error('Seeding database failed:', error.message);
  }
};

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  await seedDatabase();
});
