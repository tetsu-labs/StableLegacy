import sys, zipfile, pathlib, re
with zipfile.ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None
    names=set()
    for info in z.infolist():
        p=pathlib.PurePosixPath(info.filename)
        assert not p.is_absolute() and '..' not in p.parts and '\\' not in info.filename
        assert p.parts[0]=='StableLegacy'
        assert (info.external_attr >> 16 & 0o170000)!=0o120000, 'symlink'
        if info.is_dir(): continue
        assert len(p.parts)>=2
        assert not any(x.startswith('.') for x in p.parts)
        assert p.parts[1] in {'index.html','START_STABLE_LEGACY.bat','WINDOWS_README.txt','BETA_TERMS.txt','assets','css','js'}
        assert p.suffix.lower() in {'.html','.bat','.txt','.svg','.png','.jpg','.jpeg','.webp','.css','.js','.gif','.ico','.woff','.woff2','.mp3','.wav','.ogg'}
        assert info.filename not in names
        names.add(info.filename)
    for name in ('index.html','START_STABLE_LEGACY.bat','WINDOWS_README.txt','BETA_TERMS.txt'):
        assert 'StableLegacy/'+name in names
    html=z.read('StableLegacy/index.html').decode('utf-8')
    for ref in re.findall(r'(?:src|href)="(\./[^"]+)"',html):
        assert 'StableLegacy/'+ref[2:] in names, ref
    print('PACKAGE PASS:',len(names),'files')
