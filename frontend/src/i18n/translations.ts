import type { Language } from './languageContext';

export interface AppTranslations {
  skipToContent: string;
  nav: {
    ariaMain: string;
    ariaMobile: string;
    home: string;
    downloader: string;
    converter: string;
    about: string;
    privacy: string;
    menu: string;
    close: string;
    openMenuAria: string;
    closeMenuAria: string;
    mobileDialogAria: string;
    languageGroupAria: string;
  };
  home: {
    docTitle: string;
    heading: string;
    subtitle: string;
    toolsGridAria: string;
    openToolPrefix: string;
  };
  categories: {
    downloader: {
      title: string;
      docTitle: string;
      description: string;
      backLabel: string;
    };
    converter: {
      title: string;
      docTitle: string;
      description: string;
      backLabel: string;
    };
    viewAllTools: string;
  };
  toolPage: {
    comingSoonTitle: (shortName: string) => string;
    comingSoonDescription: string;
    howToUseHeading: (shortName: string) => string;
    allToolsButton: string;
  };
  privacyBadge: {
    browser: string;
    server: string;
    public: string;
  };
  about: {
    docTitle: string;
    heading: string;
    subtitle: string;
    problemTitle: string;
    problemP1: string;
    problemP2: string;
    principlesTitle: string;
    principle1Lead: string;
    principle1Text: string;
    principle2Lead: string;
    principle2Text: string;
    principle3Lead: string;
    principle3Text: string;
    creatorTitle: string;
    creatorBeforeName: string;
    creatorAfterName: string;
    githubButton: string;
    privacyButton: string;
    logoMeaningTitle: string;
    logoMeaningLead: string;
    logoPoint1Lead: string;
    logoPoint1Text: string;
    logoPoint2Lead: string;
    logoPoint2Text: string;
    logoPoint3Lead: string;
    logoPoint3Text: string;
  };
  privacy: {
    docTitle: string;
    heading: string;
    subtitle: string;
    browserSectionTitle: string;
    browserSectionDesc: string;
    serverSectionTitle: string;
    serverSectionDesc: string;
    backHome: string;
  };
  notFound: {
    docTitle: string;
    title: string;
    description: string;
    backHome: string;
  };
  footer: {
    tagline: string;
    downloaderHeading: string;
    mediaHeading: string;
    utilitiesHeading: string;
    infoHeading: string;
    allTools: string;
    github: string;
    copyright: string;
    openSourceNote: string;
  };
}

