import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { Toast } from '../components/it/ITComponents'
import {
  Ticket,
  Users,
  Building2,
  Briefcase,
  HeartPulse,
  ArrowRight,
  Printer,
  RotateCcw,
} from 'lucide-react'

export default function AmbilNomor() {
  const [tombolList, setTombolList] = useState([])
  const [tiket, setTiket] = useState(null)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState(false)
  const [loadingId, setLoadingId] = useState(null)

  useEffect(() => {
    api.getTombol().then((d) => setTombolList(d.tombol)).catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!tiket) return

    const timer = setTimeout(() => {
      setTiket(null)
    }, 10000)

    return () => clearTimeout(timer)
  }, [tiket])

  // Toast "berhasil" hilang sendiri setelah beberapa detik
  useEffect(() => {
    if (!sukses) return

    const timer = setTimeout(() => {
      setSukses(false)
    }, 4000)

    return () => clearTimeout(timer)
  }, [sukses])

  async function handleAmbil(tombol) {
    setError('')
    setLoadingId(tombol.TombolID)
    try {
      const hasil = await api.ambilNomor(tombol.TombolID)
      setTiket(hasil)
      setSukses(true)
      // buka struk cetak di tab baru, sama seperti perilaku aplikasi lama
      window.open(
        api.cetakStrukUrl(tombol.TombolID, hasil.tombol_nama, hasil.nomor, hasil.prefix),
        '_blank'
      )
    } catch (e) {
      setError(e.message)
    } finally {
      setLoadingId(null)
    }
  }

  function namaTampil(nama) {
    const n = (nama || '').toLowerCase()
    if (n.includes('asuransi') || n.includes('perusahaan')) return 'POLIKLINIK RAWAT JALAN'
    if (n.includes('umum')) return 'PUSAT INFORMASI'
    return nama
  }

  function getIcon(t, index) {
    const nama = (t?.Nama || '').toLowerCase()
    if (nama.includes('asuransi')) {
      return <Building2 size={28} strokeWidth={1.8} />
    }
    if (nama.includes('perusahaan')) {
      return <Briefcase size={28} strokeWidth={1.8} />
    }
    if (nama.includes('saraf') || nama.includes('dalam')) {
      return <HeartPulse size={28} strokeWidth={1.8} />
    }
    return <Users size={28} strokeWidth={1.8} />
  }

  // Toast: error diutamakan, kalau tidak ada tampilkan "berhasil"
  const toast = error
    ? { type: 'error', text: error }
    : sukses
      ? { type: 'success', text: 'Nomor berhasil diambil' }
      : null

  return (
    <div className="ambil-page">

      {/* HERO */}
      <section className="ambil-hero">

        <div className="ambil-hero__icon">
          <Ticket size={25} strokeWidth={1.9} />
        </div>

        <div className="ambil-hero__content">
          <span className="ambil-hero__eyebrow">
            PENDAFTARAN PASIEN
          </span>

          <h1>
            Ambil Nomor Antrian
          </h1>

          {/* <p>
            Silakan pilih jenis pendaftaran sesuai kebutuhan Anda.
          </p> */}
        </div>

      </section>

      <Toast
        toast={toast}
        onClose={() => {
          setError('')
          setSukses(false)
        }}
      />

      {/* TIKET */}
      {tiket && (
        <section className="ambil-ticket">

          <div className="ambil-ticket__content">

            <div className="ambil-ticket__left">
              <span className="ambil-ticket__category">
                {namaTampil(tiket.tombol_nama)}
              </span>

              <span>Nomor Antrian Anda</span>

              <strong>
                {tiket.nomor_display}
              </strong>

              <p>
                Silakan ambil struk yang tercetak dan
                tunggu nomor Anda dipanggil.
              </p>
            </div>

            <div className="ambil-ticket__print">
              <Printer size={22} />
              <span>Struk sedang dicetak</span>
            </div>

          </div>

          <div className="ambil-ticket__bottom">
            <span>
              Mohon menunggu di ruang tunggu sampai nomor Anda dipanggil.
            </span>

            <button
              type="button"
              onClick={() => setTiket(null)}
            >
              <RotateCcw size={15} />
              Ambil nomor lagi
            </button>
          </div>

        </section>
      )}

      {/* CHOOSE REGISTRATION */}
      {!tiket && (
        <section className="ambil-selection">

          <div className="ambil-selection__heading">
            <div>
              <h2>Pilih Pendaftaran</h2>
              <p>
                Ketuk salah satu pilihan di bawah untuk mendapatkan nomor antrian.
              </p>
            </div>

            <div className="ambil-selection__indicator">
              <span />
              Pilih salah satu
            </div>
          </div>

          <div className="ambil-options">

            {tombolList.map((t, index) => {
              const isLoading = loadingId === t.TombolID

              return (
                <button
                  key={t.TombolID}
                  type="button"
                  className={`ambil-option ambil-option--${index % 4}`}
                  disabled={loadingId !== null}
                  onClick={() => handleAmbil(t)}
                >

                  {/* ICON */}
                  <div className="ambil-option__icon">
                    {getIcon(t, index)}
                  </div>

                  {/* NUMBER */}
                  <span className="ambil-option__number">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* CONTENT */}
                  <div className="ambil-option__content">

                    {/* <span className="ambil-option__label">
                    JENIS PENDAFTARAN
                  </span> */}

                    <h3>
                      {namaTampil(t.Nama)}
                    </h3>

                    <p>
                      {t.Nama?.toLowerCase().includes('asuransi')
                        ? 'Untuk pendaftaran dan pemeriksaan di poliklinik rawat jalan.'
                        : t.Nama?.toLowerCase().includes('perusahaan')
                          ? 'Untuk pendaftaran dan pemeriksaan di poliklinik rawat jalan.'
                          : t.Nama?.toLowerCase().includes('saraf') || t.Nama?.toLowerCase().includes('dalam')
                            ? 'Poli spesialis saraf dan penyakit dalam.'
                            : 'Untuk pendaftaran, pertanyaan, dan informasi layanan rumah sakit.'}
                    </p>

                  </div>

                  {/* ACTION */}
                  <div className="ambil-option__action">

                    <span>
                      {isLoading
                        ? 'Memproses...'
                        : 'Ambil Nomor'}
                    </span>

                    {!isLoading && (
                      <ArrowRight size={19} />
                    )}

                  </div>

                </button>
              )
            })}

            {tombolList.length === 0 && !error && (
              <div className="ambil-loading">
                <div className="ambil-loading__spinner" />
                <strong>Memuat jenis pendaftaran...</strong>
                <span>Mohon tunggu sebentar</span>
              </div>
            )}

          </div>

        </section>
      )}
      {/* INFO */}
      <section className="ambil-info">

        <div className="ambil-info__icon">
          <Ticket size={18} />
        </div>

        <div>
          <strong>Informasi pengambilan nomor</strong>
          <p>
            Setiap pasien hanya perlu mengambil satu nomor antrian.
            Simpan struk sampai proses pelayanan selesai.
          </p>
        </div>

      </section>

    </div>
  )
}