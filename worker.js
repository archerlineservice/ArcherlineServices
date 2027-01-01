const SENDER = "website@forms.archerlineservices.com";
const MAX_BODY_BYTES = 12_000;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
});

const clean = (value, max) => String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false, message: "Use the enquiry form to send a message." }, 405);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return json({ ok: false, message: "This request could not be accepted." }, 403);
      const size = Number(request.headers.get("Content-Length") || 0);
      if (size > MAX_BODY_BYTES) return json({ ok: false, message: "Your message is too large." }, 413);

      let form;
      try { form = await request.formData(); }
      catch { return json({ ok: false, message: "Please review the form and try again." }, 400); }

      // Quietly accept automated submissions caught by the off-screen honeypot.
      if (clean(form.get("companyFax"), 100)) return json({ ok: true });

      const name = clean(form.get("name"), 100);
      const business = clean(form.get("business"), 120);
      const email = clean(form.get("email"), 254);
      const phone = clean(form.get("phone"), 40);
      const website = clean(form.get("website"), 200);
      const service = clean(form.get("service"), 100);
      const message = clean(form.get("message"), 3000);
      const allowedServices = new Set([
        "Digital marketing strategy",
        "Social media marketing and management",
        "Search engine optimization (SEO)",
        "Google Ads or Meta Ads",
        "Business automation",
        "Creative content or branding",
        "Website or landing page",
        "Other",
      ]);

      if (!name || !business || !service || !message || !allowedServices.has(service)) {
        return json({ ok: false, message: "Please complete the required fields and choose a service." }, 400);
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ ok: false, message: "Please enter a valid email address." }, 400);
      }
      if (website && !/^https?:\/\//i.test(website)) {
        return json({ ok: false, message: "Please include https:// with the website address." }, 400);
      }
      if (!env.CONTACT_EMAIL || !env.EMAIL) {
        console.error("Contact form email delivery is not configured.");
        return json({ ok: false, message: "The enquiry form is temporarily unavailable. Please try again later." }, 503);
      }

      const text = [
        "New Archerline Services website enquiry",
        "",
        `Name: ${name}`,
        `Business: ${business}`,
        `Email: ${email}`,
        `Phone: ${phone || "Not provided"}`,
        `Website: ${website || "Not provided"}`,
        `Service: ${service}`,
        "",
        "Goals and message:",
        message,
      ].join("\n");

      try {
        await env.EMAIL.send({
          to: env.CONTACT_EMAIL,
          from: SENDER,
          replyTo: email,
          subject: `New website enquiry from ${business}`,
          text,
        });
      } catch (error) {
        console.error("Contact form email delivery failed:", error?.code || "unknown");
        return json({ ok: false, message: "We couldn’t deliver your enquiry just now. Please try again later." }, 502);
      }
      return json({ ok: true });
    }
    return env.ASSETS.fetch(request);
  },
};
