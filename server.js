const principalPart = principal / term;
let remaining = principal;
let interest = 0;

for (let m = 0; m < term; m += 1) {
  interest += remaining * FLAT_MONTHLY_RATE;
  remaining -= principalPart;
}

interest = Number(interest.toFixed(2));
const total = Number((principal + interest).toFixed(2));
const firstMonthly = Number((principalPart + principal * FLAT_MONTHLY_RATE).toFixed(2));
const lastMonthly = Number((principalPart + principalPart * FLAT_MONTHLY_RATE).toFixed(2));
