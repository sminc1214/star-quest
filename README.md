# ⭐ Star Quest

A kid-friendly learning game for 1st–2nd grade math and reading, built to help prepare for the i-Ready Diagnostic.

Pick a player and a dog. Right answers earn food, food levels up your dog, and stronger dogs win friendly battles at the Dog Park.

**Play:** https://sminc1214.github.io/star-quest/

On iPad: open the link in Safari, then tap **Share → Add to Home Screen**. After the first visit it works offline.

## What's inside
- **Math:** add/subtract to 20 and 100, missing numbers, word problems, tens & ones, greater/less, skip counting, money, measuring, graphs, halves & fourths, telling time, shapes
- **Reading & Writing:** short stories and fact passages with questions, word meanings, sight words, vowels, rhymes, spelling, sentence building, capitals & punctuation, nouns & verbs, opposites
- Three difficulty levels per topic that adjust automatically (or can be fixed on the Grown-ups page)
- Read-aloud for every question
- Up to four players on one device, each with their own dog
- **Family Battle:** two players take turns, each answering questions at their own level
- **Family Scoreboard:** weekly stars, dog levels, family wins and Dog Park progress
- **Back up & restore:** copy a code to save progress or move chosen players to another device

Progress is saved in the browser on each device. No accounts, no tracking, no server.

## Files
- `index.html`: page and styles
- `questions.js`: all question generators and reading passages
- `dogs.js`: dog breeds (including the Korean Jindo, the strongest) and drawings, food, levels, Dog Park rivals
- `app.js`: players, screens, practice rounds and battles
- `sw.js`, `manifest.json`: offline support and home-screen install

To run locally: `python3 -m http.server 8000`, then open http://localhost:8000
