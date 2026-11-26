import Stripe from "stripe";

const apiKey = process.env.STRIPE_SECRET_KEY || "sk_test_mock_bus_ticketing_key_1234567890";

const stripe = new Stripe(apiKey, {
  apiVersion: "2024-09-30.acacia",
});

export default stripe;
