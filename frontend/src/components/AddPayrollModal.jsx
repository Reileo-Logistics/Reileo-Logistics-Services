import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  X,
} from 'lucide-react';

const STEPS = ['Date', 'Payments', 'Review'];
const MANDATORY_CONTRIBUTIONS = [
  { id: 'sss', name: 'SSS', description: 'Social Security System' },
  { id: 'philhealth', name: 'PhilHealth', description: 'Philippine Health Insurance Corporation' },
  { id: 'pagibig', name: 'PAG-IBIG Contributions', description: 'Pag-IBIG Fund Membership Savings' },
];
const EARNING_FIELDS = [
  { id: 'basicSalary', label: 'Basic Salary', units: 'Trips / Days / Hrs' },
  { id: 'incentives', label: 'Incentives', units: 'Units' },
  { id: 'holidayPay', label: 'Holiday Pay', units: 'Days' },
  // { id: 'overtime', label: 'Overtime', units: 'Hours' },
  { id: 'allowance', label: 'Allowance', units: '' },
  { id: 'adjustment', label: 'Adjustment', units: '' },
    { id: 'other', label: 'Other Earnings' },
];
const DEDUCTION_FIELDS = [
  // { id: 'riderLate', label: 'Rider Late' },
  { id: 'charges', label: 'Charges' },
  // { id: 'meals', label: 'Meals' },
  { id: 'sss', label: 'SSS' },
  { id: 'philhealth', label: 'PhilHealth' },
  { id: 'sssLoan', label: 'SSS Loan' },
  { id: 'pagibig', label: 'Pag-IBIG' },
  { id: 'pagibigStl', label: 'Pag-IBIG STL' },
  // { id: 'utilities', label: 'Utilities' },
  { id: 'cashAdvance', label: 'Cash Advance' },
  { id: 'other', label: 'Other Deductions' },
];

function getInitialPayrollDetails(employee) {
  return {
    units: {
      basicSalary: employee.trips,
      incentives: 0,
      holidayPay: 0,
      overtime: 0,
    },
    earnings: {
      basicSalary: employee.basicPay,
      incentives: 0,
      holidayPay: 0,
      overtime: employee.overtime,
      allowance: employee.allowance,
      adjustment: 0,
    },
    deductions: Object.fromEntries(DEDUCTION_FIELDS.map(({ id }) => [
      id,
      id === 'other' ? employee.deductions : 0,
    ])),
  };
}

const formatCurrency = (value) => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 2,
}).format(value);

