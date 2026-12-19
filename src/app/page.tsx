import { redirect } from 'next/navigation';

// Middleware sends signed-out visitors to /login, so this only needs to point at the app.
export default function RootPage() {
  redirect('/home');
}
