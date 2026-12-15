// components/Receipt.jsx
// The receipt itself. It only DISPLAYS the order object returned by the API
// (receipt number, student, items, totals) - it never calculates money.
//
// The same component is used on the screen and for printing. The look for paper is
// defined in "Receipt.css" inside  @media print { ... }  (it hides the navbar, footer
// and buttons). On a phone the item table turns into stacked rows.

import logo from '../assets/images/FoodieGo_logo.png';
import { formatDateTime, formatPrice, paymentLabel, statusLabel } from '../utils/format.js';
import '../css folder/Receipt.css';

export default function Receipt({ order }) {
  return (
    <article className="receipt" aria-label={`Receipt ${order.orderNumber}`}>
      <header className="receipt-header">
        <img src={logo} alt="FoodieGo" className="receipt-logo" />
        <p>Eastern University Canteen</p>
        <h2>Order Receipt</h2>
      </header>

      <div className="receipt-number-box">
        <span>Receipt No.</span>
        <strong>{order.orderNumber}</strong>
      </div>

      <dl className="receipt-meta">
        <div>
          <dt>Student name</dt>
          <dd>{order.student.fullName}</dd>
        </div>
        <div>
          <dt>Student ID</dt>
          <dd>{order.student.studentId}</dd>
        </div>
        <div>
          <dt>Date &amp; time</dt>
          <dd>{formatDateTime(order.createdAt)}</dd>
        </div>
        <div>
          <dt>Order status</dt>
          <dd>
            <span className={`badge badge-${order.status}`}>{statusLabel(order.status)}</span>{' '}
            <span className={`badge badge-${order.paymentStatus}`}>{paymentLabel(order.paymentStatus)}</span>
          </dd>
        </div>
      </dl>

      <table className="receipt-table">
        <thead>
          <tr>
            <th>Item</th>
            <th className="num">Qty</th>
            <th className="num">Unit price</th>
            <th className="num">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((line, index) => (
            <tr key={index}>
              <td className="cell-item">{line.foodName}</td>
              {/* Wide screens and paper show Qty and Unit price in their own columns... */}
              <td className="num cell-qty">{line.quantity}</td>
              <td className="num cell-unit">{formatPrice(line.unitPrice)}</td>
              {/* ...phones show the same facts as one short line ("2 × ৳25.00") instead. */}
              <td className="cell-detail">
                {line.quantity} × {formatPrice(line.unitPrice)}
              </td>
              <td className="num cell-subtotal">{formatPrice(line.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={3} className="num">
              Grand total
            </th>
            <td className="num cell-total">{formatPrice(order.totalAmount)}</td>
          </tr>
        </tfoot>
      </table>

      <p className="receipt-note">
        Please show this receipt to the cashier and pay at the counter. This receipt is <strong>not</strong> a payment
        confirmation.
      </p>
    </article>
  );
}
