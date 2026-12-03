import { Complaint } from '../models/Complaint.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { sendEmail } from '../utility/sendEmail.js';
import { asSafeString } from '../utility/validators.js';

const VALID_CATEGORIES = new Set([
  'Internet',
  'Electricity',
  'Water',
  'Maintenance',
  'Other',
]);

const VALID_STATUSES = new Set(['Submitted', 'In Progress', 'Resolved']);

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

export async function getComplaints(req, res, next) {
  try {
    const filter = req.user.role === 'Student' ? { submittedByRef: req.user._id } : {};
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    return res.json({ complaints: complaints.map((c) => c.toJSON()) });
  } catch (error) {
    next(error);
  }
}

export async function createComplaint(req, res, next) {
  try {
    const title = asSafeString(req.body?.title, 160);
    const category = asSafeString(req.body?.category, 40);
    const location = asSafeString(req.body?.location, 140);
    const description = asSafeString(req.body?.description, 1500);

    if (
      title.length < 4 ||
      !VALID_CATEGORIES.has(category) ||
      !location ||
      description.length < 10
    ) {
      return res.status(400).json({
        message: 'Valid title, category, location, and detailed description are required.',
      });
    }

    const complaint = await Complaint.create({
      title,
      category,
      location,
      description,
      status: 'Submitted',
      submittedByRef: req.user._id,
      submittedBy: req.user.name,
    });

    const jsonComplaint = complaint.toJSON();
    const io = req.app.get('io');
    emitToStaffAdminAndOwner(io, complaint.submittedByRef, 'complaint:created', jsonComplaint);

    const notification = await Notification.create({
      recipientRef: complaint.submittedByRef,
      audience: 'staff-admin-and-owner',
      kind: 'complaint',
      title: 'New Complaint Submitted',
      message: `${category} complaint "${title}" at ${location} is now Submitted.`,
      targetModule: 'complaints',
    });
    emitToStaffAdminAndOwner(
      io,
      complaint.submittedByRef,
      'notification:new',
      formatNotification(notification)
    );

    return res.status(201).json({ complaint: jsonComplaint });
  } catch (error) {
    next(error);
  }
}

export async function updateComplaintStatus(req, res, next) {
  try {
    const status = asSafeString(req.body?.status, 30);
    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({
        message: 'Status must be Submitted, In Progress, or Resolved.',
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    complaint.status = status;
    await complaint.save();

    const jsonComplaint = complaint.toJSON();
    const io = req.app.get('io');
    emitToStaffAdminAndOwner(io, complaint.submittedByRef, 'complaint:updated', jsonComplaint);

    const notification = await Notification.create({
      recipientRef: complaint.submittedByRef,
      audience: 'staff-admin-and-owner',
      kind: 'complaint',
      title: 'Complaint Status Updated',
      message: `Complaint "${complaint.title}" changed to ${status}.`,
      targetModule: 'complaints',
    });
    emitToStaffAdminAndOwner(
      io,
      complaint.submittedByRef,
      'notification:new',
      formatNotification(notification)
    );

    const owner = await User.findById(complaint.submittedByRef).select('email name');
    if (owner?.email) {
      sendEmail({
        to: owner.email,
        subject: `Complaint Status Update: ${status}`,
        text: `Hello ${owner.name}, your campus complaint "${complaint.title}" is now marked as ${status}.`,
      }).catch(() => {});
    }

    return res.json({ complaint: jsonComplaint });
  } catch (error) {
    next(error);
  }
}

export async function deleteComplaint(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const isOwner = String(complaint.submittedByRef) === String(req.user._id);
    const isAdmin = req.user.role === 'Admin';

    if (!isAdmin && !(isOwner && complaint.status === 'Submitted')) {
      return res.status(403).json({
        message: 'Only Admin or the owner of a Submitted complaint can remove it.',
      });
    }

    const ownerId = complaint.submittedByRef;
    await complaint.deleteOne();

    const io = req.app.get('io');
    emitToStaffAdminAndOwner(io, ownerId, 'complaint:deleted', {
      id: String(complaint._id),
    });

    return res.json({ message: 'Complaint deleted.', id: String(complaint._id) });
  } catch (error) {
    next(error);
  }
}