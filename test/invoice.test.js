'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, price, qty, hsn, gstRate) {
  return { id, name, price, qty, hsn, gstRate };
}

const orders = [
  {
    name: 'Invoice matches checkout HSN slabs for #1001 without a coupon',
    coupon: '',
    items: [
      line(8, 'Assam CTC Masala Chai 250g', 140, 2, '0902', undefined),
      line(2, 'Unpolished Toor Dal 1kg', 165, 2, '0713', undefined)
    ],
    expectedInvoice: {
      subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9,
      rows: [
        { gstPercent: 18, line: 280, discount: 0, taxable: 280, lineTax: 50.4 },
        { gstPercent: 5, line: 330, discount: 0, taxable: 330, lineTax: 16.5 }
      ]
    },
    expectedPricing: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9, gstPercents: [18, 5] }
  },
  {
    name: 'Invoice matches checkout HSN slabs and pre-tax SAVE10 for #1002',
    coupon: 'SAVE10',
    items: [
      line(1, 'Indrayani Basmati Rice 5kg', 640, 1, '1006', undefined),
      line(4, 'Cold-Pressed Sunflower Oil 1L', 190, 2, '1512', undefined)
    ],
    expectedInvoice: {
      subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
      rows: [
        { gstPercent: 5, line: 640, discount: 64, taxable: 576, lineTax: 28.8 },
        { gstPercent: 5, line: 380, discount: 38, taxable: 342, lineTax: 17.1 }
      ]
    },
    expectedPricing: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9, gstPercents: [5, 5] }
  },
  {
    name: 'Invoice matches checkout HSN slab and capped pre-tax SAVE10 for #1004',
    coupon: 'SAVE10',
    items: [
      line(5, 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', undefined)
    ],
    expectedInvoice: {
      subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
      rows: [{ gstPercent: 5, line: 2240, discount: 150, taxable: 2090, lineTax: 104.5 }]
    },
    expectedPricing: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, gstPercents: [5] }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 invoice and checkout agree for items on the 18% HSN slab without a coupon',
    coupon: '',
    items: [
      line(8, 'Assam CTC Masala Chai 250g', 140, 1, '0902', undefined),
      line(12, 'Kokum Sherbet Concentrate 750ml', 180, 2, '2106', undefined)
    ],
    expectedInvoice: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      rows: [
        { gstPercent: 18, line: 140, discount: 0, taxable: 140, lineTax: 25.2 },
        { gstPercent: 18, line: 360, discount: 0, taxable: 360, lineTax: 64.8 }
      ]
    },
    expectedPricing: { subtotal: 500, discount: 0, tax: 90, total: 590, gstPercents: [18, 18] }
  }
];

for (const order of orders) {
  test(order.name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures({ items: order.items, coupon: order.coupon });
    const pricingFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rows: invoiceFigures.rows.map(({ gstPercent, line, discount, taxable, lineTax }) => ({ gstPercent, line, discount, taxable, lineTax }))
    }, order.expectedInvoice);

    assert.deepEqual({
      subtotal: pricingFigures.subtotal,
      discount: pricingFigures.discount,
      tax: pricingFigures.tax,
      total: pricingFigures.total,
      gstPercents: pricingFigures.lines.map((item) => item.gstPercent)
    }, order.expectedPricing);
  });
}


test('Invoice matches checkout GST slabs and capped pre-tax coupon discount for #1004', () => {
  const order = {
    coupon: 'SAVE10',
    items: [line(5, 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', undefined)]
  };
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const pricingFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    total: invoiceFigures.total,
    rows: invoiceFigures.rows.map(({ gstPercent, line, discount, taxable, lineTax }) => ({
      gstPercent, line, discount, taxable, lineTax
    }))
  }, {
    subtotal: pricingFigures.subtotal,
    discount: pricingFigures.discount,
    tax: pricingFigures.tax,
    total: pricingFigures.total,
    rows: pricingFigures.lines.map(({ gstPercent, gross, discount, taxable, tax }) => ({
      gstPercent, line: gross, discount, taxable, lineTax: tax
    }))
  });
});
