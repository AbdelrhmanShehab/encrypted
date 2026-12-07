# Deploy Encrypted and its dashboard

Create separate Next.js projects on Vercel, one from each repository. Use Node.js 22 or newer and add the Firebase environment variables shown in .env.example to both projects. The public and server project IDs must match the new Encrypted project. Use a Secret for FIREBASE_PRIVATE_KEY.

- In Firebase, enable Authentication, Firestore and Storage. Add the deployed storefront and dashboard domains to Authentication's authorized domains when using sign-in. Enable the sign-in providers you need.
- For the first dashboard administrator, create the account in Firebase Authentication and create the matching Firestore document users/{uid} with role "admin" and status "active". Review the dashboard's security/firestore.rules and security/storage.rules for the new project before publishing them.
- Set NEXT_PUBLIC_BASE_URL in both apps to the storefront HTTPS URL. Set NEXT_PUBLIC_INSTAPAY_NUMBER only on the storefront. To send order emails, set GMAIL_USER, GMAIL_PASS as a Secret, and ADMIN_EMAIL in the apps that send them. FCM background notifications on the dashboard are optional and use NEXT_PUBLIC_FIREBASE_VAPID_KEY.
- Create categories and products from the dashboard. Set inventory and prices there, then set delivery rates in Shipping. For the customizer, use **Create Product → Custom encrypted hoodie** and add sizes, stock and photos. The dashboard reserves the Firestore ID `encrypted-hoodie` for that product.

Test a guest order and a customized hoodie in a test environment. Open the dashboard order and compare the message, thread, binary digits and key for each line. Use the digits on the code sleeve and the key on the other sleeve. Paste both into the storefront's Decode page to check the result. Also verify the receipt, shipping fee, payment confirmation and stock deduction. Each order line stores the original customer message and the generated embroidery details in the same transaction as the inventory change.
