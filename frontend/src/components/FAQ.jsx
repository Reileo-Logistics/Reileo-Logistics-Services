import React, { useMemo, useState } from 'react';
import { ChevronDown, CircleHelp, Search } from 'lucide-react';

const FAQ_ITEMS = [
  {
    category: 'Bookings',
    question: 'How do I add a new booking?',
    answer: 'Go to the Bookings page and click Add Booking. Fill in the customer, delivery details, vehicle, personnel, and other required information. Fields marked with an asterisk (*) are required. Review the information, then click Save.',
  },
  {
    category: 'Bookings',
    question: 'How can I update a booking?',
    answer: 'Find the booking in the list and open the Select menu on its row. Choose Update, edit the needed information, and click Save. Not all details may be changed after a booking reaches a later stage.',
  },
  {
    category: 'Bookings',
    question: 'How do I track a booking?',
    answer: 'Open the Bookings page and use the status tabs or search filters. A booking may appear as Under Review, Approved, Dispatched, Delivered, Completed, Cancelled, or Declined. Open the booking to view its complete details.',
  },
  {
    category: 'Bookings',
    question: 'How do I cancel a booking?',
    answer: 'Find the booking, open its Select menu, and choose Cancel. The booking status will change to Cancelled. If the Cancel option is missing, the booking may already be in a stage that cannot be cancelled.',
  },
  {
    category: 'Bookings',
    question: 'Why can I not save a booking?',
    answer: 'Check that all required fields are complete and that every selected item is valid. Common issues include an unselected customer, missing vehicle or personnel assignment, invalid dates, or an incorrect amount. Correct the highlighted fields and try again.',
  },
  {
    category: 'Account',
    question: 'How do I change my password?',
    answer: 'Select Manage account below the navigation menu. Choose Change Password, enter your current password, then enter and confirm your new password. Your new password must contain at least 8 characters.',
  },
  {
    category: 'Account',
    question: 'How do I update my account details?',
    answer: 'Open Manage account and choose Profile or Edit Account. Review your username and email address, make the needed changes, and save. Make sure the email address is valid and is not already used by another account.',
  },
  {
    category: 'Account',
    question: 'What should I do if I forget my password?',
    answer: 'On the login page, select Forgot your password and enter your registered email address. If an active account uses that email, a password reset link will be sent. Open the link within one hour and choose a new password.',
  },
  {
    category: 'Account',
    question: 'How do I sign out?',
    answer: 'Click Logout at the bottom of the navigation menu. You will be returned to the login page, and the system will end your current sign-in session.',
  },
  {
    category: 'Vehicles',
    question: 'How do I add a vehicle?',
    answer: 'Go to Vehicles and select Add Vehicle. Enter the basic vehicle information, location, specifications, registration details, insurance, acquisition information, and any available documents or photos. Click Save when finished.',
  },
  {
    category: 'Vehicles',
    question: 'How do I find or update a vehicle?',
    answer: 'Open the Vehicles page and search or filter the vehicle list. Open the Select menu beside the vehicle, then choose Update to edit it or View to review it without making changes.',
  },
  {
    category: 'Personnel',
    question: 'How do I add a personnel record?',
    answer: 'Open Personnel and select Add Personnel. Enter the person’s basic information, employment details, benefits, emergency contact, license information, and other available details. Click Save to add the record.',
  },
  {
    category: 'Personnel',
    question: 'How do I assign personnel to a booking?',
    answer: 'Open the booking form and go to Personnel Assignment. Select the direct personnel or subcontractor and then choose the driver and helpers as needed. The system may show the available names and current assignment information.',
  },
  {
    category: 'Personnel',
    question: 'Why is a personnel name missing from the list?',
    answer: 'The person may be inactive, missing required employment information, or not eligible for the selected assignment role. Check the Personnel record and the related Settings records, then refresh the page.',
  },
  {
    category: 'Reports',
    question: 'Where can I view system reports?',
    answer: 'Open Reports from the navigation menu. Choose a report, review the available filters, and generate or download the report. The information shown depends on the current records and your selected options.',
  },
  {
    category: 'Reports',
    question: 'Can I download report data?',
    answer: 'Yes. Open the report you need and use the download or export button if it is available. Reports are usually provided in an Excel-compatible format.',
  },
  {
    category: 'Settings',
    question: 'How do I add or change a system option?',
    answer: 'Open Settings and choose a category from the left side, such as Booking Types, Depots, Personnel Types, or Vehicle Types. Use Add or the Select menu to add or edit an item, enter its name, and set its status.',
  },
  {
    category: 'Logs',
    question: 'What can I find in the Logs page?',
    answer: 'The Logs page records important actions performed in the system, such as account sign-ins, booking changes, and updates to settings. Use the available filters to narrow results by module, action, or date.',
  },
  {
    category: 'Troubleshooting',
    question: 'The page is not loading or is showing an error. What should I do?',
    answer: 'First refresh the page and check your internet connection. If you are signed in, try signing out and signing back in. If the problem continues, copy the error message and send it to the system administrator.',
  },
  {
    category: 'Troubleshooting',
    question: 'Why is an item shown as inactive?',
    answer: 'An item may be inactive because it is no longer in use or was set to Inactive in Settings. Inactive items are normally not available for new bookings, but existing records may still show the previously selected item.',
  },
];

export default function FAQ() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', ...new Set(FAQ_ITEMS.map((item) => item.category))];
  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return FAQ_ITEMS.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesQuery =
        !normalizedQuery ||
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <div className="faq-page">
      <div className="faq-header">
        <div className="faq-heading">
          <span className="faq-heading-icon" aria-hidden="true">
            <CircleHelp size={22} />
          </span>
          <div>
            <h1>Frequently Asked Questions</h1>
            <p>Find quick answers by topic or search below.</p>
          </div>
        </div>
      </div>

      <div className="faq-toolbar">
        <label className="faq-search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search frequently asked questions</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions..."
          />
        </label>
      </div>

      <div className="faq-browser">
        <nav className="faq-tabs" aria-label="FAQ categories">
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

        <div className="faq-content">
          <div className="faq-list" aria-live="polite">
            {filteredItems.length ? (
              filteredItems.map((item) => (
                <details className="faq-item" key={`${item.category}-${item.question}`}>
                  <summary>
                    <span>
                      <small>{item.category}</small>
                      <strong>{item.question}</strong>
                    </span>
                    <ChevronDown className="faq-chevron" size={18} aria-hidden="true" />
                  </summary>
                  <div className="faq-answer">{item.answer}</div>
                </details>
              ))
            ) : (
              <div className="faq-empty">
                <CircleHelp size={28} />
                <h2>No questions found</h2>
                <p>Try a different search or category.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
