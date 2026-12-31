# Archerline Services website

This Cloudflare Worker serves the static site from `home/` and handles the `/api/contact` enquiry endpoint.

## Contact form email setup

The destination inbox is stored as a Cloudflare Worker secret so it is not included in the public site or repository.

1. In Cloudflare, open **Compute → Email Service → Email Sending** and onboard `forms.archerlineservices.com` as a sending domain. Cloudflare DNS manages the domain's DNS records.
2. Add and verify the private destination inbox in **Email Service → Destination addresses** if the account uses the Workers Free plan.
3. In the `archerlineservices` Worker settings, add the secret `CONTACT_EMAIL` with the private inbox address.
4. Deploy this Worker configuration. Its `EMAIL` binding is limited to send from `website@forms.archerlineservices.com`; the recipient is selected from the secret at runtime.

Cloudflare only accepts mail from a sender domain that is onboarded and active. Once the domain and destination are ready, submissions from the website are forwarded to the secret inbox and the visitor sees a success or retry message.

## Private owner quote and invoice builder

The owner document tool is served at `/owner/`. It lets the owner draft a quote or invoice, print or save it as a PDF, and open a prefilled Gmail draft addressed to the client. The owner must review the sender, recipient, and contents and click Send in Gmail. The Gmail draft contains a text summary; the designed PDF is not attached automatically. Draft fields stay in the browser tab and are not stored by this site.

Before deploying any commit that adds or changes files under `home/owner/`, protect `archerlineservices.com/owner*` with a Cloudflare Access self-hosted application. Use an email one-time PIN and an Allow policy limited to the Archerline owner account. Verify the Access login gate before sharing the `/owner/` URL. The page's `noindex` metadata is for search engines and is not an access control.
