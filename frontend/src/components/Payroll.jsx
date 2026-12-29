import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Download, Eye, Plus, Search, X } from 'lucide-react';
import AddPayrollModal from './AddPayrollModal.jsx';

const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();

const EMPLOYEE_PLACEHOLDERS = [
  { id: 'EMP-001', name: 'Miguel Santos', role: 'Truck Driver', department: 'Operations', basicPay: 28500, allowance: 4200, overtime: 1850, deductions: 3275, trips: 24 },
  { id: 'EMP-002', name: 'Angela Reyes', role: 'Logistics Coordinator', department: 'Operations', basicPay: 32000, allowance: 3500, overtime: 900, deductions: 3680, trips: 18 },
  { id: 'EMP-003', name: 'Carlo Mendoza', role: 'Truck Driver', department: 'Operations', basicPay: 27000, allowance: 4000, overtime: 2400, deductions: 3110, trips: 21 },
  { id: 'EMP-004', name: 'Patricia Cruz', role: 'Finance Officer', department: 'Finance', basicPay: 35000, allowance: 2500, overtime: 0, deductions: 4025, trips: 0 },
  { id: 'EMP-005', name: 'Joshua Garcia', role: 'Fleet Mechanic', department: 'Fleet', basicPay: 26000, allowance: 3200, overtime: 1600, deductions: 2990, trips: 0 },
  { id: 'EMP-006', name: 'Sofia Bautista', role: 'HR Associate', department: 'Human Resources', basicPay: 29500, allowance: 2200, overtime: 0, deductions: 3365, trips: 0 },
  { id: 'EMP-007', name: 'Ramon Flores', role: 'Warehouse Associate', department: 'Warehouse', basicPay: 24500, allowance: 2800, overtime: 1250, deductions: 2810, trips: 0 },
  { id: 'EMP-008', name: 'Isabel Torres', role: 'Dispatch Officer', department: 'Operations', basicPay: 27500, allowance: 3000, overtime: 700, deductions: 3155, trips: 19 },
].map((employee) => ({
  ...employee,
  grossPay: employee.basicPay + employee.allowance + employee.overtime,
  netPay: employee.basicPay + employee.allowance + employee.overtime - employee.deductions,
  status: 'Pending',
}));

