const Employee = require('../models/Employee');
const ResourceRequest = require('../models/ResourceRequest');
const Project = require('../models/Project');

// @desc    Get dashboard statistics & charts data
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    // 1. Core Card Stats
    const totalEmployees = await Employee.countDocuments();
    const activeEmployees = await Employee.countDocuments({ status: 'Active' });
    const ongoingProjects = await Project.countDocuments({ status: 'Active' });
    const pendingRequests = await ResourceRequest.countDocuments({ status: 'Pending' });
    const approvedRequests = await ResourceRequest.countDocuments({ status: 'Approved' });
    
    // Sum quantity of all Approved and In Progress requests to calculate "Open Positions"
    const openPositionsData = await ResourceRequest.aggregate([
      { $match: { status: { $in: ['Approved', 'In Progress'] } } },
      { $group: { _id: null, total: { $sum: '$quantity' } } }
    ]);
    const openPositions = openPositionsData.length > 0 ? openPositionsData[0].total : 0;

    // 2. Department distribution (Pie Chart)
    const deptDistribution = await Employee.aggregate([
      { $group: { _id: '$department', value: { $sum: 1 } } },
      { $project: { name: '$_id', value: 1, _id: 0 } }
    ]);

    // 3. Project status breakdown
    const projectStatusStats = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // 4. Hiring trends by month (Line Chart)
    const hiringTrend = await Employee.aggregate([
      {
        $group: {
          _id: { $month: '$joinedDate' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedHiringTrend = months.map((m, index) => {
      const dbMonth = hiringTrend.find(h => h._id === (index + 1));
      return {
        month: m,
        hires: dbMonth ? dbMonth.count : 0
      };
    });

    // 5. Department performance / Average progress (Bar Chart)
    const deptPerformance = await Project.aggregate([
      {
        $group: {
          _id: '$department',
          avgProgress: { $avg: '$progress' },
          projectCount: { $sum: 1 }
        }
      },
      {
        $project: {
          department: '$_id',
          progress: { $round: ['$avgProgress', 1] },
          projects: '$projectCount',
          _id: 0
        }
      }
    ]);

    // 6. Skill demand analysis (Top skills requested in ResourceRequests)
    const skillRequests = await ResourceRequest.find({}, 'requiredSkills');
    const skillCounts = {};
    skillRequests.forEach(req => {
      req.requiredSkills.forEach(skill => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });
    
    const skillDemand = Object.keys(skillCounts).map(skill => ({
      skill,
      count: skillCounts[skill]
    })).sort((a, b) => b.count - a.count).slice(0, 6);

    // 7. Attrition / Employee status mapping
    const employeeStatuses = await Employee.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalEmployees,
          activeEmployees,
          openPositions,
          ongoingProjects,
          pendingRequests,
          approvedRequests,
        },
        charts: {
          deptDistribution,
          hiringTrend: formattedHiringTrend,
          deptPerformance,
          skillDemand,
          projectStatusStats,
          employeeStatuses
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
};
