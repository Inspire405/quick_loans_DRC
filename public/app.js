function calculateReducingBalance(principal, months) {
  const principalPart = principal / months;
  let remaining = principal;
  let interest = 0;

  for (let i = 0; i < months; i++) {
    interest += remaining * RATE;
    remaining -= principalPart;
  }

  interest = Number(interest.toFixed(2));
  const total = Number((principal + interest).toFixed(2));

  return {
    monthly: Number((total / months).toFixed(2)),
    total,
    interest
  };
}
