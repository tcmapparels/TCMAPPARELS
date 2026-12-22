
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'

import { db } from '../config/firebase'

const ORDERS_COLLECTION = 'orders'

export const firebaseOrderService = {
  async createOrder(firebaseUser, orderPayload) {
    if (!firebaseUser?.uid) {
      throw new Error('Authentication required to place an order.')
    }

    const orderRef = doc(collection(db, ORDERS_COLLECTION))
    const now = new Date().toISOString()

    const newOrder = {
      id: orderRef.id,
      userId: firebaseUser.uid,
      date: now,
      createdAt: serverTimestamp(),
      status: 'Order placed',
      // Payment must be verified by the backend before being marked paid.
      paymentStatus:
        orderPayload.paymentMethod === 'cod'
          ? 'Pending (COD)'
          : 'Payment verification pending',
      paymentMethod: orderPayload.paymentMethod,
      items: orderPayload.items,
      shippingAddress: orderPayload.shippingAddress,
      subtotal: orderPayload.subtotal,
      discount: orderPayload.discount,
      shippingFee: orderPayload.shippingFee,
      totalAmount: orderPayload.totalAmount,
      couponCode: orderPayload.couponCode || null,
      trackingSteps: [
        { label: 'Order placed', completed: true, timestamp: now },
        { label: 'Payment confirmed', completed: false, timestamp: null },
        { label: 'Packed', completed: false, timestamp: null },
        { label: 'Shipped', completed: false, timestamp: null },
        { label: 'Out for delivery', completed: false, timestamp: null },
        { label: 'Delivered', completed: false, timestamp: null },
      ],
    }

    await setDoc(orderRef, newOrder)

    return newOrder
  },

  async getOrders(uid) {
    if (!uid) {
      throw new Error('User ID is required to retrieve orders.')
    }

    const ordersQuery = query(
      collection(db, ORDERS_COLLECTION),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    )

    const snapshot = await getDocs(ordersQuery)

    return snapshot.docs.map((orderDoc) => orderDoc.data())
  },

  async getOrderById(uid, orderId) {
    if (!uid || !orderId) {
      throw new Error('User ID and order ID are required.')
    }

    const orderRef = doc(db, ORDERS_COLLECTION, orderId)
    const snapshot = await getDoc(orderRef)

    if (!snapshot.exists()) return null

    const order = snapshot.data()

    return order.userId === uid ? order : null
  },
}
