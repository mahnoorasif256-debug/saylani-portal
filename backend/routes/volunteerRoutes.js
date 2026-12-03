import { Router } from 'express';
import {
  deleteVolunteer,
  getVolunteers,
  registerVolunteer,
  updateVolunteerStatus,
} from '../controllers/volunteerController.js';
import { authorizeRoles, protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getVolunteers);
router.post('/', registerVolunteer);
router.patch('/:id/status', authorizeRoles('Admin', 'Staff'), updateVolunteerStatus);
router.delete('/:id', deleteVolunteer);

export default router;
