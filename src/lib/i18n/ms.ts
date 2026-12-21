import type { IncomeGroup, VerdictLevel } from '../calc';
import type { Messages } from './en';

export const ms: Messages = {
  htmlLang: 'ms',
  pageTitle: 'OkayTak? Gaji anda di tahap mana di Malaysia',
  tagline: 'Gaji anda di tahap mana di Malaysia',
  languageGroup: 'Bahasa',
  sources: 'Sumber',
  share: 'Kongsi',
  shareCopied: 'Pautan disalin',
  shareNote: 'Pautan ini mengandungi umur dan gaji anda (bukan baki KWSP). Hanya orang yang anda kongsikan boleh melihatnya.',

  headline: 'Adakah anda okay?',
  headlineAnswer: 'Jom tengok.',
  lede: 'Bandingkan gaji anda dengan rakyat Malaysia dan semak simpanan KWSP anda, menggunakan data rasmi DOSM dan KWSP.',
  privacy: 'Angka anda kekal dalam peranti anda. Bagaimana?',
  privacyTitle: 'Data anda kekal bersama anda',
  privacyFooter: 'Privasi',
  privacyClose: 'Tutup',
  privacyPoints: [
    {
      title: 'Dikira dalam peranti anda.',
      body: 'Perbandingan dikira dalam pelayar anda. Umur, gaji dan baki KWSP anda tidak pernah dihantar ke pelayan: laman ini tidak mempunyai pelayan untuk menerimanya.',
    },
    {
      title: 'Data datang bersama halaman.',
      body: 'Angka DOSM dan KWSP sudah dimuatkan bersama halaman. Tiada carian dibuat semasa anda menaip.',
    },
    {
      title: 'Tiada yang disimpan.',
      body: 'Kami tidak menyimpan apa yang anda taip. Tutup tab dan semuanya hilang. Hanya pilihan bahasa anda diingati.',
    },
    { title: 'Tiada penjejakan.', body: 'Tiada analitik, iklan, kuki atau skrip pihak ketiga.' },
    {
      title: 'Berkongsi ialah pilihan anda.',
      body: 'Pautan Kongsi mengandungi umur dan gaji anda, tidak sekali-kali baki KWSP. Ia terletak selepas “#” dalam pautan, bahagian yang tidak dihantar oleh pelayar kepada laman web. Hanya orang yang anda hantar pautan boleh melihatnya.',
    },
  ],
  privacyCheck: 'Mahu semak sendiri? Matikan internet selepas halaman dimuatkan. Semuanya masih berfungsi.',

  reset: 'Set semula',
  formDone: 'Siap',
  formEdit: 'Ubah',
  formEmpty: 'Masukkan butiran anda',
  summaryAge: (n: number) => `Umur ${n}`,
  summarySalary: (amount: string) => `${amount} sebulan`,
  summaryEpf: (amount: string) => `KWSP ${amount}`,
  salary: 'Gaji Bulanan',
  salaryHelp: 'Kasar, sebelum KWSP dan cukai.',
  age: 'Umur',
  random: 'Cuba profil rawak',

  verdict: {
    top: 'Power lah.',
    well: 'Steady je.',
    middle: 'Okay je.',
    getting: 'Sikit lagi.',
    early: 'Perlahan-lahan.',
  } as Record<VerdictLevel, string>,
  verdictNone: 'Jom semak.',
  verdictRising: 'Gaji biasanya terus naik sehingga awal umur 40-an.',
  verdictSummary: (n: number, age: { n: number; label: string } | null) => {
    const parts = [`${n} daripada 100 pekerja Malaysia`];
    if (age) parts.push(`${age.n} daripada 100 yang berumur ${age.label} tahun`);
    const list = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' dan ' + parts[parts.length - 1] : parts[0];
    return `Gaji anda melebihi ${list}.`;
  },
  verdictEmpty: 'Masukkan gaji anda untuk melihat kedudukan anda.',

  top: (top: string) => `${top}% teratas`,
  you: 'Anda',
  earnLess: 'Bergaji lebih rendah',
  earnMore: 'Bergaji lebih tinggi',
  rowTop: '20% teratas',
  rowBottom: '20% terbawah',

  salaryKicker: 'Gaji anda',
  salaryWho: 'dalam kalangan pekerja Malaysia',
  salaryScope: 'Pekerja sepenuh masa yang merupakan warganegara Malaysia.',
  salaryLine: (r: string, median: string) => `Separuh pekerja Malaysia bergaji bawah ${median}. Gaji anda ${r} kali ganda jumlah itu.`,
  dotsLabel: (n: number) => `${n} daripada 100 pekerja Malaysia bergaji lebih rendah daripada anda`,

  ageKicker: 'Kumpulan umur anda',
  ageWho: (label: string) => `dalam kalangan pekerja berumur ${label} tahun`,
  ageNone: 'Masukkan umur untuk membandingkan dengan rakan sebaya.',
  ageOutOfRange: 'Data gaji DOSM hanya merangkumi umur 15 hingga 64.',
  ageTypical: 'Titik tengah',
  ageMiddleFromMin: (label: string, min: string, high: string) =>
    `Separuh pekerja berumur ${label} tahun bergaji antara lebih kurang gaji minimum (${min}) dan ${high}. Suku lagi bergaji lebih tinggi.`,
  ageMiddle: (label: string, low: string, high: string) =>
    `Separuh pekerja berumur ${label} tahun bergaji antara ${low} dan ${high}. Suku bergaji lebih rendah, suku lagi lebih tinggi.`,
  ageLike: (label: string) => `Gaji anda hampir dengan titik tengah pekerja berumur ${label} tahun: separuh daripada mereka bergaji lebih rendah.`,
  ageAboveAll: 'Gaji anda melebihi titik tengah gaji bagi setiap kumpulan umur.',
  ageStripLabel: (label: string) => `Gaji anda dalam kalangan pekerja berumur ${label} tahun`,

  groupsKicker: 'B40, M40 dan T20',
  groupsBody: 'Golongan ini berdasarkan pendapatan isi rumah: semua ahli serumah, dicampur. Bukan gaji seorang.',
  soleEarner: (group: IncomeGroup) => `Jika gaji anda satu-satunya pendapatan isi rumah: ${group}.`,
  t20Range: (from: string) => `${from}+`,
  b40Range: (below: string) => `bawah ${below}`,

  factsKicker: 'Malaysia dalam angka',
  factSalary: 'Gaji bulanan',
  factSalaryNote: 'Separuh pekerja Malaysia bergaji kurang daripada ini, separuh lagi lebih.',
  factHousehold: 'Pendapatan isi rumah bulanan',
  factHouseholdNote: 'Semua pendapatan dalam satu rumah dicampur. Separuh isi rumah kurang daripada ini.',
  factGap: 'Wanita berbanding lelaki',
  factGapValue: (pct: number) => `${pct}% kurang`,
  factGapNote: (women: string, men: string) => `Separuh pekerja wanita bergaji kurang daripada ${women}; bagi lelaki ${men}.`,
  factMinWage: 'Gaji minimum',
  factMinWageNote: 'Gaji bulanan paling rendah yang boleh dibayar majikan mengikut undang-undang.',
  factMinWageNext: (amount: string, when: string) => `Naik kepada ${amount} mulai ${when} (Belanjawan 2027; firma kecil dikecualikan buat masa ini).`,

  epf: 'KWSP Akaun Persaraan',
  epfHelp: 'Pilihan. Baki Akaun Persaraan dalam aplikasi KWSP, bukan jumlah simpanan keseluruhan.',
  epfKicker: 'Simpanan Asas KWSP',
  epfAboveTitle: 'Melebihi sasaran',
  epfBelowTitle: 'Di bawah sasaran',
  epfAhead: (amount: string) => `Simpanan anda melebihi sasaran Simpanan Asas bagi umur anda sebanyak ${amount}.`,
  epfShort: (amount: string) => `Simpanan anda kurang ${amount} daripada sasaran Simpanan Asas bagi umur anda.`,
  epfYours: 'Baki anda',
  epfTargetFor: (age: number) => `Sasaran umur ${age}`,
  epfNeedBalance: 'Masukkan baki Akaun Persaraan untuk melihat sama ada anda melebihi atau di bawah sasaran.',
  epfNeedAge: 'Masukkan umur anda (18 hingga 60) untuk melihat sasaran Simpanan Asas.',
  epfOutOfRange: 'KWSP menetapkan sasaran Simpanan Asas bagi umur 18 hingga 60 sahaja.',

  sourcesTitle: 'Sumber data',
  sourcesBody: (hiesYear: number, salaryYear: number) =>
    `Survei Gaji & Upah ${salaryYear} (pekerja sepenuh masa warganegara Malaysia) dan Survei Pendapatan Isi Rumah ${hiesYear}, Jabatan Perangkaan Malaysia. Kedudukan ialah anggaran berdasarkan angka yang diterbitkan setiap survei: panduan, bukan kedudukan rasmi.`,
  provisional: 'Masih disemak dengan laporan DOSM:',
  provisionalSalary: 'median dan min gaji',
  provisionalGroups: 'had B40/M40/T20',
  epfSource: (year: number) => `Simpanan Asas ${year}: Kumpulan Wang Simpanan Pekerja (KWSP).`,
  minWageSource: 'Gaji minimum: Perintah Gaji Minimum 2024; kenaikan Jun 2027 diumumkan dalam Belanjawan 2027.',
  adviceTitle: 'Bukan nasihat kewangan',
  adviceBody: 'Sekadar perspektif. Membandingkan diri boleh buat resah; data ialah penawarnya.',
};
