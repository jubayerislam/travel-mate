'use client';
import Link from 'next/link';
// The booking page needs the code and the phone it was made with. The phone is passed on without showing it in the address.
export const TripLink = ({ code, phone, ...props }) => <Link href={`/booking-status?code=${code}`} onClick={() => sessionStorage.setItem('booking-phone', phone)} {...props} />;
