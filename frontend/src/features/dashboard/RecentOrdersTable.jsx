export function RecentOrdersTable({ orders }) {
  return (
    <section className="data-section">
      <h2>Đơn hàng gần đây</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mã hóa đơn</th>
              <th>Thời gian</th>
              <th>Tổng tiền</th>
              <th>Trạng thái thanh toán</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.time}</td>
                <td>{order.total}</td>
                <td>{order.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