const formatDate = (value) => value
  ? new Intl.DateTimeFormat('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
    .format(new Date(`${value}T00:00:00`))
  : '—';

function getDefaultDates(period) {
  const [year, month] = period.split('-').map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const start = `${period}-01`;
  const end = `${period}-${String(Math.min(lastDay, 15)).padStart(2, '0')}`;
  const payDate = `${period}-${String(Math.min(lastDay, 15)).padStart(2, '0')}`;
  return { start, end, payDate };
}

export default function AddPayrollModal({ employees, period, onClose, onComplete }) {
  const defaults = getDefaultDates(period);
  const [step, setStep] = useState(0);
  const [dates, setDates] = useState(defaults);
  const [selectedIds, setSelectedIds] = useState(() => employees.map((employee) => employee.id));
  const [paymentMethods, setPaymentMethods] = useState(() => Object.fromEntries(
    employees.map((employee) => [employee.id, 'Bank transfer']),
  ));
  const [activeEmployeeId, setActiveEmployeeId] = useState(() => employees[0]?.id || '');
  const [payrollDetails, setPayrollDetails] = useState(() => Object.fromEntries(
    employees.map((employee) => [employee.id, getInitialPayrollDetails(employee)]),
  ));
  const [contributions, setContributions] = useState(() => Object.fromEntries(
    MANDATORY_CONTRIBUTIONS.map(({ id }) => [id, true]),
  ));
  const [payrollGenerated, setPayrollGenerated] = useState(false);
  const [error, setError] = useState('');

  const selectedEmployees = useMemo(
    () => employees.filter((employee) => selectedIds.includes(employee.id)),
    [employees, selectedIds],
  );
  const allSelected = employees.length > 0 && selectedIds.length === employees.length;
  const selectedContributions = MANDATORY_CONTRIBUTIONS.filter(({ id }) => contributions[id]);
  const employeeTotals = (employeeId) => {
    const details = payrollDetails[employeeId];
    if (!details) return { earnings: 0, deductions: 0, netPay: 0 };
    const earnings = Object.values(details.earnings).reduce((total, value) => total + value, 0);
    const deductions = Object.values(details.deductions).reduce((total, value) => total + value, 0);
    return { earnings, deductions, netPay: earnings - deductions };
  };
  const totals = useMemo(() => selectedEmployees.reduce((summary, employee) => {
    const detail = payrollDetails[employee.id];
    const currentTotals = employeeTotals(employee.id);
    return {
      trips: summary.trips + (detail?.units.basicSalary || 0),
      earnings: summary.earnings + currentTotals.earnings,
      deductions: summary.deductions + currentTotals.deductions,
      netPay: summary.netPay + currentTotals.netPay,
    };
  }, { trips: 0, earnings: 0, deductions: 0, netPay: 0 }), [selectedEmployees, payrollDetails]);
  const activeEmployee = employees.find((employee) => employee.id === activeEmployeeId) || employees[0] || null;
  const activeDetails = activeEmployee ? payrollDetails[activeEmployee.id] : null;
  const activeTotals = activeEmployee ? employeeTotals(activeEmployee.id) : { earnings: 0, deductions: 0, netPay: 0 };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const updateDate = (field, value) => {
    setDates((currentDates) => ({ ...currentDates, [field]: value }));
    setError('');
  };

  const toggleEmployee = (employeeId) => {
    setActiveEmployeeId(employeeId);
    setSelectedIds((currentIds) => currentIds.includes(employeeId)
      ? currentIds.filter((id) => id !== employeeId)
      : [...currentIds, employeeId]);
    setError('');
  };

  const updatePayrollDetail = (employeeId, section, field, value) => {
    const amount = Math.max(0, Number(value) || 0);
    setPayrollDetails((currentDetails) => ({
      ...currentDetails,
      [employeeId]: {
        ...currentDetails[employeeId],
        [section]: {
          ...currentDetails[employeeId][section],
          [field]: amount,
        },
      },
    }));
  };

  const continueToNextStep = () => {
    if (step === 0 && (!dates.start || !dates.end || !dates.payDate || dates.start > dates.end)) {
      setError('Choose a valid payroll period and payment date. The start date must be on or before the end date.');
      return;
    }
    if (step === 1 && selectedIds.length === 0) {
      setError('Select at least one employee to continue.');
      return;
    }
    setError('');
    if (step === 0) setPayrollGenerated(true);
    setStep((currentStep) => Math.min(STEPS.length - 1, currentStep + 1));
  };

  const goToPreviousStep = () => {
    setError('');
    setStep((currentStep) => Math.max(0, currentStep - 1));
  };

  const completePayroll = (action) => {
    const payrollRecord = {
      periodStart: dates.start,
      periodEnd: dates.end,
      dateCreated: new Date().toISOString().slice(0, 10),
      employmentType: 'Direct hire',
      vendor: '—',
      employeeCount: selectedEmployees.length,
      totalEarnings: totals.earnings,
      totalNetPay: totals.netPay,
      status: action === 'saved as a draft' ? 'Draft' : 'Approved',
      contributions: selectedContributions.map(({ id, name }) => ({ id, name })),
      employees: selectedEmployees.map((employee) => ({
        id: employee.id,
        name: employee.name,
        role: employee.role,
        trips: payrollDetails[employee.id].units.basicSalary,
        earnings: Object.values(payrollDetails[employee.id].earnings)
          .reduce((total, value) => total + value, 0),
        deductions: Object.values(payrollDetails[employee.id].deductions)
          .reduce((total, value) => total + value, 0),
        netPay: employeeTotals(employee.id).netPay,
        paymentMethod: paymentMethods[employee.id],
      })),
    };
    onComplete(payrollRecord, `Payroll ${action} in this demo preview. No data was sent to a backend.`);
  };

  return (
    <div className="payroll-ui-backdrop payroll-wizard-backdrop" onMouseDown={onClose}>
      <section
        className="payroll-ui-dialog payroll-wizard-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-payroll-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="payroll-wizard-header">
          <div>
            <h2 id="add-payroll-title">Add payroll</h2>
            <p>Create a payroll period and review employee payments.</p>
          </div>
          <button type="button" className="payroll-ui-icon-button" onClick={onClose} aria-label="Close add payroll">
            <X size={19} />
          </button>
        </header>

        <ol className="payroll-wizard-stepper" aria-label="Payroll creation steps">
          {STEPS.map((label, index) => (
            <li
              key={label}
              className={`payroll-wizard-step${step === index ? ' is-current' : ''}${step > index ? ' is-complete' : ''}`}
              aria-current={step === index ? 'step' : undefined}
            >
              <span className="payroll-wizard-step-marker">
                {step > index ? <Check size={14} /> : <span>{index + 1}</span>}
              </span>
              <span className="payroll-wizard-step-label">{label}</span>
            </li>
          ))}
        </ol>

        <div className="payroll-wizard-body">
          {step === 0 && (
            <section aria-labelledby="payroll-period-heading">
              <div className="payroll-wizard-section-heading">
                <span className="payroll-wizard-eyebrow">Step 1 of 3</span>
                <h3 id="payroll-period-heading">Set the payroll dates</h3>
                <p>Choose the pay period covered by this payroll and its payment date.</p>
              </div>
              <div className="payroll-wizard-date-grid">
                <label>
                  <span>Period start</span>
                  <input
                    type="date"
                    value={dates.start}
                    onChange={(event) => updateDate('start', event.target.value)}
                    required
                  />
                </label>
                <label>
                  <span>Period end</span>
                  <input
                    type="date"
                    value={dates.end}
                    onChange={(event) => updateDate('end', event.target.value)}
                    required
                  />
                </label>
                {/* <label className="payroll-wizard-pay-date">
                  <span>Payment date</span>
                  <input
                    type="date"
                    value={dates.payDate}
                    onChange={(event) => updateDate('payDate', event.target.value)}
                    required
                  />
                </label> */}

                
              </div>
              <div className="payroll-wizard-info">
                <CalendarDays size={16} aria-hidden="true" />
                <span>Selected period: {formatDate(dates.start)} – {formatDate(dates.end)}</span>
              </div>
              <fieldset className="payroll-wizard-contributions">
                <legend>Mandatory contributions</legend>
                <p>Select the statutory contributions to include in this payroll preview.</p>
                <div className="payroll-wizard-contribution-list">
                  {MANDATORY_CONTRIBUTIONS.map(({ id, name, description }) => (
                    <label className="payroll-wizard-contribution-option" key={id}>
                      <input
                        type="checkbox"
                        checked={contributions[id]}
                        onChange={() => setContributions((current) => ({ ...current, [id]: !current[id] }))}
                      />
                      <span>
                        <strong>{name}</strong>
                        <small>{description}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>
          )}

          {step === 1 && (
            <section aria-labelledby="payroll-payments-heading">
              <div className="payroll-wizard-section-heading">
                <span className="payroll-wizard-eyebrow">Step 2 of 3</span>
                <h3 id="payroll-payments-heading">Choose employee payments</h3>
                <p>Select the employees to include and their payment method.</p>
              </div>
              {payrollGenerated && (
                <div className="payroll-wizard-generated-note" role="status">
                  <CheckCircle2 size={16} />
                  Payroll preview generated from sample data. No records have been saved.
                </div>
              )}
              <div className="payroll-wizard-payment-layout">
                <aside className="payroll-wizard-employee-sidebar" aria-label="Payroll employees">
                  <header className="payroll-wizard-employee-sidebar-header">
                    <div><h4>Employees</h4><span>{selectedEmployees.length} of {employees.length} selected</span></div>
                    <label>
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={() => setSelectedIds(allSelected ? [] : employees.map((employee) => employee.id))}
                      />
                      <span>Select all</span>
                    </label>
                  </header>
                  <div className="payroll-wizard-employee-list">
                    {employees.map((employee) => (
                      <div
                        key={employee.id}
                        className={`payroll-wizard-employee-item${activeEmployee?.id === employee.id ? ' is-active' : ''}${selectedIds.includes(employee.id) ? '' : ' is-unselected'}`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(employee.id)}
                          onChange={() => toggleEmployee(employee.id)}
                          aria-label={`Include ${employee.name}`}
                        />
                        <button type="button" onClick={() => setActiveEmployeeId(employee.id)}>
                          <strong>{employee.name}</strong>
                          <small>{employee.role}</small>
                        </button>
                      </div>
                    ))}
                  </div>
                </aside>

                <div className="payroll-wizard-payment-workspace">
                  {activeEmployee && activeDetails ? (
                    <>
                      <section className="payroll-wizard-employee-profile" aria-label="Selected employee details">
                        <div className="payroll-wizard-profile-name">
                          <small>Employee</small>
                          <strong>{activeEmployee.name}</strong>
                          <span>{activeEmployee.id}</span>
                        </div>
                        <div><small>Personnel type</small><strong>{activeEmployee.role}</strong></div>
                        <div><small>Department</small><strong>{activeEmployee.department}</strong></div>
                        <div><small>Daily rate</small><strong>{formatCurrency(activeEmployee.basicPay / 22)}</strong></div>
                        <label className="payroll-wizard-payment-method">
                          <small>Payment method</small>
                          <select
                            value={paymentMethods[activeEmployee.id]}
                            onChange={(event) => setPaymentMethods((currentMethods) => ({
                              ...currentMethods,
                              [activeEmployee.id]: event.target.value,
                            }))}
                            aria-label={`Payment method for ${activeEmployee.name}`}
                          >
                            <option>Bank transfer</option>
                            <option>Cash</option>
                            <option>Check</option>
                          </select>
                        </label>
                      </section>

                      <div className="payroll-wizard-pay-panels">
                        <fieldset className="payroll-wizard-pay-panel payroll-wizard-earnings-panel">
                          <legend>Earnings</legend>
                          <div className="payroll-wizard-field-headings">
                            <span>Earning</span><span>Trips / days / hrs</span><span>Amount</span>
                          </div>
                          <div className="payroll-wizard-earning-fields">
                            {EARNING_FIELDS.map(({ id, label, units }) => (
                              <div className="payroll-wizard-earning-row" key={id}>
                                <span className="payroll-wizard-field-name">{label}</span>
                                {units ? (
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={activeDetails.units[id]}
                                    onChange={(event) => updatePayrollDetail(activeEmployee.id, 'units', id, event.target.value)}
                                    aria-label={`${label} trips, days, or hours`}
                                  />
                                ) : <span className="payroll-wizard-no-units">—</span>}
                                <label className="payroll-wizard-amount-input">
                                  <span className="sr-only">{label} amount</span>
                                  <span aria-hidden="true">₱</span>
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={activeDetails.earnings[id]}
                                    onChange={(event) => updatePayrollDetail(activeEmployee.id, 'earnings', id, event.target.value)}
                                    aria-label={`${label} amount`}
                                  />
                                </label>
                              </div>
                            ))}
                          </div>
                        </fieldset>

                        <fieldset className="payroll-wizard-pay-panel payroll-wizard-deductions-panel">
                          <legend>Deductions</legend>
                          <div className="payroll-wizard-deduction-fields">
                            {DEDUCTION_FIELDS.map(({ id, label }) => (
                              <label className="payroll-wizard-deduction-field" key={id}>
                                <span>{label}</span>
                                <span className="payroll-wizard-amount-input">
                                  <span aria-hidden="true">₱</span>
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={activeDetails.deductions[id]}
                                    onChange={(event) => updatePayrollDetail(activeEmployee.id, 'deductions', id, event.target.value)}
                                    aria-label={`${label} deduction amount`}
                                  />
                                </span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      </div>

                      <section className="payroll-wizard-earnings-summary" aria-label={`Earnings summary for ${activeEmployee.name}`}>
                        <h4>Earnings summary</h4>
                        <div>
                          <span>Total earnings<strong>{formatCurrency(activeTotals.earnings)}</strong></span>
                          <span>Total deductions<strong>{formatCurrency(activeTotals.deductions)}</strong></span>
                          <span className="payroll-wizard-summary-net">Net pay<strong>{formatCurrency(activeTotals.netPay)}</strong></span>
                        </div>
                      </section>
                    </>
                  ) : (
                    <div className="payroll-wizard-empty-employee">No employees available for this payroll.</div>
                  )}
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section aria-labelledby="payroll-review-heading">
              <span className="payroll-wizard-eyebrow">Step 3 of 3</span>
              <div className="payroll-wizard-review-heading">
                <div>
                  <h3 id="payroll-review-heading">Review payroll</h3>
                  <p>Confirm the period, contributions, and payment totals before submitting.</p>
                </div>
                <button type="button" className="payroll-wizard-edit-link" onClick={goToPreviousStep}>
                  Edit payments
                </button>
              </div>
              <div className="payroll-wizard-review-meta">
                <div><span>Payroll period</span><strong>{formatDate(dates.start)} – {formatDate(dates.end)}</strong></div>
                {/* <div><span>Payment date</span><strong>{formatDate(dates.payDate)}</strong></div> */}
                <div><span>Employees</span><strong>{selectedEmployees.length}</strong></div>
                <div><span>Mandatory contributions</span><strong>{selectedContributions.length} selected</strong></div>
              </div>
              <div className="payroll-wizard-review-contributions">
                <span>Contributions included</span>
                <div>
                  {selectedContributions.length
                    ? selectedContributions.map(({ id, name }) => <span key={id}>{name}</span>)
                    : <small>None selected</small>}
                </div>
              </div>
              <div className="payroll-wizard-review-table-wrap">
                <table className="payroll-wizard-table payroll-wizard-review-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>No. of trips</th>
                      <th>Earnings</th>
                      <th>Deduction</th>
                      <th>Net pay</th>
                      <th>Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedEmployees.map((employee) => (
                      <tr key={employee.id}>
                        <td><strong>{employee.name}</strong><small>{employee.id}</small></td>
                        <td>{payrollDetails[employee.id].units.basicSalary}</td>
                        <td>{formatCurrency(employeeTotals(employee.id).earnings)}</td>
                        <td>{formatCurrency(employeeTotals(employee.id).deductions)}</td>
                        <td><strong>{formatCurrency(employeeTotals(employee.id).netPay)}</strong></td>
                        <td>{paymentMethods[employee.id]}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th>Total</th>
                      <th>{totals.trips}</th>
                      <th>{formatCurrency(totals.earnings)}</th>
                      <th>{formatCurrency(totals.deductions)}</th>
                      <th>{formatCurrency(totals.netPay)}</th>
                      <th aria-label="Payment methods" />
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="payroll-wizard-demo-note">
                <Circle size={14} />
                This is sample payroll data. Submitting will not initiate real payments or save records.
              </div>
            </section>
          )}

          {error && <p className="payroll-wizard-error" role="alert">{error}</p>}
        </div>

        <footer className="payroll-wizard-footer">
          <div>
            {step > 0 && (
              <button type="button" className="payroll-ui-button payroll-ui-button-secondary" onClick={goToPreviousStep}>
                <ArrowLeft size={16} /> Previous
              </button>
            )}
          </div>
          <div className="payroll-wizard-footer-actions">
            {step === 0 && (
              <button type="button" className="payroll-ui-button payroll-ui-button-secondary" onClick={onClose}>Cancel</button>
            )}
            {step < 2 ? (
              <button type="button" className="payroll-ui-button payroll-ui-button-primary" onClick={continueToNextStep}>
                {step === 0 ? <><CheckCircle2 size={16} /> Generate payroll</> : <>Review payroll <ArrowRight size={16} /></>}
              </button>
            ) : (
              <>
                <button type="button" className="payroll-ui-button payroll-ui-button-secondary" onClick={() => completePayroll('saved as a draft')}>
                  Save as draft
                </button>
                <button type="button" className="payroll-ui-button payroll-ui-button-primary" onClick={() => completePayroll('submitted')}>
                  <CheckCircle2 size={16} /> Submit payroll
                </button>
              </>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
}

