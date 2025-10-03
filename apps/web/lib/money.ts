export const money = {
  toCents: (val: number) => Math.round(val * 100),
  fromCents: (cents: number) => cents / 100,
  format: (cents: number, currency: string) => {
    try {
      // Hack to compensate for lack of support for NGN currency icon
      if (currency === "NGN") {
        return `₦${(cents / 100).toFixed(2)}`
      }

      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
      }).format(cents / 100);
    } catch {
      return `${(cents / 100).toFixed(2)} ${currency}`;
    }
  },
};

export const CURRENCIES = ["NGN", "USD", "EUR", "GBP", "KES", "GHS", "ZAR"];
