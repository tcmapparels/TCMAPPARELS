require("dotenv").config();

const https = require("https");

const razorpayRequest = (method, path, body = null) => {
  return new Promise((resolve, reject) => {
    const key = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key?.startsWith("rzp_test_") || !secret) {
      return reject(
        new Error("Valid Razorpay test keys required")
      );
    }

    const payload = body ? JSON.stringify(body) : null;

    const options = {
      hostname: "api.razorpay.com",
      port: 443,
      path: `/v1${path}`,
      method,
      family: 4,
      auth: `${key}:${secret}`,

      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    };

    if (payload) {
      options.headers["Content-Length"] =
        Buffer.byteLength(payload);
    }

    const request = https.request(options, (response) => {
      let data = "";

      response.setEncoding("utf8");

      response.on("data", (chunk) => {
        data += chunk;
      });

      response.on("error", reject);

      response.on("end", () => {
        try {
          const result = JSON.parse(data);

          if (
            response.statusCode >= 200 &&
            response.statusCode < 300
          ) {
            return resolve(result);
          }

          const error = new Error(
            result.error?.description ||
            "Razorpay request failed"
          );

          error.statusCode = response.statusCode;

          reject(error);
        } catch {
          reject(new Error("Invalid Razorpay response"));
        }
      });
    });

    request.setTimeout(15000, () => {
      request.destroy(
        new Error("Razorpay request timeout")
      );
    });

    request.on("error", reject);

    if (payload) {
      request.write(payload);
    }

    request.end();
  });
};

// Create test payment order

const createRazorpayOrder = async (amount, receipt) => {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid payment amount");
  }

  return razorpayRequest("POST", "/orders", {
    amount,
    currency: "INR",
    receipt,
  });
};

// Fetch payment details

const fetchPayment = async (paymentId) => {
  return razorpayRequest(
    "GET",
    `/payments/${encodeURIComponent(paymentId)}`
  );
};

// Fetch Razorpay order

const fetchRazorpayOrder = async (orderId) => {
  return razorpayRequest(
    "GET",
    `/orders/${encodeURIComponent(orderId)}`
  );
};

// Fetch all payment attempts for an order
const fetchOrderPayments = async (orderId) => {
  return razorpayRequest(
    "GET",
    `/orders/${encodeURIComponent(orderId)}/payments`
  );
};

module.exports = {
  createRazorpayOrder,
  fetchPayment,
  fetchRazorpayOrder,
  fetchOrderPayments,
};