const PAYROLL_RECORDS = [
  { payrollNo: 'PNO0000249', dateCreated: '2026-10-06', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-09-21', periodEnd: '2026-09-30', employmentType: 'Direct hire', vendor: '—', employeeCount: 7, totalEarnings: 39208.50, totalNetPay: 37531.00, status: 'Approved' },
  { payrollNo: 'PNO0000248', dateCreated: '2026-09-28', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-09-14', periodEnd: '2026-09-20', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 29153.50, totalNetPay: 26954.00, status: 'Approved' },
  { payrollNo: 'PNO0000247', dateCreated: '2026-09-21', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-09-07', periodEnd: '2026-09-13', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 31975.00, totalNetPay: 31725.00, status: 'Approved' },
  { payrollNo: 'PNO0000246', dateCreated: '2026-09-15', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-08-31', periodEnd: '2026-09-06', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 38925.00, totalNetPay: 33737.50, status: 'Approved' },
  { payrollNo: 'PNO0000245', dateCreated: '2026-09-07', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-08-24', periodEnd: '2026-08-30', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 36984.50, totalNetPay: 32824.75, status: 'Approved' },
  { payrollNo: 'PNO0000244', dateCreated: '2026-09-01', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-08-17', periodEnd: '2026-08-23', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 33921.00, totalNetPay: 30115.08, status: 'Paid' },
  { payrollNo: 'PNO0000242', dateCreated: '2026-08-24', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-08-10', periodEnd: '2026-08-16', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 43084.00, totalNetPay: 36307.00, status: 'Paid' },
  { payrollNo: 'PNO0000241', dateCreated: '2026-08-17', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-08-03', periodEnd: '2026-08-09', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 31080.00, totalNetPay: 27792.50, status: 'Paid' },
  { payrollNo: 'PNO0000240', dateCreated: '2026-08-10', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-07-27', periodEnd: '2026-08-02', employmentType: 'Outsourced', vendor: 'Northstar Logistics', employeeCount: 8, totalEarnings: 37198.00, totalNetPay: 33369.58, status: 'Draft' },
  { payrollNo: 'PNO0000239', dateCreated: '2026-08-03', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-07-20', periodEnd: '2026-07-26', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 32670.00, totalNetPay: 29046.31, status: 'Approved' },
  { payrollNo: 'PNO0000238', dateCreated: '2026-07-27', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-07-13', periodEnd: '2026-07-19', employmentType: 'Outsourced', vendor: 'Northstar Logistics', employeeCount: 6, totalEarnings: 28400.00, totalNetPay: 25720.00, status: 'Draft' },
  { payrollNo: 'PNO0000237', dateCreated: '2026-07-20', processedBy: 'Reforma, Ciara Marie', periodStart: '2026-07-06', periodEnd: '2026-07-12', employmentType: 'Direct hire', vendor: '—', employeeCount: 8, totalEarnings: 35480.00, totalNetPay: 31730.00, status: 'Paid' },
];

const FILTERS = ['All', 'Draft', 'Approved', 'Paid'];
const PAGE_SIZE_OPTIONS = [10, 25, 50];

const money = (value) => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
}).format(value);

function displayDate(value) {
  return new Intl.DateTimeFormat('en-PH', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}

function getDefaultPeriod() {
  return `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
}

function exportPayrollRows(rows) {
  const headers = [
    'Payroll No.', 'Date Created', 'Processed By', 'Payroll Period', 'Employment Type',
    'Vendor', 'Employee No.', 'Total Earnings', 'Total Net Pay', 'Status',
  ];
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const csv = [
    headers.map(escape).join(','),
    ...rows.map((row) => [
      row.payrollNo,
      row.dateCreated,
      row.processedBy,
      `${row.periodStart} - ${row.periodEnd}`,
      row.employmentType,
      row.vendor,
      row.employeeCount,
      row.totalEarnings,
      row.totalNetPay,
      row.status,
    ].map(escape).join(',')),
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'payroll-list-demo.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function getPayrollEmployees(record) {
  if (Array.isArray(record.employees)) return record.employees;

  const employees = EMPLOYEE_PLACEHOLDERS.slice(0, record.employeeCount);
  const splitAmount = (value, count, index) => {
    const cents = Math.round(value * 100);
    const base = Math.floor(cents / count);
    const remainder = cents - base * count;
    return (base + (index < remainder ? 1 : 0)) / 100;
  };
  const totalDeductions = record.totalEarnings - record.totalNetPay;

  return employees.map((employee, index) => {
    const earnings = splitAmount(record.totalEarnings, employees.length, index);
    const deductions = splitAmount(totalDeductions, employees.length, index);
    return {
      id: employee.id,
      name: employee.name,
      role: employee.role,
      trips: employee.trips,
      earnings,
      deductions,
      netPay: earnings - deductions,
      paymentMethod: 'Cash',
    };
  });
}

function PayrollDetails({ record, onClose }) {
  const employees = getPayrollEmployees(record);
  const [viewingEmployeeId, setViewingEmployeeId] = useState('');
  const totals = employees.reduce((summary, employee) => ({
    trips: summary.trips + employee.trips,
    earnings: summary.earnings + employee.earnings,
    deductions: summary.deductions + employee.deductions,
    netPay: summary.netPay + employee.netPay,
  }), { trips: 0, earnings: 0, deductions: 0, netPay: 0 });

  return (
    <div className="payroll-ui-backdrop" onMouseDown={onClose}>
      <section
        className="payroll-ui-dialog payroll-list-detail-dialog payroll-run-detail-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payroll-list-detail-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="payroll-run-detail-header">
          <div className="payroll-run-detail-period">
            <span>Payroll Period</span>
            <strong>{displayDate(record.periodStart)} - {displayDate(record.periodEnd)}</strong>
          </div>
          <h3 id="payroll-list-detail-title">Payroll Summary</h3>
          <div className="payroll-run-detail-actions">
            <span className={`payroll-ui-status payroll-ui-status-${record.status.toLowerCase()}`}>{record.status}</span>
            <button type="button" className="payroll-ui-icon-button" onClick={onClose} aria-label="Close payroll details">
              <X size={18} />
            </button>
          </div>
        </header>
        <div className="payroll-run-detail-content">
          <div className="payroll-run-detail-section-heading">
            <h4>Employee Payments</h4>
            <span>{employees.length} employees</span>
          </div>
          <div className="payroll-run-detail-table-wrap">
            <table className="payroll-run-detail-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>No. of trips</th>
                  <th>Earnings</th>
                  <th>Deduction</th>
                  <th>Net pay</th>
                  <th>Payment</th>
                  <th><span className="sr-only">Action</span></th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <React.Fragment key={employee.id}>
                    <tr>
                      <td><strong>{employee.name}</strong><small>{employee.id}</small></td>
                      <td>{employee.trips}</td>
                      <td>{money(employee.earnings)}</td>
                      <td>{money(employee.deductions)}</td>
                      <td><strong>{money(employee.netPay)}</strong></td>
                      <td>{employee.paymentMethod || 'Cash'}</td>
                      <td>
                        <button
                          type="button"
                          aria-expanded={viewingEmployeeId === employee.id}
                          onClick={() => setViewingEmployeeId((current) => current === employee.id ? '' : employee.id)}
                        >
                          {viewingEmployeeId === employee.id ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>
                    {viewingEmployeeId === employee.id && (
                      <tr className="payroll-run-detail-expanded-row">
                        <td colSpan="7">
                          <span>{employee.role}</span>
                          <span>Gross earnings: <strong>{money(employee.earnings)}</strong></span>
                          <span>Total deductions: <strong>{money(employee.deductions)}</strong></span>
                          <span>Net pay: <strong>{money(employee.netPay)}</strong></span>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th>Total</th>
                  <th>{totals.trips}</th>
                  <th>{money(totals.earnings)}</th>
                  <th>{money(totals.deductions)}</th>
                  <th>{money(totals.netPay)}</th>
                  <th colSpan="2" />
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="payroll-run-detail-summary">
            <div><span>Payroll No.</span><strong>{record.payrollNo}</strong></div>
            <div><span>Date Created</span><strong>{displayDate(record.dateCreated)}</strong></div>
            <div><span>Processed By</span><strong>{record.processedBy}</strong></div>
          </div>
          {record.contributions?.length > 0 && (
            <div className="payroll-run-detail-contributions">
              <span>Mandatory contributions included</span>
              <div>{record.contributions.map(({ id, name }) => <span key={id}>{name}</span>)}</div>
            </div>
          )}
          <p className="payroll-list-placeholder-note">Payroll details are frontend sample data. No backend data is connected.</p>
        </div>
        <footer className="payroll-ui-dialog-footer">
          <button type="button" className="payroll-ui-button payroll-ui-button-secondary" onClick={onClose}>Close</button>
        </footer>
      </section>
    </div>
  );
}

export default function Payroll() {
  const [payrollRecords, setPayrollRecords] = useState(PAYROLL_RECORDS);
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [openActionId, setOpenActionId] = useState('');
  const [showAddPayroll, setShowAddPayroll] = useState(false);
  const [notice, setNotice] = useState('');

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return payrollRecords.filter((record) => {
      const matchesStatus = activeFilter === 'All' || record.status === activeFilter;
      const matchesSearch = !query || record.payrollNo.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [payrollRecords, activeFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const visibleRows = filteredRows.slice((page - 1) * pageSize, page * pageSize);
  const filteredCounts = FILTERS.reduce((counts, filter) => ({
    ...counts,
    [filter]: filter === 'All'
      ? payrollRecords.length
      : payrollRecords.filter((record) => record.status === filter).length,
  }), {});
  const period = getDefaultPeriod();

  const changeFilter = (filter) => {
    setActiveFilter(filter);
    setPage(1);
    setOpenActionId('');
  };

  const completePayroll = (payrollRecord, message) => {
    const latestNumber = Math.max(...payrollRecords.map((record) => Number(record.payrollNo.replace(/\D/g, '')) || 0));
    const newRecord = {
      ...payrollRecord,
      payrollNo: `PNO${String(latestNumber + 1).padStart(7, '0')}`,
      processedBy: 'Current user',
    };
    setPayrollRecords((currentRecords) => [newRecord, ...currentRecords]);
    setShowAddPayroll(false);
    setNotice(message);
    setSelectedRecord(newRecord);
  };

  return (
    <section className="payroll-page payroll-ui payroll-list-page">
      <header className="payroll-ui-header">
        <div>
          <div className="payroll-ui-breadcrumb">Payroll <span>/</span> List</div>
          <h2>Payroll List <span className="payroll-list-total">({payrollRecords.length})</span></h2>
          <p>View and manage payroll runs.</p>
        </div>
        <div className="payroll-ui-header-actions">
          <button type="button" className="payroll-ui-button payroll-ui-button-secondary" onClick={() => exportPayrollRows(filteredRows)}>
            <Download size={16} /> Download
          </button>
          <button type="button" className="payroll-ui-button payroll-ui-button-primary" onClick={() => setShowAddPayroll(true)}>
            <Plus size={16} /> Create Payroll
          </button>
        </div>
      </header>

      {notice && (
        <div className="payroll-ui-notice" role="status">
          {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss message"><X size={16} /></button>
        </div>
      )}

      <section className="payroll-ui-panel payroll-list-panel" aria-label="Payroll records">
        <div className="payroll-list-status-filter" role="radiogroup" aria-label="Filter payroll by status">
          {FILTERS.map((filter) => (
            <label key={filter} className={activeFilter === filter ? 'is-selected' : ''}>
              <input
                type="radio"
                name="payroll-status"
                value={filter}
                checked={activeFilter === filter}
                onChange={() => changeFilter(filter)}
              />
              <span>{filter}</span>
              <small>{filteredCounts[filter]}</small>
            </label>
          ))}
        </div>

        <div className="payroll-list-toolbar">
          <label className="payroll-list-filter-label" htmlFor="payroll-list-search">Filter</label>
          <label className="payroll-ui-search payroll-list-search">
            <Search size={16} />
            <input
              id="payroll-list-search"
              type="search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); setOpenActionId(''); }}
              placeholder="Payroll No."
              aria-label="Filter by payroll number"
            />
          </label>
          <label className="payroll-list-page-size">
            <span>Items per page:</span>
            <select
              value={pageSize}
              onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}
              aria-label="Items per page"
            >
              {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        </div>

        <div className="payroll-ui-table-wrap payroll-list-table-wrap">
          <table className="payroll-list-table">
            <thead>
              <tr>
                <th scope="col">Payroll No.</th>
                <th scope="col">Date Created</th>
                <th scope="col">Processed By</th>
                <th scope="col">Payroll Period</th>
                <th scope="col">Employment Type</th>
                <th scope="col">Vendor</th>
                <th scope="col">Employee No.</th>
                <th scope="col">Total Earnings</th>
                <th scope="col">Total Net Pay</th>
                <th scope="col">Status</th>
                <th scope="col"><span className="sr-only">Action</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.length ? visibleRows.map((record) => (
                <tr key={record.payrollNo}>
                  <td className="payroll-list-number">{record.payrollNo}</td>
                  <td>{displayDate(record.dateCreated)}</td>
                  <td>{record.processedBy}</td>
                  <td>{displayDate(record.periodStart)} – {displayDate(record.periodEnd)}</td>
                  <td>{record.employmentType}</td>
                  <td>{record.vendor}</td>
                  <td>{record.employeeCount}</td>
                  <td>{money(record.totalEarnings)}</td>
                  <td><strong>{money(record.totalNetPay)}</strong></td>
                  <td><span className={`payroll-ui-status payroll-ui-status-${record.status.toLowerCase()}`}>{record.status}</span></td>
                  <td>
                    <div className="payroll-list-action">
                      <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={openActionId === record.payrollNo}
                        onClick={() => setOpenActionId((current) => current === record.payrollNo ? '' : record.payrollNo)}
                      >
                        Select <ChevronDown size={14} />
                      </button>
                      {openActionId === record.payrollNo && (
                        <div className="payroll-list-action-menu" role="menu">
                          <button type="button" role="menuitem" onClick={() => { setSelectedRecord(record); setOpenActionId(''); }}>
                            <Eye size={14} /> View details
                          </button>
                          <button type="button" role="menuitem" onClick={() => { exportPayrollRows([record]); setOpenActionId(''); }}>
                            <Download size={14} /> Download record
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td className="payroll-list-empty" colSpan="11">No payroll records match your filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="payroll-ui-pagination payroll-list-pagination">
          <span>
            Showing {filteredRows.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredRows.length)}
            {' '}of {filteredRows.length} payrolls
          </span>
          <div>
            <button type="button" onClick={() => setPage(1)} disabled={page === 1} aria-label="First page">«</button>
            <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} aria-label="Previous page">
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={page === pageNumber ? 'is-current' : ''}
                aria-current={page === pageNumber ? 'page' : undefined}
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}
            <button type="button" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page === totalPages} aria-label="Next page">
              <ChevronRight size={14} />
            </button>
            <button type="button" onClick={() => setPage(totalPages)} disabled={page === totalPages} aria-label="Last page">»</button>
          </div>
        </footer>
      </section>

      <p className="payroll-ui-footnote">These payroll records are sample data for interface preview only. No backend data is connected.</p>

      {selectedRecord && <PayrollDetails record={selectedRecord} onClose={() => setSelectedRecord(null)} />}
      {showAddPayroll && (
        <AddPayrollModal
          employees={EMPLOYEE_PLACEHOLDERS}
          period={period}
          onClose={() => setShowAddPayroll(false)}
          onComplete={completePayroll}
        />
      )}
    </section>
  );
}
