export function EmployeePerformanceTable({ employees }) {
  return (
    <section className="data-section">
      <h2>Hiệu suất nhân viên</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nhân viên</th>
              <th>Order tạo</th>
              <th>Order thanh toán</th>
              <th>Doanh thu xử lý</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.name}</td>
                <td>{employee.orders}</td>
                <td>{employee.paidOrders}</td>
                <td>{employee.revenue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
