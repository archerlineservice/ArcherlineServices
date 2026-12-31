# Archerline Services website

This Cloudflare Worker serves the static site from `home/` and handles the `/api/contact` enquiry endpoint.

## Contact form email setup

The destination inbox is stored as a Cloudflare Worker secret so it is not included in the public site or repository.

1. In Cloudflare, open **Compute → Email Service → Email Sending** and onboard `forms.archerlineservices.com` as a sending domain. Cloudflare DNS manages the domain's DNS records.
2. Add and verify the private destination inbox in **Email Service → Destination addresses** if the account uses the Workers Free plan.
3. In the `archerlineservices` Worker settings, add the secret `CONTACT_EMAIL` with the private inbox address.
4. Deploy this Worker configuration. Its `EMAIL` binding is limited to send from `website@forms.archerlineservices.com`; the recipient is selected from the secret at runtime.

Cloudflare only accepts mail from a sender domain that is onboarded and active. Once the domain and destination are ready, submissions from the website are forwarded to the secret inbox and the visitor sees a success or retry message.
