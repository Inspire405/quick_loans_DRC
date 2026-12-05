const principalPart = amount / months;
let remaining = amount;
let interest = 0;

for (let m = 0; m < months; m += 1) {
  interest += remaining * RATE;
  remaining -= principalPart;
}

const total = amount + interest;
const firstPayment = months > 0 ? principalPart + amount * RATE : 0;
const lastPayment = months > 0 ? principalPart + principalPart * RATE : 0;
