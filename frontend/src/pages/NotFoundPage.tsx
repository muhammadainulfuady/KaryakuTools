import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, EmptyState } from '../components/ui';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Halaman Tidak Ditemukan | KaryakuTools';
  }, []);

  return (
    <div className="py-8">
      <EmptyState
        icon="bx-compass"
        title="Halaman tidak ditemukan"
        description="Tautan yang Anda buka tidak tersedia di KaryakuTools. Kembali ke halaman utama untuk memilih alat."
        action={
          <Link to="/" className="no-underline">
            <Button variant="primary" leftIcon="bx-home-alt">
              Kembali ke Beranda
            </Button>
          </Link>
        }
      />
    </div>
  );
}