export const TRANSLATIONS: Record<Language, AppTranslations> = {
  en: {
    skipToContent: 'Skip to main content',
    nav: {
      ariaMain: 'Main navigation',
      ariaMobile: 'Mobile navigation',
      home: 'Home',
      downloader: 'Downloader',
      converter: 'Converter',
      about: 'About',
      privacy: 'Privacy',
      menu: 'Menu',
      close: 'Close',
      openMenuAria: 'Open navigation menu',
      closeMenuAria: 'Close navigation menu',
      mobileDialogAria: 'KaryakuTools navigation menu',
      languageGroupAria: 'Choose language',
    },
    home: {
      docTitle: 'KaryakuTools: 9 Free Daily Tools, No Login Required',
      heading: '9 Free Daily Tools, Ready to Use',
      subtitle:
        'Pick any tool right away with zero sign-up. Photos, local videos, QR codes, and passwords are processed directly on your device.',
      toolsGridAria: 'List of 9 KaryakuTools utilities',
      openToolPrefix: 'Open',
    },
    categories: {
      downloader: {
        title: 'Video & Audio Downloaders',
        docTitle: 'Video Downloader | KaryakuTools',
        description:
          'Save HD/SD videos without watermarks or extract clean MP3 audio from your favorite platforms.',
        backLabel: 'Back to Downloader',
      },
      converter: {
        title: 'Converters & Daily Utilities',
        docTitle: 'Converters & Utilities | KaryakuTools',
        description:
          'Edit photos, convert videos to MP3, generate QR codes, create strong passwords, and shorten custom links right from your browser.',
        backLabel: 'Back to Converter',
      },
      viewAllTools: 'View All 9 Tools',
    },
    toolPage: {
      comingSoonTitle: (shortName) => `${shortName} workspace is being prepared`,
      comingSoonDescription:
        'This page is connected to its permanent route and its interactive controls will be enabled in the next feature step.',
      howToUseHeading: (shortName) => `How to Use ${shortName}`,
      allToolsButton: 'All Tools',
    },
    privacyBadge: {
      browser: '100% Processed in Browser',
      server: 'Direct Download',
      public: 'Free Without Account',
    },
    about: {
      docTitle: 'About KaryakuTools',
      heading: 'About KaryakuTools',
      subtitle:
        'One clean place for 9 essential daily tools with no subscriptions, no login walls, and no intrusive ads.',
      problemTitle: 'The Problem We Solve',
      problemP1:
        'Many free utility websites limit custom short links, force account sign-ups, or hide fake download buttons inside pop-up ads. Uploading personal photos or private videos to unknown servers also creates real privacy risks.',
      problemP2:
        'KaryakuTools fixes this: 5 media and security tools (Remove Background, Video to MP3, Image Upscaler, QR Code, and Password Generator) run directly on your own device, while link shortening and video downloading work cleanly without archiving your files.',
      principlesTitle: 'Core Principles',
      principle1Lead: 'Free and instant:',
      principle1Text:
        'all 9 tools are ready to use immediately with no registration or account limits.',
      principle2Lead: 'Privacy by design:',
      principle2Text:
        'your photos, local videos, QR text, and passwords never leave your device.',
      principle3Lead: 'Open for everyone:',
      principle3Text:
        'anyone, anywhere can freely use all 9 tools to help with study, work, and everyday digital needs.',
      creatorTitle: 'About the Creator',
      creatorBeforeName: 'KaryakuTools is built by',
      creatorAfterName:
        'as a free public web utility to help students, creators, and everyday users finish digital tasks faster and more safely.',
      githubButton: 'Creator on GitHub',
      privacyButton: 'Read Privacy Policy',
      logoMeaningTitle: 'Meaning Behind the Logo',
      logoMeaningLead:
        'Our logo reflects the spirit of KaryakuTools: fast, approachable, and built to protect your privacy.',
      logoPoint1Lead: 'Letter K with an upward-right arrow:',
      logoPoint1Text:
        'stands for KaryakuTools and instant action: shorten links, download videos, or convert files without friction.',
      logoPoint2Lead: 'Mint green accent dot:',
      logoPoint2Text:
        'symbolizes safety, clarity, and privacy-first processing right on your own device.',
      logoPoint3Lead: 'Bold cobalt blue tactile tile:',
      logoPoint3Text:
        'represents reliability and a playful, easy-to-press utility workspace anyone can use right away.',
    },
    privacy: {
      docTitle: 'Privacy & Security | KaryakuTools',
      heading: 'Privacy & How It Works',
      subtitle:
        'A plain-language overview of how your files and links are handled on KaryakuTools.',
      browserSectionTitle: '5 Tools Processed Directly on Your Device',
      browserSectionDesc:
        'Your photos, videos, QR text, and passwords are processed locally in your browser. Private files are never uploaded or stored anywhere:',
      serverSectionTitle: '4 Link & Video Utilities',
      serverSectionDesc:
        'When downloading videos, files are delivered directly to your device without keeping any archive. For short links, we only store the destination address and short alias without tracking visitors or click counts.',
      backHome: 'Back to Home',
    },
    notFound: {
      docTitle: 'Page Not Found | KaryakuTools',
      title: 'Page not found',
      description:
        'The page you tried to open does not exist on KaryakuTools. Return to the home page to pick a tool.',
      backHome: 'Back to Home',
    },
    footer: {
      tagline:
        'Fast, privacy-first daily web utilities built free for everyone. No sign-up, no tracking.',
      downloaderHeading: 'Downloader',
      mediaHeading: 'Media & Photo',
      utilitiesHeading: 'Utilities',
      infoHeading: 'Project',
      allTools: 'All 9 Tools',
      github: 'Creator GitHub',
      copyright: '© 2026 KaryakuTools by Muhammad Ainul Fuady.',
      openSourceNote: 'Free Forever · Open for Everyone · No Login',
    },
  },
  id: {
    skipToContent: 'Langsung ke konten utama',
    nav: {
      ariaMain: 'Navigasi utama',
      ariaMobile: 'Navigasi ponsel',
      home: 'Beranda',
      downloader: 'Downloader',
      converter: 'Converter',
      about: 'Tentang',
      privacy: 'Privasi',
      menu: 'Menu',
      close: 'Tutup',
      openMenuAria: 'Buka menu navigasi',
      closeMenuAria: 'Tutup menu navigasi',
      mobileDialogAria: 'Menu navigasi KaryakuTools',
      languageGroupAria: 'Pilih bahasa',
    },
    home: {
      docTitle: 'KaryakuTools: 9 Alat Harian Gratis Tanpa Login',
      heading: '9 Alat Harian Gratis, Langsung Pakai',
      subtitle:
        'Pilih langsung alat yang Anda perlukan tanpa daftar akun. Foto, video lokal, QR Code, dan kata sandi diproses langsung di perangkat Anda.',
      toolsGridAria: 'Daftar 9 alat KaryakuTools',
      openToolPrefix: 'Buka',
    },
    categories: {
      downloader: {
        title: 'Downloader Video & Audio',
        docTitle: 'Downloader Video | KaryakuTools',
        description:
          'Simpan video HD/SD tanpa tanda air atau ambil audio MP3 jernih dari platform favorit Anda.',
        backLabel: 'Ke Downloader',
      },
      converter: {
        title: 'Converter & Utilitas Harian',
        docTitle: 'Converter & Utilitas | KaryakuTools',
        description:
          'Edit foto, ubah video ke MP3, buat QR Code, kata sandi kuat, dan perpendek tautan custom langsung dari browser Anda.',
        backLabel: 'Ke Converter',
      },
      viewAllTools: 'Lihat Semua 9 Alat',
    },
    toolPage: {
      comingSoonTitle: (shortName) => `Area kerja ${shortName} sedang disiapkan`,
      comingSoonDescription:
        'Halaman ini sudah terhubung dengan rute permanennya dan akan segera diaktifkan penuh pada tahap fitur berikutnya.',
      howToUseHeading: (shortName) => `Cara Menggunakan ${shortName}`,
      allToolsButton: 'Semua Alat',
    },
    privacyBadge: {
      browser: '100% Diproses di Browser',
      server: 'Unduh Langsung',
      public: 'Gratis Tanpa Akun',
    },
    about: {
      docTitle: 'Tentang KaryakuTools',
      heading: 'Tentang KaryakuTools',
      subtitle:
        'Satu tempat bersih untuk 9 alat harian penting tanpa biaya berlangganan, tanpa login, dan tanpa iklan yang mengganggu.',
      problemTitle: 'Masalah yang Ingin Diselesaikan',
      problemP1:
        'Banyak layanan gratis di internet membatasi jumlah tautan pendek custom, memaksa pengguna membuat akun, atau menaruh tombol unduh palsu di sela iklan. Di sisi lain, mengunggah foto KTP, pas foto, atau video pribadi ke situs asing membawa risiko kebocoran privasi.',
      problemP2:
        'KaryakuTools dibuat untuk menjawab kebutuhan tersebut: 5 alat pengolahan media (Hapus Background, Video ke MP3, Perbesar Gambar, QR Code, dan Kata Sandi) berjalan langsung di perangkat Anda sendiri, sedangkan alat tautan pendek dan pengunduh video bekerja langsung tanpa menyimpan file pribadi Anda.',
      principlesTitle: 'Prinsip Utama',
      principle1Lead: 'Gratis dan langsung pakai:',
      principle1Text:
        'seluruh 9 alat dapat dibuka tanpa registrasi atau batasan akun.',
      principle2Lead: 'Privasi sejak awal:',
      principle2Text:
        'foto, video lokal, teks QR, dan kata sandi tidak pernah dikirim keluar dari perangkat Anda.',
      principle3Lead: 'Terbuka untuk semua orang:',
      principle3Text:
        'siapa pun di mana saja dapat memakai seluruh alat ini secara bebas untuk membantu belajar, pekerjaan, maupun kebutuhan harian.',
      creatorTitle: 'Tentang Pembuat',
      creatorBeforeName: 'KaryakuTools dikembangkan oleh',
      creatorAfterName:
        'sebagai layanan utilitas web gratis untuk membantu pelajar, kreator, dan pengguna sehari-hari menyelesaikan tugas digital dengan lebih cepat dan aman.',
      githubButton: 'Profil GitHub Pembuat',
      privacyButton: 'Baca Kebijakan Privasi',
      logoMeaningTitle: 'Makna di Balik Logo',
      logoMeaningLead:
        'Logo KaryakuTools dirancang sederhana agar langsung menggambarkan karakter utama platform ini: cepat, ramah, dan menjaga privasi.',
      logoPoint1Lead: 'Huruf K berujung panah ke kanan atas:',
      logoPoint1Text:
        'melambangkan KaryakuTools sekaligus aksi cepat untuk memperpendek tautan, mengunduh video, dan mengolah file tanpa ribet.',
      logoPoint2Lead: 'Titik aksen hijau mint:',
      logoPoint2Text:
        'melambangkan rasa aman, jernih, dan pemrosesan langsung di perangkat Anda sendiri.',
      logoPoint3Lead: 'Kotak biru kobalt yang tegas:',
      logoPoint3Text:
        'menggambarkan ruang kerja utilitas yang andal, mudah dipakai, dan siap membantu siapa saja kapan pun dibutuhkan.',
    },
    privacy: {
      docTitle: 'Privasi & Keamanan | KaryakuTools',
      heading: 'Privasi & Cara Kerja',
      subtitle:
        'Penjelasan sederhana tentang bagaimana file dan tautan Anda dijaga saat menggunakan KaryakuTools.',
      browserSectionTitle: '5 Alat yang Diproses Langsung di Perangkat Anda',
      browserSectionDesc:
        'Foto, video, teks QR, dan kata sandi Anda diproses langsung di perangkat Anda sendiri. File pribadi tidak pernah dikirim atau disimpan di mana pun:',
      serverSectionTitle: '4 Alat Utilitas Tautan & Video',
      serverSectionDesc:
        'Saat mengunduh video, file diteruskan langsung ke perangkat Anda tanpa disimpan sebagai arsip. Untuk tautan pendek, kami hanya menyimpan alamat tujuan dan nama pendeknya tanpa mencatat identitas atau jumlah klik pengunjung.',
      backHome: 'Kembali ke Beranda',
    },
    notFound: {
      docTitle: 'Halaman Tidak Ditemukan | KaryakuTools',
      title: 'Halaman tidak ditemukan',
      description:
        'Tautan yang Anda buka tidak tersedia di KaryakuTools. Kembali ke halaman utama untuk memilih alat.',
      backHome: 'Kembali ke Beranda',
    },
    footer: {
      tagline:
        'Kumpulan alat web harian gratis yang cepat dan ramah privasi untuk membantu aktivitas digital siapa saja. Tanpa login, tanpa pelacakan.',
      downloaderHeading: 'Downloader',
      mediaHeading: 'Media & Foto',
      utilitiesHeading: 'Utilitas',
      infoHeading: 'Informasi',
      allTools: 'Semua 9 Alat',
      github: 'GitHub Pembuat',
      copyright: '© 2026 KaryakuTools oleh Muhammad Ainul Fuady.',
      openSourceNote: 'Gratis Selamanya · Terbuka untuk Semua · Tanpa Login',
    },
  },
};
