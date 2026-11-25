import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';

export const getOrders = async (req, res, next) => {
  try {
    let filter = {};
    // If regular customer, show only their own orders
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    }
    // Support agents & admins can view all orders or filter by query

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let order = await Order.findOne({
      $or: [
        { orderNumber: id.toUpperCase() },
        { orderNumber: id },
        { _id: id }
      ]
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Customer can only view their own order unless agent or admin
    if (req.user.role === 'customer' && String(order.customer) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod = 'credit_card' } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
    }

    // Calculate total & build items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const prod = await Product.findById(item.productId);
      const price = prod ? (prod.discountPrice || prod.price) : (item.price || 50);
      const quantity = item.quantity || 1;
      totalAmount += price * quantity;

      orderItems.push({
        product: prod ? prod._id : null,
        name: prod ? prod.name : item.name || 'Product Item',
        price,
        quantity,
        image: prod?.images?.[0] || item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30',
        sku: prod?.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`
      });

      // Reduce product stock if exists
      if (prod && prod.stockQuantity > 0) {
        prod.stockQuantity = Math.max(0, prod.stockQuantity - quantity);
        await prod.save();
      }
    }

    const orderNumber = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const estimatedDelivery = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000); // 4 days later

    const newOrder = await Order.create({
      orderNumber,
      customer: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress: shippingAddress || {
        street: '742 Evergreen Terrace',
        city: 'Springfield',
        state: 'OR',
        zipCode: '97477',
        country: 'USA'
      },
      paymentMethod,
      paymentStatus: 'paid',
      orderStatus: 'processing',
      carrier: 'FedEx',
      trackingNumber: `FDX-${Math.floor(100000000 + Math.random() * 900000000)}`,
      estimatedDelivery,
      statusTimeline: [
        { status: 'processing', timestamp: new Date(), note: 'Order placed & payment verified successfully' }
      ]
    });

    res.status(201).json({ success: true, order: newOrder });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, trackingNumber, carrier, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (orderStatus) {
      order.orderStatus = orderStatus;
      if (!order.statusTimeline) order.statusTimeline = [];
      order.statusTimeline.push({
        status: orderStatus,
        timestamp: new Date(),
        note: note || `Status updated to ${orderStatus} by support staff`
      });
      if (orderStatus === 'delivered') {
        order.actualDelivery = new Date();
      }
    }

    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (carrier) order.carrier = carrier;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};
