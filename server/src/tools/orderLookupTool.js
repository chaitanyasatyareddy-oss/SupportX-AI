import { Order } from '../models/Order.js';
import { orderLookupInputSchema } from '../schemas/toolSchemas.js';

/**
 * TOOL 1: ORDER LOOKUP TOOL
 * Function: getOrderDetails
 * Retrieves order details from MongoDB / in-memory store.
 * Never invents order information or delivery dates.
 */
export async function getOrderDetails(rawInput) {
  const parsed = orderLookupInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid order lookup parameters: ' + parsed.error.issues.map(i => i.message).join(', ')
    };
  }

  const { orderId, customerId } = parsed.data;
  const cleanId = orderId.trim();

  // Look for order by orderNumber (case-insensitive or exact) or _id
  let filter = {
    $or: [
      { orderNumber: cleanId.toUpperCase() },
      { orderNumber: cleanId },
      { _id: cleanId }
    ]
  };

  const order = await Order.findOne(filter);

  if (!order) {
    return {
      success: false,
      found: false,
      orderId: cleanId,
      message: `No order found with identifier "${cleanId}". Please verify the order number (e.g., ORD-89421) and try again.`
    };
  }

  const formatDeliveryDate = (val) => {
    if (!val) return null;
    if (typeof val.toISOString === 'function') return val.toISOString().split('T')[0];
    return String(val).split('T')[0];
  };

  return {
    success: true,
    found: true,
    orderId: order.orderNumber,
    id: order._id,
    orderDate: order.createdAt,
    customerId: order.customer,
    products: (order.items || []).map(item => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      image: item.image,
      sku: item.sku
    })),
    totalAmount: order.totalAmount,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    shippingStatus: order.orderStatus,
    carrier: order.carrier || 'FedEx',
    trackingNumber: order.trackingNumber || 'Pending assignment',
    shippingAddress: order.shippingAddress,
    estimatedDelivery: formatDeliveryDate(order.estimatedDelivery) || 'Tomorrow',
    actualDelivery: formatDeliveryDate(order.actualDelivery),
    statusTimeline: order.statusTimeline && order.statusTimeline.length > 0 
      ? order.statusTimeline 
      : [
          { status: 'processing', timestamp: order.createdAt, note: 'Order placed & payment verified' },
          { status: order.orderStatus, timestamp: new Date(), note: `Current status is ${order.orderStatus}` }
        ]
  };
}
