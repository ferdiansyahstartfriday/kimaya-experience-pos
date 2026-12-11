// Kode telepon negara (ISO + kode panggil). Nama negara dari Intl (bahasa Indonesia), jadi tidak perlu daftar nama.
// Negara berkode sama (1, 7) memakai yang pertama muncul di daftar saat nomor dibaca balik.
const DAFTAR = 'ID62,SG65,MY60,US1,CA1,AU61,GB44,JP81,KR82,CN86,HK852,MO853,TW886,TH66,VN84,PH63,IN91,SA966,AE971,NL31,DE49,FR33,RU7,KZ7,'
    + 'AF93,AL355,DZ213,AD376,AO244,AG1268,AR54,AM374,AT43,AZ994,BS1242,BH973,BD880,BB1246,BY375,BE32,BZ501,BJ229,BT975,BO591,BA387,BW267,BR55,BN673,BG359,BF226,BI257,'
    + 'CV238,KH855,CM237,CF236,TD235,CL56,CO57,KM269,CG242,CD243,CR506,CI225,HR385,CU53,CY357,CZ420,DK45,DJ253,DM1767,DO1,EC593,EG20,SV503,GQ240,ER291,EE372,SZ268,ET251,'
    + 'FJ679,FI358,GA241,GM220,GE995,GH233,GR30,GD1473,GT502,GN224,GW245,GY592,HT509,HN504,HU36,IS354,IR98,IQ964,IE353,IL972,IT39,JM1876,JO962,KE254,KI686,KP850,XK383,KW965,'
    + 'KG996,LA856,LV371,LB961,LS266,LR231,LY218,LI423,LT370,LU352,MG261,MW265,MV960,ML223,MT356,MH692,MR222,MU230,MX52,FM691,MD373,MC377,MN976,ME382,MA212,MZ258,MM95,'
    + 'NA264,NR674,NP977,NZ64,NI505,NE227,NG234,MK389,NO47,OM968,PK92,PW680,PS970,PA507,PG675,PY595,PE51,PL48,PT351,PR1,QA974,RO40,RW250,KN1869,LC1758,VC1784,WS685,SM378,'
    + 'ST239,SN221,RS381,SC248,SL232,SK421,SI386,SB677,SO252,ZA27,SS211,ES34,LK94,SD249,SR597,SE46,CH41,SY963,TJ992,TZ255,TL670,TG228,TO676,TT1868,TN216,TR90,TM993,TV688,'
    + 'UG256,UA380,UY598,UZ998,VU678,VA379,VE58,YE967,ZM260,ZW263';

export type Negara = { iso: string; nama: string; dial: string };

const nama = new Intl.DisplayNames(['id'], { type: 'region' });
export const NEGARA: Negara[] = DAFTAR.split(',').map((t) => {
    const [, iso, dial] = t.match(/^([A-Z]{2})(\d+)$/)!;
    return { iso, dial, nama: nama.of(iso) ?? iso };
});

// Nomor sebagaimana dikirim ke server -> negara + nomor lokal. "+6591234567" -> SG, "91234567"; tanpa "+" = nomor Indonesia (0812 / 812).
export function pisahHp(v: string): { iso: string; lokal: string } {
    if (!v.trim().startsWith('+')) return { iso: 'ID', lokal: v };
    const d = v.replace(/\D/g, '');
    const n = [...NEGARA].sort((a, b) => b.dial.length - a.dial.length).find((x) => d.startsWith(x.dial));
    return n ? { iso: n.iso, lokal: d.slice(n.dial.length) } : { iso: 'ID', lokal: v };
}

// Indonesia dikirim apa adanya (server yang menormalkan 0812 / 812); negara lain dikirim "+kode nomor" tanpa 0 di depan, supaya server tidak menebak Indonesia.
export function rakitHp(iso: string, lokal: string): string {
    if (iso === 'ID') return lokal;
    const n = NEGARA.find((x) => x.iso === iso)!;
    return '+' + n.dial + lokal.replace(/\D/g, '').replace(/^0+/, '');
}
