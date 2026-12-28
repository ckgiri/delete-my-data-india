# Contributing

New companies and corrected emails are the most useful help.

1. Open [docs/companies.json](docs/companies.json).
2. Add or change the company. Keep the list in A to Z order.
3. Take the email from the company's own privacy policy or website, and put that page in `source`.
4. Choose the best address in this order: privacy team, grievance officer, customer support.
5. Use a shared address such as `privacy@`. Please leave out addresses that carry a person's name.
6. Put today's date in `checked`.
7. Run `npm run list` and `npm test`. You need Node.js 22 or newer and no other installs.

The page and the README are in English and Hindi. Change both if you can: `docs/index.html` with `docs/hi/index.html`, `docs/text.js`, and `README.md` with `README.hi.md`. If you can only change one, say so in the pull request.

To see the page on your computer, serve the `docs` folder with any local web server.

Please never post your own phone number, email or letters in an issue.
