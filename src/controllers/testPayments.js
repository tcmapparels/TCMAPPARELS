"use strict";

const crypto = require("node:crypto");
const prisma = require("../config/database");

const {
  createRazorpayOrder,
  fetchPayment,
  fetchOrderPayments,
} = require("../config/razorpay");

const env = process.env;

// ==========================================
// TEST MODE CONFIGURATION
// ==========================================

const enabled = Boolean(
  env.NODE_ENV === "development" &&
  env.RAZORPAY_TEST_ENABLED === "true" &&
  env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
  env.RAZORPAY_KEY_SECRET
);

const EXPIRY_TIME = 30 * 60 * 1000;
const GATEWAY = "RAZORPAY_TEST";

// ==========================================
// ERROR HANDLING
// ==========================================

function check(condition, status = 409,
  message = "Payment state mismatch") {

  if (!condition) {
    const error = new Error(message);
    error.httpCode = status;
    throw error;
  }
}

function paymentLog(e, action) {

  const msg = String(e.message || "");

  const line = String(e.stack || "")
    .match(/testPayments\.js:(\d+):\d+/);

  const code = String(e.code || e.errorCode || "");

  const reason =
    /is not a function/.test(msg)
      ? "Check Razorpay helper exports" :
    /access denied/i.test(msg)
      ? "Access denied - check IP whitelist" :
    /authentication failed/i.test(msg)
      ? "Authentication failed" :
    /timeout|timed out/i.test(msg)
      ? "Timeout" :
    /older than 180 days/i.test(msg)
      ? "Gateway order age error" :
    /^P\d{4}$/.test(code)
      ? "Prisma error" :
    e.statusCode
      ? "Gateway request failed" :
    e.httpCode
      ? "Controller rejected request" :
      "Unexpected failure";

  console.error("PAYMENT ERROR", {
    action,
    reason,
    code: /^[A-Z0-9_]{2,32}$/.test(code)
      ? code : "-",
    gatewayHTTP: Number(e.statusCode) || "-",
    responseHTTP: Number(e.httpCode) || 502,
    controllerLine: line?.[1] || "-",
    fetchOrderPaymentsAvailable:
      typeof fetchOrderPayments === "function"
  });
}

function endpoint(action) {
  return async (req, res) => {
    try {
      check(enabled, 503, "Test payments disabled");

      const result = await action(req);

      return res.json({
        success: true,
        ...result,
      });

    } catch (error) {

      paymentLog(error, req.route?.path || "payment");

      return res.status(error.httpCode || 502).json({
        success: false,
        message: error.httpCode
          ? error.message
          : "Payment check unavailable. Retry with the same order.",
      });
    }
  };
}

// ==========================================
// SIGNATURE VERIFICATION
// ==========================================

function authenticate(data, signature, secret) {

  check(
    secret &&
    typeof signature === "string" &&
    /^[a-f0-9]{64}$/i.test(signature),
    400,
    "Invalid signature"
  );

  const expected = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest();

  const received = Buffer.from(signature, "hex");

  check(
    crypto.timingSafeEqual(expected, received),
    400,
    "Payment signature verification failed"
  );
}

// ==========================================
// ORDER EXPIRY
// ==========================================

function isExpired(order) {
  return (
    Date.now() >=
    order.createdAt.getTime() + EXPIRY_TIME
  );
}

// ==========================================
// GET CUSTOMER ORDER
// ==========================================

async function readOrder(client, id, userId) {

  const order = await client.order.findUnique({
    where: { id },

    include: {
      payments: true,

      items: {
        orderBy: {
          variantId: "asc",
        },
      },
    },
  });

  check(
    order &&
    order.userId === userId &&
    order.paymentMethod === "ONLINE",
    404,
    "Online order not found"
  );

  const payment = order.payments[0];

  check(
    order.payments.length === 1 &&
    payment.gateway === GATEWAY &&
    payment.method === "ONLINE" &&
    payment.currency === "INR" &&
    order.currency === "INR" &&
    payment.amount.toFixed(2) ===
      order.totalAmount.toFixed(2),
    409,
    "Invalid payment information"
  );

  // Convert rupees to paise
  const amount = Number(
    order.totalAmount.toFixed(2).replace(".", "")
  );

  check(
    Number.isSafeInteger(amount) && amount > 0,
    400,
    "Invalid order amount"
  );

  return {
    order,
    payment,
    amount,
  };
}

