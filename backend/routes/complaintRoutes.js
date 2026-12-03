import { Router } from 'express';
import {
  createComplaint,
  deleteComplaint,
  getComplaints,
  updateComplaintStatus,
} from '../controllers/complaintController.js';
import { authorizeRoles, protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getComplaints);
router.post('/', createComplaint);
router.patch('/:id/status', authorizeRoles('Admin', 'Staff'), updateComplaintStatus);
router.delete('/:id', deleteComplaint);

export default router;
