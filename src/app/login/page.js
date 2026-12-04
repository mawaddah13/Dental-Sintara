// halaman login & daftar pasien
import LoginView from './LoginView';

export const metadata = { title: 'Masuk / Daftar' };

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  let tab = 'masuk';
  if (sp.tab === 'daftar') tab = 'daftar';
  let next = '';
  if (typeof sp.next === 'string') next = sp.next;
  return <LoginView tabAwal={tab} next={next} />;
}