// ==========================================
// CUSTOMER AUTHENTICATION
// ==========================================

function customer(action) {

  return endpoint(async (req) => {

    const id = Number(req.params.id);
    const userId = Number(req.user?.id);

    check(
      Number.isSafeInteger(userId) && userId > 0,
      401,
      "Authentication required"
    );

    check(
      Number.isInteger(id) &&
      id > 0 &&
      id <= 2147483647,
      400,
      "Invalid order ID"
    );

    const snapshot = await readOrder(
      prisma,
      id,
      userId
    );

    return action(snapshot, req.body || {});
  });
}

// ==========================================
// DATABASE TRANSACTION LOCK
// ==========================================

async function locked(snapshot, action) {

  const { order, payment } = snapshot;

  return prisma.$transaction(
    async (tx) => {

      await tx.$queryRaw`
        SELECT id FROM "Order"
        WHERE id = ${order.id}
        FOR UPDATE
      `;

      const current = await readOrder(
        tx,
        order.id,
        order.userId
      );

      check(
        current.payment.id === payment.id &&
        current.amount === snapshot.amount
      );

      return action(tx, current);
    },
    {
      timeout: 22000,
    }
  );
}

// ==========================================
// 1. CREATE RAZORPAY ORDER
// ==========================================

const start = customer(async (snapshot) => {

  return locked(
    snapshot,

    async (tx, { order, payment, amount }) => {

      check(
        order.status === "PENDING" &&
        order.paymentStatus === "PENDING" &&
        payment.status === "PENDING" &&
        !isExpired(order),
        409,
        "Order unavailable or expired"
      );

      let gatewayOrderId = payment.gatewayOrderId;

      // Reuse existing Razorpay order on retry

      if (!gatewayOrderId) {

        const razorpayOrder =
          await createRazorpayOrder(
            amount,
            "tcm_" + order.orderNumber.slice(-32)
          );

        check(
          /^order_[a-zA-Z0-9]+$/.test(
            razorpayOrder.id
          ) &&
          razorpayOrder.amount === amount &&
          razorpayOrder.currency === "INR" &&
          razorpayOrder.status === "created",
          502,
          "Invalid Razorpay order response"
        );

        gatewayOrderId = razorpayOrder.id;

        await tx.payment.update({
          where: {
            id: payment.id,
          },

          data: {
            gatewayOrderId,
          },
        });
      }

      return {
        key: env.RAZORPAY_KEY_ID,
        order_id: gatewayOrderId,
        amount,
        currency: "INR",

        timeout: Math.max(
          1,
          Math.floor(
            (
              order.createdAt.getTime() +
              EXPIRY_TIME -
              Date.now()
            ) / 1000
          )
        ),
      };
    }
  );
});

// ==========================================
// VALIDATE PAYMENT DETAILS
// ==========================================

function validatePayment(payment, snapshot) {

  check(
    payment &&
    /^pay_[a-zA-Z0-9]+$/.test(payment.id) &&
    payment.order_id ===
      snapshot.payment.gatewayOrderId &&
    payment.amount === snapshot.amount &&
    payment.currency === "INR",
    409,
    "Payment details do not match order"
  );
}

function isCaptured(payment) {
  return (
    payment.status === "captured" &&
    payment.captured === true
  );
}

function paymentResult(order, attempt) {

  return {
    id: order.id,
    status: order.status,
    paymentStatus: order.paymentStatus,
    attempt,

    refundReview:
      order.status === "CANCELLED" &&
      order.paymentStatus === "PAID",
  };
}

