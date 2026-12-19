const UA = { 'User-Agent': 'chehagamos-media/1.0' };
for (const q of process.argv.slice(2)) {
  const u = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=size|extmetadata&format=json`;
  const r = await (await fetch(u, { headers: UA })).json();
  console.log('##', q);
  for (const p of Object.values(r.query?.pages ?? {})) {
    const i = p.imageinfo[0]; const m = i.extmetadata;
    if (i.width < 2000) continue;
    console.log(p.title.slice(5, 80), i.width + 'x' + i.height, '|', m.LicenseShortName?.value, '|', (m.Artist?.value || '').replace(/<[^>]+>/g, '').slice(0, 40));
  }
}
