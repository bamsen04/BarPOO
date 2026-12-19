import QR from "qrcode";

export default defineEventHandler(async () => {
  const site = process.env.SITE_URL || "https://bar.johanfk.dev";
  const svg = await QR.toString(`${site}/?pin=${PIN}`, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#1f1c17", light: "#f5f1ea" },
  });
  return { svg, pin: PIN, host: new URL(site).host };
});
