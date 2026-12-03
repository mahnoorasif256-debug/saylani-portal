import { Volunteer } from '../models/Volunteer.js';
import { Notification } from '../models/Notification.js';
import { sendEmail } from '../utility/sendEmail.js';
import { asSafeString } from '../utility/validators.js';

function formatNotification(doc) {
  return {
    id: String(doc._id),
    kind: doc.kind,
    title: doc.title,
    message: doc.message,
    timestamp: doc.createdAt,
    read: false,
    targetModule: doc.targetModule,
  };
}

function emitToStaffAdminAndOwner(io, ownerId, eventName, payload) {
  if (!io) return;
  io.to('role:Admin')
    .to('role:Staff')
    .to(`user:${String(ownerId)}`)
    .emit(eventName, payload);
}

export async function getVolunteers(req, res, next) {
  try {
    const filter = req.user.role === 'Student' ? { userRef: req.user._id } : {};
    const volunteers = await Volunteer.find(filter).sort({ createdAt: -1 });
    return res.json({ volunteers: volunteers.map((v) => v.toJSON()) });
  } catch (error) {
    next(error);
  }
}

export async function registerVolunteer(req, res, next) {
  try {
    const fullName = asSafeString(req.body?.fullName, 120) || req.user.name;
    const email =
      req.user.role === 'Student'
        ? req.user.email
        : asSafeString(req.body?.email, 160).toLowerCase() || req.user.email;
    const event = asSafeString(req.body?.event, 160);
    const availability = asSafeString(req.body?.availability, 120);
    const notes = asSafeString(req.body?.notes, 500);

    if (fullName.length < 2 || !event || !availability) {
      return res.status(400).json({
        message: 'Full name, campus event, and availability slot are required.',
      });
    }

    const existingVolunteer = await Volunteer.findOne({
      event,
      $or: [{ userRef: req.user._id }, { email }],
    });
    if (existingVolunteer) {
      return res.status(409).json({
        message: 'You are already registered for this event',
      });
    }

    const volunteer = await Volunteer.create({
      userRef: req.user._id,
      fullName,
      email,
      event,
      availability,
      notes,
      status: 'Registered',
    });

    const jsonVolunteer = volunteer.toJSON();
    const io = req.app.get('io');
    emitToStaffAdminAndOwner(io, volunteer.userRef, 'volunteer:created', jsonVolunteer);

    const notification = await Notification.create({
      recipientRef: volunteer.userRef,
      audience: 'staff-admin-and-owner',
      kind: 'volunteer',
      title: 'Volunteer Registration Received',
      message: `${fullName} registered for ${event} (${availability}).`,
      targetModule: 'volunteers',
    });
    emitToStaffAdminAndOwner(
      io,
      volunteer.userRef,
      'notification:new',
      formatNotification(notification)
    );

    return res.status(201).json({ volunteer: jsonVolunteer });
  } catch (error) {
    next(error);
  }
}

export async function updateVolunteerStatus(req, res, next) {
  try {
    const status = asSafeString(req.body?.status, 30);
    if (!['Registered', 'Confirmed'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be Registered or Confirmed.',
      });
    }

    const volunteer = await Volunteer.findById(req.params.id);
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer entry not found.' });
    }

    volunteer.status = status;
    await volunteer.save();

    const jsonVolunteer = volunteer.toJSON();
    const io = req.app.get('io');
    emitToStaffAdminAndOwner(io, volunteer.userRef, 'volunteer:updated', jsonVolunteer);

    const notification = await Notification.create({
      recipientRef: volunteer.userRef,
      audience: 'staff-admin-and-owner',
      kind: 'volunteer',
      title: 'Volunteer Roster Updated',
      message: `${volunteer.fullName} (${volunteer.event}) status updated to ${status}.`,
      targetModule: 'volunteers',
    });
    emitToStaffAdminAndOwner(
      io,
      volunteer.userRef,
      'notification:new',
      formatNotification(notification)
    );

    if (status === 'Confirmed' && volunteer.email) {
      sendEmail({
        to: volunteer.email,
        subject: `Volunteer Slot Confirmed: ${volunteer.event}`,
        text: `Hello ${volunteer.fullName}, your volunteer slot for ${volunteer.event} (${volunteer.availability}) is confirmed.`,
      }).catch(() => {});
    }

    return res.json({ volunteer: jsonVolunteer });
  } catch (error) {
    next(error);
  }
}

export async function deleteVolunteer(req, res, next) {
  try {
    const volunteer = await Volunteer.findById(req.params.id);
    if (!volunteer) {
      return res.status(404).json({ message: 'Volunteer entry not found.' });
    }

    const isOwner = String(volunteer.userRef) === String(req.user._id);
    const isAdmin = req.user.role === 'Admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'Only Admin or the registered volunteer can remove this entry.',
      });
    }

    const ownerId = volunteer.userRef;
    await volunteer.deleteOne();

    const io = req.app.get('io');
    emitToStaffAdminAndOwner(io, ownerId, 'volunteer:deleted', {
      id: String(volunteer._id),
    });

    return res.json({ message: 'Volunteer entry removed.', id: String(volunteer._id) });
  } catch (error) {
    next(error);
  }
}