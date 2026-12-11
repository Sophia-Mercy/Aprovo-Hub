const Request = require('../models/Request');

// Create Request
const createRequest = async (req, res) => {
  try {
    const { title, category, priority, cost, description } = req.body;

    const newRequest = await Request.create({
      title,
      category,
      priority,
      cost,
      description,
      createdBy: req.user.id,
    });

    res.status(201).json(newRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Requests
const getRequests = async (req, res) => {
  try {
    let requests;
    if (req.user.role === 'APPROVER') {
      requests = await Request.find()
        .populate('createdBy', 'name email')
        .populate('reviewedBy', 'name')
        .sort({ createdAt: -1 });
    } else {
      requests = await Request.find({ createdBy: req.user.id })
        .populate('createdBy', 'name email')
        .populate('reviewedBy', 'name')
        .sort({ createdAt: -1 });
    }
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Approve or Reject Request
const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Critical Business Rule
    if (request.createdBy.toString() === req.user.id) {
      return res.status(403).json({
        message: 'Critical Rule Violation: You cannot approve or reject your own request.',
      });
    }

    request.status = status;
    request.reviewedBy = req.user.id;
    await request.save();

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRequest, getRequests, updateRequestStatus };