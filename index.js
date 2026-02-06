import express from "express";

const app = express();
app.use(express.json());

// ===== تنظیمات ربات =====
const RUBIKA_TOKEN = "JGCC0HIOEDWQBFEYYMUAYJBSNUCKWUKSKBWRMNXHCERHIDOCOWSFPJRVDLSFWFDP";
const ADMINS = ["@YamuR_Sa"];

// ===== ذخیره موقت معامله =====
// توجه: فقط داخل حافظه سرور، بعد از پایان یا ریست سرور پاک میشه
let currentDeal = {};

// ===== صفحه اصلی =====
app.get("/", (req, res) => {
  res.send("Rubika Bot is running ✅");
});

// ===== Webhook =====
app.post("/webhook", (req, res) => {
  const data = req.body;
  const user = data.userId;
  const message = data.message?.trim();

  // فقط مدیر مجاز
  if (!ADMINS.includes(user)) {
    return res.send("❌ شما اجازه استفاده از ربات را ندارید");
  }

  // مرحله ۱: شروع معامله
  if (message === "/startdeal") {
    currentDeal = {}; // ریست معامله قبلی
    return res.send("💰🔒 واسطه‌گری خرید و فروش\nلطفاً آیدی خریدار را ارسال کنید:");
  }

  // مرحله ۲: ثبت آیدی خریدار
  if (!currentDeal.buyer) {
    currentDeal.buyer = message;
    return res.send("🌸 آیدی خریدار ثبت شد.\nلطفاً آیدی فروشنده را ارسال کنید:");
  }

  // مرحله ۳: ثبت آیدی فروشنده
  if (!currentDeal.seller) {
    currentDeal.seller = message;
    return res.send("🌸 آیدی فروشنده ثبت شد.\nلطفاً متن معامله را ارسال کنید:");
  }

  // مرحله ۴: ثبت متن معامله
  if (!currentDeal.text) {
    currentDeal.text = message;
    return res.send("✅ متن معامله ثبت شد.\nبرای پایان معامله، کلمه 'پربرکت' را ارسال کنید:");
  }

  // مرحله ۵: پایان معامله
  if (message.toLowerCase() === "پربرکت") {
    const dealTime = new Date();
    const code = Math.floor(Math.random() * 9000000000) + 1000000000; // کد پیگیری 10 رقمی
    const summary = `
💰🔒 واسطه‌گری خرید و فروش
🌸 فروشنده: ${currentDeal.seller}
🌸 خریدار: ${currentDeal.buyer}
┈┈┈┈┈┈┈┈┈┈┈┈
🔹 متن معامله: ${currentDeal.text}
🔹 کد پیگیری معامله: #${code}
🔹 زمان معامله: ${dealTime.toLocaleString()}
💫 موفق باشید!`;

    currentDeal = {}; // ریست بعد از پایان
    return res.send(summary);
  }

  // پیام پیش‌فرض
  res.send("⚠️ دستور نامعتبر است، لطفاً مراحل را دنبال کنید یا /startdeal بزنید.");
});

// ===== شروع سرور =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Bot running on port", PORT);
});
