const express = require('express');
const {
  createRequest,
  getRequests,
  updateRequestStatus,
} = require('../controllers/requestController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorizeRoles('CREATOR'), createRequest);
router.get('/', protect, getRequests);
router.put('/:id/status', protect, authorizeRoles('APPROVER'), updateRequestStatus);

module.exports = router;