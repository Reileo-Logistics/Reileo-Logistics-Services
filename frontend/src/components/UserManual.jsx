import React, { useMemo, useState } from 'react';
import { BookOpen, CircleHelp, Search } from 'lucide-react';

const MANUAL_ITEMS = [
  {
    category: 'Getting started',
    title: 'How do I sign in and find my way around?',
    steps: [
      'Enter your username and password on the login page, then select Sign In.',
      'After signing in, use the menu on the left to open areas such as Bookings, Vehicles, Reports, and Settings.',
      'On a phone or small screen, use the menu button to show or hide the navigation.',
      'When finished, select Logout at the bottom of the navigation menu.',
    ],
  },
  {
    category: 'Getting started',
    title: 'How do I use search and filters?',
    steps: [
      'Open the page that contains the records you need.',
      'Enter a name, number, or other search detail in the search box, or choose from the available filters.',
      'If the page has status tabs, select a tab to narrow the list to that status.',
      'Clear the search or choose a different tab to see more results.',
    ],
  },
  {
    category: 'Bookings',
    title: 'How do I create a booking?',
    steps: [
      'Open Bookings and select Add Booking.',
      'Fill in the booking details, including the customer, dates, depot, origin, and destination.',
      'Continue through the form sections to assign a vehicle and personnel, and enter trip, item, pricing, or expense details that apply.',
      'Complete every field marked with an asterisk (*). Check the information, then select Save.',
      'If the form shows an error, correct the highlighted fields and save again.',
    ],
  },
  {
    category: 'Bookings',
    title: 'How do I find, view, or update a booking?',
    steps: [
      'Open Bookings and search by booking number or use the status tabs to narrow the list.',
      'Open Select on the matching row.',
      'Choose View to review the booking, or Update to edit it.',
      'Make the changes and select Save. Some information may no longer be editable after the booking moves to a later stage.',
    ],
  },
  {
    category: 'Bookings',
    title: 'What do the booking statuses mean?',
    steps: [
      'Under Review: the booking is waiting to be checked.',
      'Approved: the booking has been accepted.',
      'Dispatched: the trip has started.',
      'Delivered: the shipment has been delivered.',
      'Completed: the booking process is finished.',
      'Cancelled or Declined: the booking will not continue.',
    ],
  },
  {
    category: 'Bookings',
    title: 'How do I cancel a booking?',
    steps: [
      'Find the booking and open Select on its row.',
      'Choose Cancel and confirm if the system asks you to.',
      'The booking status changes to Cancelled. If Cancel is not available, the booking may have reached a stage where it cannot be cancelled.',
    ],
  },
  {
    category: 'Customers and vendors',
    title: 'How do I add or update a customer or vendor?',
    steps: [
      'Open Customers or Vendors from the navigation menu.',
      'Select the add option to create a record, or find the existing record and open its row menu to update it.',
      'Enter the requested contact and business information. Complete required fields before saving.',
      'If the name or email is reported as already in use, check whether a record already exists.',
    ],
  },
  {
    category: 'Vehicles',
    title: 'How do I add or update a vehicle?',
    steps: [
      'Open Vehicles and select Add Vehicle, or find a vehicle and choose Update from its row menu.',
      'Enter the vehicle details, including its type, plate number, location, and status.',
      'Complete other sections such as specifications, registration, insurance, and acquisition details when information is available.',
      'Add vehicle photos or documents if needed, then select Save.',
    ],
  },
  {
    category: 'Vehicles',
    title: 'Why can’t I select a vehicle for a booking?',
    steps: [
      'Check that the vehicle is active and available.',
      'Make sure its vehicle type and other required details have been entered.',
      'Check that the vehicle matches the booking requirements and is not already assigned elsewhere.',
      'If you updated the vehicle just now, close and reopen the booking form to refresh the list.',
    ],
  },
  {
    category: 'Personnel and payroll',
    title: 'How do I add personnel and assign them to a booking?',
    steps: [
      'Open Personnel and select Add Personnel. Fill in the person’s basic details and the employment information needed for their role.',
      'Save the personnel record before assigning the person to a booking.',
      'In the booking form, open Personnel Assignment and select the driver and helpers as needed.',
      'If the name is missing, check that the record is active and has the right role or employment details.',
    ],
  },
  {
    category: 'Personnel and payroll',
    title: 'Where can I review payroll information?',
    steps: [
      'Open Payroll to view or manage payroll records available to your account.',
      'Open Payroll Summary to review the available summary information.',
      'Use the filters shown on the page to narrow the information, when available.',
    ],
  },
  {
    category: 'Reports and settings',
    title: 'How do I view or download a report?',
    steps: [
      'Open Reports and choose the report you need.',
      'Set the available filters, such as a date range or status.',
      'Generate or refresh the report to see matching records.',
      'Use the download or export option if it is shown on the page.',
    ],
  },
  {
    category: 'Reports and settings',
    title: 'How do I manage options in Settings?',
    steps: [
      'Open Settings and select a category, such as Booking Types, Depots, Personnel Types, or Vehicle Types.',
      'Use Add to create an option, or open Select beside an existing option to edit it.',
      'Enter the name and choose whether the option is Active or Inactive, then save.',
      'Inactive options are generally hidden from new forms but may still appear on older records.',
    ],
  },
  {
    category: 'Account and help',
    title: 'How do I change my account details or password?',
    steps: [
      'Select Manage account near the bottom of the navigation menu.',
      'Choose the profile or password option.',
      'For a password change, enter your current password and a new password of at least 8 characters, then confirm it.',
      'Save your changes. If you have forgotten your password, use Forgot your password on the login page.',
    ],
  },
  {
    category: 'Account and help',
    title: 'What should I do if something goes wrong?',
    steps: [
      'Check that all required information is filled in and try the action again.',
      'Refresh the page. If you were signed out, sign in again.',
      'If the problem continues, note what you were doing and copy the error message.',
      'Send those details to your system administrator so they can help.',
    ],
  },
];