// ==========================================
// 2. UPDATE PAYMENT AND ORDER STATUS
// ==========================================

async function reconcile(
  snapshot,
  attempts,
  allowExpiry
) {

  attempts.forEach((item) => {
    validatePayment(item, snapshot);
  });

  const paid = attempts.find(isCaptured);

  check(
    attempts.filter(isCaptured).length <= 1,
    409,
    "Multiple captured payments require review"
  );

  return locked(
    snapshot,

    async (tx, { order, payment }) => {

      check(
        payment.gatewayOrderId ===
          snapshot.payment.gatewayOrderId
      );

      // Prevent duplicate payment processing

      if (order.paymentStatus === "PAID") {

        check(
          !paid ||
          paid.id === payment.gatewayPaymentId
        );

        return paymentResult(order);
      }

      const now = new Date();

      const updatePayment = (data) =>
        tx.payment.update({
          where: {
            id: payment.id,
          },

          data,
        });

      async function updateOrder(data, notes) {

        const updated = await tx.order.update({
          where: {
            id: order.id,
          },

          data,
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: updated.status,
            notes,
          },
        });

        return paymentResult(updated);
      }

      // Successful payment

      if (paid) {

        const latePayment =
          order.status === "CANCELLED" &&
          order.paymentStatus === "CANCELLED" &&
          order.stockRestored;

        check(
          latePayment ||
          (
            order.status === "PENDING" &&
            order.paymentStatus === "PENDING" &&
            !order.stockRestored
          )
        );

        const notes = latePayment
          ? "Late payment. Refund review required. Do not ship."
          : "Razorpay test payment captured";

        await updatePayment({
          status: "PAID",
          gatewayPaymentId: paid.id,
          paidAt: now,

          failureReason: latePayment
            ? notes
            : null,
        });

        return updateOrder(
          latePayment
            ? {
                paymentStatus: "PAID",
              }
            : {
                paymentStatus: "PAID",
                status: "CONFIRMED",
                confirmedAt: now,
              },
          notes
        );
      }

      if (
        order.status !== "PENDING" ||
        order.paymentStatus !== "PENDING"
      ) {
        return paymentResult(order);
      }

      const unsettled = attempts.some(
        (item) => item.status !== "failed"
      );

      // Restore stock for expired unpaid orders

      if (
        allowExpiry &&
        isExpired(order) &&
        !unsettled &&
        !order.stockRestored
      ) {

        for (const item of order.items) {

          check(
            item.variantId,
            409,
            "Missing variant requires stock review"
          );

          await tx.productVariant.update({
            where: {
              id: item.variantId,
            },

            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
        }

        const notes = "Unpaid checkout expired";

        await updatePayment({
          status: "CANCELLED",
          failureReason: notes,
        });

        return updateOrder(
          {
            status: "CANCELLED",
            paymentStatus: "CANCELLED",
            stockRestored: true,
            cancellationReason: notes,
            cancelledAt: now,
          },
          notes
        );
      }

      // Failed attempts remain retryable

      if (attempts.length && !unsettled) {

        await updatePayment({
          failureReason: "Payment attempt failed",
        });

        return paymentResult(order, "FAILED");
      }

      return paymentResult(
        order,
        unsettled ? "PROCESSING" : "PENDING"
      );
    }
  );
}

// ==========================================
// 3. VERIFY RAZORPAY PAYMENT
// ==========================================

const verify = customer(
  async (snapshot, body) => {

    const paymentId = body.razorpay_payment_id;

    check(
      snapshot.payment.gatewayOrderId &&
      body.razorpay_order_id ===
        snapshot.payment.gatewayOrderId &&
      typeof paymentId === "string" &&
      /^pay_[a-zA-Z0-9]+$/.test(paymentId),
      400,
      "Invalid checkout response"
    );

    authenticate(
      snapshot.payment.gatewayOrderId +
        "|" +
        paymentId,

      body.razorpay_signature,

      env.RAZORPAY_KEY_SECRET
    );

    const payment = await fetchPayment(paymentId);

    check(payment.id === paymentId);

    return reconcile(
      snapshot,
      [payment],
      false
    );
  }
);

// ==========================================
// 4. SYNCHRONIZE PAYMENT STATUS
// ==========================================

async function syncPayment(snapshot) {

  if (snapshot.order.paymentStatus === "PAID") {
    return paymentResult(snapshot.order);
  }

  if (!snapshot.payment.gatewayOrderId) {
    return reconcile(snapshot, [], true);
  }

  const response = await fetchOrderPayments(
    snapshot.payment.gatewayOrderId
  );

  check(
    Array.isArray(response.items) &&
    response.count === response.items.length,
    502,
    "Incomplete Razorpay response"
  );

  return reconcile(
    snapshot,
    response.items,
    true
  );
}

const sync = customer(syncPayment);

// ==========================================
// 5. RAZORPAY WEBHOOK
// ==========================================

const webhook = endpoint(async (req) => {

  check(
    Buffer.isBuffer(req.body),
    400,
    "Raw JSON body required"
  );

  check(
    env.RAZORPAY_WEBHOOK_SECRET,
    503,
    "Webhook disabled"
  );

  authenticate(
    req.body,
    req.get("x-razorpay-signature"),
    env.RAZORPAY_WEBHOOK_SECRET
  );

  let event;

  try {
    event = JSON.parse(req.body.toString());
  } catch {
    check(false, 400, "Invalid JSON");
  }

  const supportedEvents = [
    "payment.captured",
    "payment.failed",
    "order.paid",
  ];

  if (!supportedEvents.includes(event.event)) {
    return {};
  }

  const gatewayOrderId =
    event.payload?.payment?.entity?.order_id ||
    event.payload?.order?.entity?.id;

  if (!gatewayOrderId) {
    return {};
  }

  const payment = await prisma.payment.findUnique({
    where: {
      gatewayOrderId,
    },

    include: {
      order: true,
    },
  });

  if (!payment || payment.gateway !== GATEWAY) {
    return {};
  }

  const snapshot = await readOrder(
    prisma,
    payment.orderId,
    payment.order.userId
  );

  const state = await syncPayment(snapshot);

  if (event.event !== "payment.failed") {
    check(
      state.paymentStatus === "PAID",
      503,
      "Payment capture pending"
    );
  }

  return {};
});

// ==========================================
// 6. AUTOMATIC STOCK RESTORATION WORKER
// ==========================================

function runWorker() {

  if (!enabled) return;

  let busy = false;

  async function checkExpiredOrders() {

    if (busy) return;

    busy = true;

    try {

      let after = 0;

      const cutoff = new Date(
        Date.now() - EXPIRY_TIME
      );

      while (true) {

        const orders = await prisma.order.findMany({
          where: {
            id: {
              gt: after,
            },

            createdAt: {
              lte: cutoff,
            },

            status: "PENDING",
            paymentMethod: "ONLINE",
            paymentStatus: "PENDING",

            payments: {
              some: {
                gateway: GATEWAY,
              },
            },
          },

          orderBy: {
            id: "asc",
          },

          take: 25,

          select: {
            id: true,
            userId: true,
          },
        });

        if (!orders.length) break;

        for (const order of orders) {

          after = order.id;

          try {

            const snapshot = await readOrder(
              prisma,
              order.id,
              order.userId
            );

            await syncPayment(snapshot);

          } catch (error) {
            paymentLog(error, "worker sync");
            console.warn(
              "Payment reconciliation pending:",
              order.id
            );
          }
        }
      }

    } catch (error) {
      paymentLog(error, "worker query");
      console.warn(
        "Payment worker unavailable"
      );

    } finally {

      busy = false;
    }
  }

  checkExpiredOrders();

  setInterval(
    checkExpiredOrders,
    60000
  ).unref();
}

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  enabled,
  start,
  verify,
  sync,
  webhook,
  runWorker,
};