// ikon kartu poli. nama ikon tersimpan di kolom poli.ikon (daftar pilihannya ada di lib/konstanta.js)
import { FaChild, FaTeeth, FaTeethOpen, FaTooth } from 'react-icons/fa';
import { FiScissors, FiShield, FiSmile, FiSun } from 'react-icons/fi';

const IKON = { sun: FiSun, scissors: FiScissors, tooth: FaTooth, teeth: FaTeeth, teethOpen: FaTeethOpen, child: FaChild, smile: FiSmile, shield: FiShield };

export default function IkonPoli({ ikon, size = 24, className }) {
  let Ikon = IKON[ikon];
  if (!Ikon) Ikon = FaTooth;
  return <Ikon size={size} className={className} aria-hidden="true" />;
}