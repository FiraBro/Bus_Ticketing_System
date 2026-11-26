import "dotenv/config";
import mongoose from "mongoose";
import User from "./src/modules/auth/auth.model.js";

const seedCleanAdmin = async () => {
  const mongoUri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bus_ticketing_system";

  console.log("Connecting to database...");
  await mongoose.connect(mongoUri);

  const adminEmail = "admin@busapi.com";

  // Wipe previous broken attempts
  await User.deleteOne({ email: adminEmail });

  // Instantiate standard Document framework to guarantee hook execution
  const adminUser = new User({
    name: "System Administrator",
    email: adminEmail,
    password: "Password123!",
    role: "admin",
    isVerified: true,
  });

  // Save via the instance layer
  await adminUser.save();

  console.log("====================================================");
  console.log("🚀 ADMIN SEED SUCCESSFUL!");
  console.log(`   Email:    ${adminEmail}`);
  console.log("   Password: Password123! (Literal characters: Password123!)");
  console.log("====================================================");

  process.exit(0);
};

seedCleanAdmin().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
