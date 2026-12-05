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
