// Training substitute. No keys, charges, remote accounts or network traffic.
const prices = { price_book: 800, price_bag: 1200 };
const checkout = {
  sessions: {
    create({ mode, line_items }) {
      const [row] = line_items;
      if (mode !== "payment" || !Object.hasOwn(prices, row.price) ||
          !Number.isSafeInteger(row.quantity) || row.quantity < 1) throw Error("Bad selection");
      return { price: row.price, amount_total: prices[row.price] * row.quantity, payment_status: "unpaid" };
    },
  },
};

function start(price, quantity) {
  return checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: "price_book", quantity: 1 }],
  });
}

for (const [price, count] of [["price_book", 1], ["price_bag", 2], ["price_bag", 3]]) {
  const session = start(price, count);
  console.log(price, count, session);
  console.log("After cancel", session.payment_status);
}