export default function UserManual() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', ...new Set(MANUAL_ITEMS.map((item) => item.category))];
  const manualSections = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return [...new Set(MANUAL_ITEMS.map((item) => item.category))]
      .filter((section) => category === 'All' || category === section)
      .map((section) => {
        const topics = MANUAL_ITEMS.filter((item) => item.category === section)
          .filter((item) =>
            !normalizedQuery ||
            item.title.toLowerCase().includes(normalizedQuery) ||
            item.steps.some((step) => step.toLowerCase().includes(normalizedQuery))
          );
        return { title: section, topics };
      })
      .filter((section) => section.topics.length > 0);
  }, [category, query]);

  return (
    <div className="faq-page user-manual-page">
      <div className="faq-header">
        <div className="faq-heading">
          <span className="faq-heading-icon" aria-hidden="true">
            <BookOpen size={22} />
          </span>
          <div>
            <h1>User Manual</h1>
            <p>A step-by-step guide to the main parts of the system.</p>
          </div>
        </div>
      </div>

      <div className="faq-toolbar">
        <label className="faq-search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search the user manual</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a topic or step..."
          />
        </label>
      </div>

      <div className="faq-browser">
        <nav className="faq-tabs" aria-label="User manual sections">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
              aria-current={category === item ? 'page' : undefined}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="faq-content" aria-live="polite">
          <div className="user-manual-content">
            {manualSections.length ? (
              manualSections.map((section) => (
                <section className="user-manual-section" key={section.title}>
                  <h2>{section.title}</h2>
                  {section.topics.map((item) => (
                    <article className="user-manual-topic" key={item.title}>
                      <h3>{item.title}</h3>
                      <ol>
                        {item.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </article>
                  ))}
                </section>
              ))
            ) : (
              <div className="faq-empty">
                <CircleHelp size={28} />
                <h2>No instructions found</h2>
                <p>Try a different search or section.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
