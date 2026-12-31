export const CATEGORIES = { beach: 'Beach', hills: 'Hills', nature: 'Nature', adventure: 'Adventure', family: 'Family', honeymoon: 'Honeymoon', international: 'International' };
export const METHODS = { cash: 'Cash', bank: 'Bank transfer', bkash: 'bKash', nagad: 'Nagad', online: 'Card or online' };
export const ROLES = { owner: 'Owner', manager: 'Manager', accountant: 'Accountant', staff: 'Booking staff' };
export const EXPENSES = { transport: 'Transport', hotel: 'Hotel', food: 'Food', guide: 'Guide', tickets: 'Tickets', marketing: 'Marketing', office: 'Office', salary: 'Salary', other: 'Other' };
export const BOOKING_STATUS = { pending: 'Pending', confirmed: 'Confirmed', cancelled: 'Cancelled', completed: 'Completed' };
export const PAYMENT_STATUS = { pending: 'To verify', verified: 'Verified', rejected: 'Rejected' };
export const options = (map) => Object.entries(map).map(([value, label]) => ({ value, label }));
