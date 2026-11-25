import { Notification } from '../models/Notification.js';
import { notificationToolInputSchema } from '../schemas/toolSchemas.js';

export async function executeNotificationTool(rawInput) {
  const startTime = Date.now();
  const input = notificationToolInputSchema.parse(rawInput);

  try {
    const notification = new Notification({
      recipient: input.recipientId,
      title: input.title,
      message: input.message,
      type: input.type,
      complaint: input.complaintId || null,
      complaintNumber: input.complaintNumber || '',
    });

    await notification.save();

    console.log(`[NotificationTool] Dispatched alert to ${input.recipientId}: "${input.title}"`);

    return {
      success: true,
      notificationId: notification._id.toString(),
      recipientId: input.recipientId,
      title: input.title,
      type: input.type,
      dispatchedAt: notification.createdAt,
      durationMs: Date.now() - startTime
    };
  } catch (err) {
    return {
      success: false,
      error: err.message,
      durationMs: Date.now() - startTime
    };
  }
}
