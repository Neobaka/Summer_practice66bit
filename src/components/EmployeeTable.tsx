import type { Employee } from '../features/employees/types'
import { formatDate } from '../shared/format'
import { getPositionLabel } from '../shared/labels'

type EmployeeTableProps = {
  employees: Employee[]
  onRowClick: (employee: Employee) => void
}

export const EmployeeTable = ({ employees, onRowClick }: EmployeeTableProps) => (
  <div className="table-container">
    <table className="employees-table">
      <thead>
        <tr>
          <th>ФИО</th>
          <th>Должность</th>
          <th>Телефон</th>
          <th>Дата рождения</th>
        </tr>
      </thead>
      <tbody>
        {employees.map((employee) => (
          <tr key={employee.id} onClick={() => onRowClick(employee)} className="employees-row" role="button" tabIndex={0}>
            <td>{employee.fullName}</td>
            <td>{getPositionLabel(employee.position)}</td>
            <td>{employee.phone ?? '-'}</td>
            <td>{formatDate(employee.birthDate)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
