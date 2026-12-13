import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Check, ChevronDown, Globe2, ImagePlus, RotateCcw, Shirt, Sparkles } from 'lucide-react'

type Lang = 'en' | 'ar'
type Garment = { id: string; name: string; category: string; color: string; kind: 'top' | 'outer'; }

const garments: Garment[] = [
  { id: 'tee-white', name: 'Essential white tee', category: 'Tops', color: '#f1eee7', kind: 'top' },
  { id: 'tee-black', name: 'Classic black tee', category: 'Tops', color: '#25252b', kind: 'top' },
  { id: 'hoodie-blue', name: 'Everyday blue hoodie', category: 'Outerwear', color: '#667fbd', kind: 'outer' },
  { id: 'shirt-sage', name: 'Relaxed sage shirt', category: 'Tops', color: '#a8b8a2', kind: 'top' },
]

const copy = {
  en: {
    navTry: 'Virtual try-on', navHow: 'How it works', signIn: 'Sign in', eyebrow: 'THE FUTURE OF GETTING DRESSED', title: 'Find your fit.\nBefore it arrives.', subtitle: 'Try styles your way with your camera. Choose a piece, step into the frame, and explore a new look.', start: 'Start trying on', how: 'How it works', editor: 'YOUR FITTING ROOM', editorSub: 'Choose a piece and enter the frame.', wardrobe: 'Wardrobe', all: 'All pieces', upload: 'Upload your own', camera: 'Camera preview', cameraHelp: 'Your camera stays on this device in this prototype.', startCamera: 'Enable camera', stopCamera: 'Stop camera', cameraOff: 'Camera is off', cameraDenied: 'Camera access was blocked. Allow it in your browser settings and try again.', selected: 'Selected piece', live: 'Live overlay preview', ai: 'AI realistic mode', coming: 'Coming in a later phase', note: 'Prototype preview — garment placement is illustrative, not body-tracked or a size/fit guarantee.', privacy: 'Privacy first', privacyText: 'Camera starts only when you choose to enable it. No video is uploaded by this prototype.', choose: 'Choose a garment', reset: 'Reset', footer: 'Your style, your space.'
  },
  ar: {
    navTry: 'تجربة الملابس', navHow: 'كيف تعمل', signIn: 'تسجيل الدخول', eyebrow: 'مستقبل تجربة الملابس', title: 'اختار إطلالتك.\nقبل ما توصلك.', subtitle: 'جرّب الستايلات باستخدام الكاميرا. اختار قطعة، وقف أمام الكاميرا، واكتشف إطلالة جديدة.', start: 'ابدأ التجربة', how: 'كيف تعمل', editor: 'غرفة القياس الخاصة بك', editorSub: 'اختار قطعة وادخل إطار الكاميرا.', wardrobe: 'الملابس', all: 'كل القطع', upload: 'ارفع قطعة من جهازك', camera: 'معاينة الكاميرا', cameraHelp: 'في النسخة التجريبية دي، الكاميرا بتفضل على جهازك.', startCamera: 'تشغيل الكاميرا', stopCamera: 'إيقاف الكاميرا', cameraOff: 'الكاميرا متوقفة', cameraDenied: 'تم رفض الوصول للكاميرا. اسمح باستخدامها من إعدادات المتصفح وحاول مرة تانية.', selected: 'القطعة المختارة', live: 'معاينة الملابس المباشرة', ai: 'الوضع الواقعي بالذكاء الاصطناعي', coming: 'قريبًا في مرحلة لاحقة', note: 'معاينة تجريبية — وضع الملابس توضيحي، ولا يتتبع الجسم أو يضمن المقاس والملاءمة.', privacy: 'خصوصيتك أولًا', privacyText: 'الكاميرا لا تعمل إلا باختيارك. هذه النسخة لا ترفع الفيديو إلى أي خادم.', choose: 'اختار قطعة ملابس', reset: 'إعادة ضبط', footer: 'ستايلك، بطريقتك.'
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [selected, setSelected] = useState<Garment>(garments[0])
  const [uploadedName, setUploadedName] = useState('')
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const t = copy[lang]
  const isArabic = lang === 'ar'

  useEffect(() => {
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      void videoRef.current.play().catch(() => undefined)
    }
  }, [cameraOn])

  useEffect(() => () => stopCamera(), [])

  function stopCamera() {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  async function startCamera() {
    setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera requires HTTPS or localhost in a supported browser.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      streamRef.current = stream
      setCameraOn(true)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch {
      setCameraError(t.cameraDenied)
    }
  }

  function uploadGarment(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setCameraError(isArabic ? 'من فضلك اختار ملف صورة.' : 'Please choose an image file.')
      return
    }
    const url = URL.createObjectURL(file)
    setUploadedName(file.name)
    setSelected({ id: 'uploaded', name: file.name, category: 'Uploaded', color: '#a78bfa', kind: 'top' })
    const img = document.getElementById('uploaded-garment') as HTMLImageElement | null
    if (img) img.src = url
  }

  return (
    <main dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="FITTLY AI home"><span className="brand-mark"><Shirt size={19}/></span> FITTLY<span className="brand-ai">AI</span></a>
        <nav><a href="#studio">{t.navTry}</a><a href="#how">{t.navHow}</a></nav>
        <div className="top-actions"><button className="language" onClick={() => setLang(isArabic ? 'en' : 'ar')}><Globe2 size={16}/>{isArabic ? 'English' : 'العربية'}</button><button className="sign-in">{t.signIn}</button></div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span/> {t.eyebrow}</div>
          <h1>{t.title.split('\n').map((line, i) => <span key={line}>{line}{i === 0 && <br/>}</span>)}</h1>
          <p>{t.subtitle}</p>
          <div className="hero-actions"><a className="primary-btn" href="#studio">{t.start} <span>↗</span></a><a className="text-btn" href="#how">{t.how} <span>↓</span></a></div>
          <div className="hero-proof"><div className="avatar-stack"><i>R</i><i>M</i><i>A</i></div><span>{isArabic ? 'تجربة شخصية، من غير تعقيد' : 'A personal experience, made simple'}</span></div>
        </div>
        <div className="hero-art" aria-label="Fashion fitting room preview">
          <div className="art-glow"/><div className="art-card art-card-back"><span>NEW SEASON</span><b>01 / 04</b></div>
          <div className="model-shape"><div className="model-head"/><div className="model-neck"/><div className="model-body"><div className="model-shirt"/><div className="model-arm left"/><div className="model-arm right"/></div><div className="model-legs"><i/><i/></div></div>
          <div className="floating-tag"><Sparkles size={15}/><span>YOUR LOOK, REIMAGINED</span></div><div className="art-caption"><b>THE FIT EDIT</b><span>Discover your next look</span></div>
        </div>
      </section>

      <section className="studio-section" id="studio">
        <div className="section-heading"><div><div className="eyebrow"><span/> {t.editor}</div><h2>{t.choose}</h2><p>{t.editorSub}</p></div><button className="reset-btn" onClick={() => { setSelected(garments[0]); setUploadedName(''); }}>{<RotateCcw size={15}/>} {t.reset}</button></div>
        <div className="studio-grid">
          <aside className="wardrobe panel"><div className="panel-heading"><div><h3>{t.wardrobe}</h3><span>{t.all}</span></div><ChevronDown size={17}/></div>
            <div className="garment-list">{garments.map(g => <button key={g.id} className={`garment ${selected.id === g.id ? 'active' : ''}`} onClick={() => { setSelected(g); setUploadedName(''); }}><span className="garment-swatch" style={{background: g.color}}><Shirt size={28}/></span><span className="garment-info"><b>{g.name}</b><small>{g.category}</small></span>{selected.id === g.id && <Check size={17} className="check"/>}</button>)}</div>
            <label className="upload-btn"><ImagePlus size={18}/>{t.upload}<input type="file" accept="image/*" onChange={e => uploadGarment(e.target.files?.[0])}/></label>
            {uploadedName && <p className="uploaded-name">{uploadedName}</p>}
          </aside>
          <section className="camera-panel panel"><div className="camera-heading"><div><h3>{t.camera}</h3><span>{t.cameraHelp}</span></div><span className={`status ${cameraOn ? 'on' : ''}`}><i/>{cameraOn ? 'LIVE' : 'OFFLINE'}</span></div>
            <div className="camera-stage">{cameraOn ? <video ref={videoRef} autoPlay muted playsInline className="camera-video"/> : <div className="camera-placeholder"><div className="camera-icon"><Camera size={30}/></div><b>{t.cameraOff}</b><span>{isArabic ? 'شغّل الكاميرا لمعاينة التجربة' : 'Enable your camera to preview the experience'}</span></div>}
              <div className={`tryon-overlay ${cameraOn ? 'visible' : ''}`} style={{'--garment-color': selected.color} as React.CSSProperties}><img id="uploaded-garment" alt=""/><div className="overlay-shirt"><span/></div></div>
              <div className="stage-label"><span/> {t.live}</div>
            </div>
            {cameraError && <p className="error-message">{cameraError}</p>}
            <div className="camera-controls"><button className="primary-btn" onClick={cameraOn ? stopCamera : startCamera}>{cameraOn ? <CameraOff size={17}/> : <Camera size={17}/>} {cameraOn ? t.stopCamera : t.startCamera}</button><div className="privacy-note"><span className="privacy-dot"/><span>{t.privacy}</span></div></div>
          </section>
          <aside className="mode-panel panel"><div className="mode-preview"><div className="mode-icon"><Sparkles size={22}/></div><span className="mode-label">AI MODE</span><h3>{t.ai}</h3><p>{t.coming}</p><div className="mode-skeleton"><div/><div/><div/></div><span className="coming-pill">IN DEVELOPMENT</span></div><div className="selected-piece"><span>{t.selected}</span><div className="selected-swatch" style={{background:selected.color}}><Shirt size={25}/></div><b>{selected.name}</b><small>{selected.category}</small></div></aside>
        </div>
        <p className="prototype-note">ⓘ {t.note}</p>
      </section>

      <section className="how-section" id="how"><div className="eyebrow"><span/> THE EXPERIENCE</div><h2>{isArabic ? 'ثلاث خطوات لإطلالتك الجديدة' : 'A new look in three steps.'}</h2><div className="steps"><article><span>01</span><h3>{isArabic ? 'اختار القطعة' : 'Choose a piece'}</h3><p>{isArabic ? 'اختار من المجموعة أو ارفع صورة من جهازك.' : 'Browse the collection or upload your own garment image.'}</p></article><article><span>02</span><h3>{isArabic ? 'افتح الكاميرا' : 'Step into frame'}</h3><p>{isArabic ? 'اسمح باستخدام الكاميرا واظهر أمامها.' : 'Allow camera access and step in front of your camera.'}</p></article><article><span>03</span><h3>{isArabic ? 'اكتشف إطلالتك' : 'Explore your look'}</h3><p>{isArabic ? 'شاهد المعاينة الحية، وتجربة AI الواقعية قادمة.' : 'See a live preview, with realistic AI try-on coming next.'}</p></article></div></section>
      <footer><a className="brand" href="#top"><span className="brand-mark"><Shirt size={17}/></span> FITTLY<span className="brand-ai">AI</span></a><span>{t.footer} © 2026 FITTLY AI</span></footer>
    </main>
  )
}
