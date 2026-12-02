# RVP enquiry delivery

The website posts to the Google Apps Script web app configured in `src/lib/company.ts`. The script runs in the client-owned Google account, appends to the private Enquiries sheet, and sends a notification only to rerolrefinery@gmail.com. No account credentials are shipped with the website. The public business email remains separate from the form recipient.

`Code.gs` is the maintained source. Replace its sheet ID placeholder only inside the client-owned Apps Script project. Deploy as the owner with public access to the receiver; keep the actual spreadsheet restricted. The receiver exposes only a readiness response to GET, never enquiry rows. Update the existing deployment to a new version when changing the script, preserving the endpoint URL.

The sheet uses columns A:U in the order in `HEADERS`. Keep headers intact. Submission IDs and a script lock prevent duplicate rows on retries; Sent notifications are not repeated for the same ID. A notification failure keeps the row Pending and tells the visitor their details were saved. Retrying with the same reference attempts the pending notification again. It does not automatically retry in the background.

The request uses JSON with a text/plain content type so Google can process it without a CORS preflight. Both the request and response remain readable; the frontend requires success:true before showing completion. Contact, pickup and quote forms share the same path in both languages. There is no FormSubmit dependency.

Photos remain on the visitor’s device until Send enquiry. Up to 3 JPEG, PNG or WebP files, 5 MB each and 10 MB combined, are encoded only during submission and emailed as attachments. MIME/signature checks and byte limits are repeated in the receiver. Only filenames are stored in the sheet. Google email quotas apply; the consumer-account allowance is currently 100 recipients/day and is subject to Google’s changes. See https://developers.google.com/apps-script/guides/services/quotas.

Open the private spreadsheet in the client account and choose File > Download > Microsoft Excel (.xlsx) to download all records. Phone numbers and user text are stored literally, with formula-like prefixes escaped for spreadsheet safety. Do not publish the sheet or put enquiry records in Git, Analytics or the public Sanity dataset.

Validation: `node scripts/check-enquiry-receiver.mjs`, production build, launch checks, and an end-to-end marked test with inbox and sheet verification. Gmail and Google Drive were used with their connected account to verify receipt and ownership.
