import { useState, useEffect, useCallback } from 'react';
import { getAuthToken } from '../services/api.js';
import { connectSocket, disconnectSocket } from '../services/socket.js';
import {
  chatService,
  complaintService,
  lostFoundService,
  notificationService,
  volunteerService,
} from '../services/portalService.js';

export function usePortalData(user) {
  const [lostFoundItems, setLostFoundItems] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  const fetchBackendState = useCallback(async () => {
    const token = getAuthToken();
    if (!user || !token) return;

    setIsLoading(true);
    setDataError('');
    try {
      const [lfRes, cmpRes, volRes, ntfRes, chatRes] = await Promise.all([
        lostFoundService.list(),
        complaintService.list(),
        volunteerService.list(),
        notificationService.list(),
        chatService.list(),
      ]);

      setLostFoundItems(Array.isArray(lfRes?.items) ? lfRes.items : []);
      setComplaints(Array.isArray(cmpRes?.complaints) ? cmpRes.complaints : []);
      setVolunteers(Array.isArray(volRes?.volunteers) ? volRes.volunteers : []);
      setNotifications(Array.isArray(ntfRes?.notifications) ? ntfRes.notifications : []);
      setChatMessages(Array.isArray(chatRes?.messages) ? chatRes.messages : []);
    } catch (error) {
      setDataError(error.message || 'Failed to load portal data from server.');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const token = getAuthToken();
    if (!user || !token) {
      setLostFoundItems([]);
      setComplaints([]);
      setVolunteers([]);
      setNotifications([]);
      setChatMessages([]);
      setTypingUser(null);
      setDataError('');
      return;
    }

    fetchBackendState();

    const socket = connectSocket(token);
    if (!socket) return;

    const upsertById = (setter, item, prepend = true) => {
      if (!item?.id) return;
      setter((prev) => {
        const exists = prev.some((existing) => existing.id === item.id);
        if (exists) {
          return prev.map((existing) => (existing.id === item.id ? item : existing));
        }
        return prepend ? [item, ...prev] : [...prev, item];
      });
    };

    const removeById = (setter, id) => {
      setter((prev) => prev.filter((item) => item.id !== id));
    };

    const isStudent = user.role === 'Student';

    const onLostFoundCreated = (item) => upsertById(setLostFoundItems, item);
    const onLostFoundUpdated = (item) => upsertById(setLostFoundItems, item);
    const onLostFoundDeleted = ({ id }) => removeById(setLostFoundItems, id);

    const onComplaintCreated = (cmp) => {
      if (isStudent && cmp?.submittedById !== user.id) return;
      upsertById(setComplaints, cmp);
    };
    const onComplaintUpdated = (cmp) => {
      if (isStudent && cmp?.submittedById !== user.id) return;
      upsertById(setComplaints, cmp);
    };
    const onComplaintDeleted = ({ id }) => removeById(setComplaints, id);

    const onVolunteerCreated = (vol) => {
      if (isStudent && vol?.userId !== user.id) return;
      upsertById(setVolunteers, vol);
    };
    const onVolunteerUpdated = (vol) => {
      if (isStudent && vol?.userId !== user.id) return;
      upsertById(setVolunteers, vol);
    };
    const onVolunteerDeleted = ({ id }) => removeById(setVolunteers, id);

    const onNotificationNew = (ntf) => upsertById(setNotifications, ntf);

    const onChatMessage = (msg) => upsertById(setChatMessages, msg, false);
    const onChatDeleted = ({ id }) => removeById(setChatMessages, id);

    let typingTimer = null;
    const onChatTyping = (payload) => {
      if (!payload?.userName || payload.userId === user.id) return;
      setTypingUser({ channel: payload.channel, userName: payload.userName });
      if (typingTimer) clearTimeout(typingTimer);
      typingTimer = setTimeout(() => setTypingUser(null), 2200);
    };

    socket.on('lostFound:created', onLostFoundCreated);
    socket.on('lostFound:updated', onLostFoundUpdated);
    socket.on('lostFound:deleted', onLostFoundDeleted);
    socket.on('complaint:created', onComplaintCreated);
    socket.on('complaint:updated', onComplaintUpdated);
    socket.on('complaint:deleted', onComplaintDeleted);
    socket.on('volunteer:created', onVolunteerCreated);
    socket.on('volunteer:updated', onVolunteerUpdated);
    socket.on('volunteer:deleted', onVolunteerDeleted);
    socket.on('notification:new', onNotificationNew);
    socket.on('chat:message', onChatMessage);
    socket.on('chat:deleted', onChatDeleted);
    socket.on('chat:typing', onChatTyping);

    return () => {
      if (typingTimer) clearTimeout(typingTimer);
      socket.off('lostFound:created', onLostFoundCreated);
      socket.off('lostFound:updated', onLostFoundUpdated);
      socket.off('lostFound:deleted', onLostFoundDeleted);
      socket.off('complaint:created', onComplaintCreated);
      socket.off('complaint:updated', onComplaintUpdated);
      socket.off('complaint:deleted', onComplaintDeleted);
      socket.off('volunteer:created', onVolunteerCreated);
      socket.off('volunteer:updated', onVolunteerUpdated);
      socket.off('volunteer:deleted', onVolunteerDeleted);
      socket.off('notification:new', onNotificationNew);
      socket.off('chat:message', onChatMessage);
      socket.off('chat:deleted', onChatDeleted);
      socket.off('chat:typing', onChatTyping);
      disconnectSocket();
    };
  }, [user, fetchBackendState]);

  const addLostFoundItem = async (payload) => {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('type', payload.type);
    formData.append('category', payload.category);
    formData.append('location', payload.location);
    formData.append('description', payload.description);
    formData.append('keywords', JSON.stringify(payload.keywords || []));
    if (payload.imageFile) {
      formData.append('image', payload.imageFile);
    }
    const res = await lostFoundService.create(formData);
    if (res?.item) {
      setLostFoundItems((prev) =>
        prev.some((i) => i.id === res.item.id) ? prev : [res.item, ...prev]
      );
    }
  };

  const toggleLostFoundStatus = async (id, nextStatus) => {
    const res = await lostFoundService.updateStatus(id, nextStatus);
    if (res?.item) {
      setLostFoundItems((prev) => prev.map((item) => (item.id === id ? res.item : item)));
    }
  };

  const deleteLostFoundItem = async (id) => {
    await lostFoundService.remove(id);
    setLostFoundItems((prev) => prev.filter((item) => item.id !== id));
  };

  const addComplaint = async (payload) => {
    const res = await complaintService.create(payload);
    if (res?.complaint) {
      setComplaints((prev) =>
        prev.some((c) => c.id === res.complaint.id) ? prev : [res.complaint, ...prev]
      );
    }
  };

  const updateComplaintStatus = async (id, status) => {
    const res = await complaintService.updateStatus(id, status);
    if (res?.complaint) {
      setComplaints((prev) => prev.map((c) => (c.id === id ? res.complaint : c)));
    }
  };

  const deleteComplaint = async (id) => {
    await complaintService.remove(id);
    setComplaints((prev) => prev.filter((c) => c.id !== id));
  };

  const registerVolunteer = async (payload) => {
    const res = await volunteerService.register(payload);
    if (res?.volunteer) {
      setVolunteers((prev) =>
        prev.some((v) => v.id === res.volunteer.id) ? prev : [res.volunteer, ...prev]
      );
    }
  };

  const toggleVolunteerStatus = async (id, nextStatus) => {
    const res = await volunteerService.updateStatus(id, nextStatus);
    if (res?.volunteer) {
      setVolunteers((prev) => prev.map((v) => (v.id === id ? res.volunteer : v)));
    }
  };

  const deleteVolunteer = async (id) => {
    await volunteerService.remove(id);
    setVolunteers((prev) => prev.filter((v) => v.id !== id));
  };

  const sendChatMessage = async ({ channel, text }) => {
    if (!text.trim()) return;
    const res = await chatService.send({ channel, text: text.trim() });
    if (res?.message) {
      setChatMessages((prev) =>
        prev.some((m) => m.id === res.message.id) ? prev : [...prev, res.message]
      );
    }
  };

  const deleteChatMessage = async (id) => {
    await chatService.remove(id);
    setChatMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const markNotificationRead = async (id) => {
    await notificationService.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = async () => {
    await notificationService.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return {
    lostFoundItems,
    complaints,
    volunteers,
    notifications,
    chatMessages,
    typingUser,
    isLoading,
    dataError,
    refreshData: fetchBackendState,
    addLostFoundItem,
    toggleLostFoundStatus,
    deleteLostFoundItem,
    addComplaint,
    updateComplaintStatus,
    deleteComplaint,
    registerVolunteer,
    toggleVolunteerStatus,
    deleteVolunteer,
    sendChatMessage,
    deleteChatMessage,
    markNotificationRead,
    markAllNotificationsRead,
  };
}