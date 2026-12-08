# UtilityHub GSC Recovery — Batch 2 (Request Indexing)

Tayyar: 2026-12-05 subah (morning look)
Batch 1 (8/8 accept, 2026-12-05): pay-stub-generator, home-affordability, home-equity, ES cuotas, tip calculator, ES prestamos, mortgage, salary-paycheck.

## Agle 8 pages (sab live verify: HTTP 200)

EN tools (6):
1. https://www.theutilityhub.online/tools/emi-calculator
2. https://www.theutilityhub.online/tools/compound-interest-calculator
3. https://www.theutilityhub.online/tools/auto-loan-calculator
4. https://www.theutilityhub.online/tools/credit-card-payoff-calculator
5. https://www.theutilityhub.online/tools/budget-calculator
6. https://www.theutilityhub.online/tools/retirement-savings-calculator

ES tools (2):
7. https://www.theutilityhub.online/es/tools/calculadora-de-hipoteca
8. https://www.theutilityhub.online/es/tools/calculadora-de-salario

Batch 1 se koi overlap nahi. Sitemap me kul 184 tool URLs hain; baqi batches isi file me darj hote jayenge.

## ⚠️ Aik page 403 de raha hai (batch se nikal diya)

- https://www.theutilityhub.online/tools/loan-payment-calculator — plain fetch par lagatar 403 (do dafa check kiya), jabke us ke bagal wale tool pages 200 de rahe hain. Google ko bhi fetch error mil sakta hai — is liye is batch me nahi dala; is ki jagah retirement-savings-calculator liya hai.
- Loan-payment wale page ki 403 ki wajah alag se dekhni hai (bot-wall rule ya page ki apni setting).

## Note

- Request Indexing sirf crawl ki guarantee deta hai, indexing ki nahi — batch 1 ki tarah.
- Is batch ke liye owner ka Google sign-in chahiye hoga (saved password stale hai; owner khud live browser se sign in karega).

## Status — 2026-12-05 19:03 PKT (owner approval par chalaya gaya)

- ✅ emi-calculator — accept (URL Google ko unknown tha)
- ✅ compound-interest-calculator — accept (Crawled-not-indexed, last crawl 14 Oct)
- ✅ auto-loan-calculator — accept (Crawled-not-indexed, last crawl 16 Oct)
- ⏳ credit-card-payoff-calculator — QUOTA hit, submit NAHI hua
- ⏳ budget-calculator — try hi nahi hua (quota)
- ⏳ retirement-savings-calculator — try hi nahi hua (quota)
- ⏳ ES calculadora-de-hipoteca — try hi nahi hua (quota)
- ⏳ ES calculadora-de-salario — try hi nahi hua (quota)

Daily quota khatam (batch 1 ke 8 + batch 2 ke 3 = aaj 11 requests). Baqi 5 kal quota reset ke baad.

## Status — 2026-12-06 10:22 PKT (daily shift check)

- GSC session phir signed out hai (browser check 10:22 PKT: dono accounts "Signed out"). Baqi 5 URLs (credit-card-payoff, budget, retirement-savings, ES hipoteca, ES salario) abhi bhi owner ke sign-in ka intezar kar rahe hain - quota aaj reset ho chuka hai, sign-in hote hi submit ho sakte hain.

## Status — 2026-12-06 19:00 PKT (batch 2 remainder run)

- GSC sign-in abhi bhi pending: browser ne search.google.com/search-console khola, account mubeen.khan208@gmail.com select kiya, lekin page password step par ruka hai ("Hi Mubeen" / Enter your password). Saved password stale hai is liye try nahi kiya — owner khud sign in karega (password + phone tap).
- 0 of 5 submit hue. Baqi 5 URLs abhi bhi pending hain: credit-card-payoff, budget, retirement-savings, ES hipoteca, ES salario.
- Sign-in hote hi dobara run karna hoga; quota aaj reset hai.

## Status — 2026-12-08 09:23–09:26 PKT (batch 2 COMPLETE ✅)

- GSC session ALIVE (25-day block ended — session already signed in as Mubeen Khan, no sign-in attempt needed).
- Baqi 5/5 ACCEPTED via URL Inspection ("Indexing requested — added to a priority crawl queue"), no quota error:
  - ✅ credit-card-payoff-calculator — Crawled-not-indexed, last crawl 16 Oct 2026
  - ✅ budget-calculator — Crawled-not-indexed, last crawl 5 Nov 2026
  - ✅ retirement-savings-calculator — Crawled-not-indexed, last crawl 5 Oct 2026
  - ✅ ES calculadora-de-hipoteca — Crawled-not-indexed, last crawl 2 Oct 2026
  - ✅ ES calculadora-de-salario — Crawled-not-indexed, last crawl 4 Oct 2026
- Batch 2 now 8/8 COMPLETE. GSC queue 82 → 77 URLs.
- Note: har URL par "No referring sitemaps detected" dikha (sitemap re-read Dec 5, discovered 396) — agli alive session me dobara check karna; agar barqarar raha to sitemap structure dekhni hai.
