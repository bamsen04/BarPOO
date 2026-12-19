export default defineNitroPlugin(() => {
  if (!configOk) {
    console.error("Set PIN (4 digits) and COOKIE_SECRET (16+ chars) in .env – see .env.example");
    process.exit(1);
  }
  if (!adminEnabled) console.warn("/admin is off – set ADMIN_PASSWORD (8+ chars) in .env");
});
