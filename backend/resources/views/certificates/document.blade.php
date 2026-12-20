<!doctype html>
<html lang="{{ $arabic ? 'ar' : 'en' }}" dir="{{ $arabic ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $arabic ? 'شهادة إنجاز' : 'Certificate of achievement' }} | WATTAR</title>
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 32px; background: #f3f4eb; color: #18211c; font: 16px/1.5 Arial, Tahoma, sans-serif; }
        .certificate {
            position: relative; isolation: isolate; margin: auto; max-width: 1060px; overflow: hidden;
            padding: 48px 8% 36px; padding-inline: min(8%, 84px); background: #fffef9;
            border: 8px solid #17241b; outline: 1px solid #dffb65; outline-offset: -21px;
            box-shadow: 0 18px 54px #1830261a; text-align: center;
        }
        .waves { position: absolute; z-index: -1; width: 33%; top: 0; left: 0; }
        .waves.end { width: 23%; inset: auto 0 0 auto; transform: rotate(180deg); }
        .brand { display: inline-flex; align-items: center; gap: 9px; font-size: 19px; font-weight: 800; letter-spacing: 3px; }
        .mark { display: flex; gap: 3px; align-items: center; }
        .mark i { background: #42640a; border-radius: 6px; width: 4px; height: 11px; }
        .mark i:nth-child(even) { height: 18px; }
        .mark i:nth-child(3) { height: 26px; }
        h1, h2, p, dl, dd { margin: 0; }
        h1, h2 { font-family: Arial, Tahoma, sans-serif; line-height: 1.2; text-wrap: balance; }
        h1 { font-size: clamp(32px, 4.6vw, 55px); font-weight: 800; margin-top: 20px; }
        :lang(ar) h1 { font-size: clamp(38px, 5vw, 58px); font-weight: bold; }
        .ornament { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 14px auto 20px; color: #7552a0; }
        .ornament::before, .ornament::after { content: ''; width: 78px; border-top: 1px solid #c8afe9; }
        .ornament span { width: 7px; height: 7px; background: currentColor; transform: rotate(45deg); }
        p, dt { color: #506056; }
        h2, .course, dd { overflow-wrap: anywhere; }
        h2 { color: #42640a; font-size: clamp(32px, 4.3vw, 50px); padding: 8px 0 14px; }
        .course { margin: 6px auto 0; font-size: clamp(21px, 2.4vw, 28px); font-weight: bold; line-height: 1.35; }
        .details { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 32px 0 18px; border-block: 1px solid #dbe1d1; padding-block: 18px; }
        .details div { padding-inline: 12px; }
        .details div + div { border-inline-start: 1px solid #dbe1d1; }
        dt, .code span { font-size: 13px; color: #506056; }
        dt:lang(en), .code span:lang(en) { font-size: 11px; text-transform: uppercase; letter-spacing: 1.4px; }
        dd { margin-top: 4px; font-weight: 600; }
        footer { display: grid; grid-template-columns: minmax(0,1fr) 82px minmax(0,1fr); align-items: center; gap: 14px; }
        .code { text-align: start; }
        html[dir="rtl"] .code bdi { text-align: right; }
        .code bdi { display: block; font: bold 14px/1.6 Consolas, monospace; overflow-wrap: anywhere; }
        a { justify-self: end; font-size: 14px; color: #42640a; font-weight: bold; text-underline-offset: 4px; }
        .seal { width: 100%; }
        .certificate::before { content:''; display:block; position:absolute; top:0; left:35%; width:30%; height:7px; background:#dffb65; border-radius:0 0 8px 8px; }
        .brand { color:#17241b; background:#dffb65; border-radius:24px; padding:10px 20px; }
        .details { background:#f3f4eb; border-radius:12px; border:1px solid #dbe1d1; }
        .code bdi { font-size:12px; }
        .ornament span { border-radius:50%; width:8px; height:8px; transform:none; }
        footer a { text-decoration:none; border:1px solid #dbe1d1; padding:10px 14px; border-radius:8px; color:#17241b; background:#e8efd6; }
        @media print { footer a { padding:6px 10px; } }
        @media screen and (max-width: 680px) {
            body { padding: 10px; }
            .certificate { padding: 36px 20px 28px; border-width: 6px; outline-offset: -14px; }
            .details { grid-template-columns: 1fr 1fr; gap: 12px 0; margin-top: 24px; }
            .details div:first-child { grid-column: 1/-1; }
            .details div:nth-child(2) { border: none; }
            .details div { padding-inline: 4px; font-size: 14px; }
            footer { display: flex; flex-direction: column; gap: 10px; }
            .seal { order: -1; width: 66px; }
            .code { text-align: center; max-width: 100%; }
        }
        @page { size: A4 landscape; margin: 9mm; }
        @media print {
            body { padding: 0; background: white; }
            .certificate { max-width: none; min-height: 190mm; padding: 16mm 20mm 9mm; box-shadow: none; print-color-adjust: exact; break-inside: avoid; }
            h1, :lang(ar) h1 { margin-top: 12px; font-size: 46px; }
            h2 { font-size: 40px; }
            .course { font-size: 24px; }
            .details { margin-top: 24px; }
        }
    </style>
</head>
<body>
    <main class="certificate">
        @foreach (['start', 'end'] as $corner)
            <svg class="waves {{ $corner }}" aria-hidden="true" viewBox="0 0 360 230" fill="none">
                <path d="M0 0H350C170 18 88 195 0 210Z" fill="#e9e3f5"/>
                @for ($i = 0; $i < 17; $i++)
                    <path d="M-8 {{ 46 + $i * 11 }} C100 {{ 30 + $i * 10 }} 124 {{ 80 - $i * 4 }} {{ 192 + $i * 11 }} -8" stroke="{{ $i % 4 ? '#c8afe9' : '#dffb65' }}" stroke-width=".85"/>
                @endfor
            </svg>
        @endforeach
        <div class="brand" dir="ltr"><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>WATTAR</div>
        <h1>{{ $arabic ? 'شهادة إنجاز' : 'Certificate of achievement' }}</h1>
        <div class="ornament" aria-hidden="true"><span></span></div>
        <p>{{ $arabic ? 'تُمنح هذه الشهادة إلى' : 'This certificate is awarded to' }}</p>
        <h2 dir="auto">{{ $certificate->enrollment->user->name }}</h2>
        <p>{{ $arabic ? 'لإتمام دورة' : 'For successfully completing' }}</p>
        <div class="course" dir="auto">{{ $certificate->enrollment->course->title }}</div>
        <dl class="details">
            <div><dt>{{ $arabic ? 'المدرّس' : 'Instructor' }}</dt><dd dir="auto">{{ $certificate->enrollment->course->instructor->name }}</dd></div>
            <div><dt>{{ $arabic ? 'تاريخ الإتمام' : 'Completion date' }}</dt><dd dir="ltr">{{ ($certificate->enrollment->completed_at ?? $certificate->issued_at)->format('Y-m-d') }}</dd></div>
            <div><dt>{{ $arabic ? 'تاريخ الإصدار' : 'Issue date' }}</dt><dd dir="ltr">{{ $certificate->issued_at->format('Y-m-d') }}</dd></div>
        </dl>
        <footer>
            <div class="code"><span>{{ $arabic ? 'رقم الشهادة' : 'Certificate number' }}</span><bdi dir="ltr">{{ $certificate->certificate_number }}</bdi></div>
            <svg class="seal" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="46" fill="#dffb65" stroke="#dffb65" stroke-width="5" stroke-dasharray="2 2"/>
                <circle cx="50" cy="50" r="41" fill="#17241b" stroke="#c8afe9" stroke-width="2"/>
                <circle cx="50" cy="50" r="35" fill="none" stroke="#dffb65"/>
                <path d="M43 62V36L68 30V55M43 42L68 36" fill="none" stroke="#dffb65" stroke-width="4"/>
                <g fill="#dffb65"><ellipse cx="36" cy="62" rx="9" ry="6" transform="rotate(-20 36 62)"/><ellipse cx="61" cy="55" rx="9" ry="6" transform="rotate(-20 61 55)"/></g>
            </svg>
            <a href="{{ route('certificates.verify', $certificate->certificate_number) }}">{{ $arabic ? 'التحقق من الشهادة' : 'Verify certificate' }}</a>
        </footer>
    </main>
</body>
</html>
