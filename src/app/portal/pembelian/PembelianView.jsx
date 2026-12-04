'use client';

// tampilan riwayat pembelian obat pasien
import { FiPackage } from 'react-icons/fi';
import { TombolAksi } from '@/components/Actions';
import FilterBar from '@/components/FilterBar';
import TransaksiTable from '@/components/TransaksiTable';
import { Button, Card, PageHeader } from '@/components/ui';
import { STATUS_TRANSAKSI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { apiTransaksi } from '@/lib/browser/api';

function AksiPembelian({ t }) {
  if (t.status_transaksi !== 'menunggu_konfirmasi') return null;
  return (
    <TombolAksi size="xs" variant="bahaya" konfirmasi="Batalkan pesanan ini?" onRun={() => apiTransaksi.ubahStatus(t.id, 'batal')}>
      Batalkan
    </TombolAksi>
  );
}

export default function PembelianView({ filter, transaksi }) {
  return (
    <>
      <PageHeader title="Riwayat pembelian obat" subtitle="Pesanan dibayar dan diambil langsung di kasir klinik.">
        <Button href="/obat" variant="kaca">
          <FiPackage /> Buka apotek
        </Button>
      </PageHeader>
      <Card>
        <FilterBar
          action="/portal/pembelian"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'status', label: 'Status', type: 'select', all: 'Semua status', options: Object.entries(STATUS_TRANSAKSI).map(([value, s]) => ({ value, label: s.label })) },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.transaksi },
          ]}
        />
        <TransaksiTable transaksi={transaksi} empty="Belum ada pembelian obat pada filter ini." aksi={(t) => <AksiPembelian t={t} />} />
      </Card>
    </>
  );
}
