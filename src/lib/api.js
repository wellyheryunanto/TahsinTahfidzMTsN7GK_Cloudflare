/**
 * Daftar fungsi yang sudah dipindahkan ke Worker.
 * Fungsi di luar daftar ini otomatis diteruskan ke Apps Script (GAS_URL)
 * selama masa transisi.
 */

import { str_ } from './util.js';
import { authSiswa_, authPendidik_, authAdmin_ } from './auth.js';
import { statistikLogin, paketSiswa_, paketGuru_, paketAdmin_ } from './paket.js';

export const PORTED = {
  apiStatistikLogin: async ({ db }) => statistikLogin(db),

  apiLoginSiswa: async ({ db, args }) => {
    const s = await authSiswa_(db, args[0], args[1]);
    return paketSiswa_(db, s);
  },

  apiLoginPendidik: async ({ db, args }) => {
    const g = await authPendidik_(db, args[0], args[1]);
    if (str_(g.Peran).toLowerCase() === 'admin') {
      return { peran: 'admin', guru: g, paket: await paketAdmin_(db) };
    }
    return { peran: 'guru', guru: g, paket: await paketGuru_(db, g.ID_Guru, false) };
  },

  apiPaketGuru: async ({ db, args }) => {
    const g = await authPendidik_(db, args[0], args[1]);
    return paketGuru_(db, g.ID_Guru, args[2]);
  },

  apiPaketAdmin: async ({ db, args }) => {
    await authAdmin_(db, args[0], args[1]);
    return paketAdmin_(db);
  }
};

export const PORTED_NAMES = Object.keys(PORTED);
