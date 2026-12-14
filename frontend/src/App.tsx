import { useCallback, useEffect, useRef, useState } from 'react'
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'
import { Camera, CameraOff, Check, Globe2, ImagePlus, LoaderCircle, Shirt, Sparkles, Upload, WandSparkles } from 'lucide-react'

type Lang = 'ar' | 'en'
type Garment = { id: string; name: string; color: string; image?: string }
const samples: Garment[] = [
  { id: 'white', name: 'Essential white tee', color: '#eeeae2' },
  { id: 'black', name: 'Classic black tee', color: '#27272d' },
  { id: 'blue', name: 'Everyday blue hoodie', color: '#6681bd' },
  { id: 'sage', name: 'Relaxed sage shirt', color: '#a6b7a0' },
]
const labels = {
  en: { nav: 'Virtual try-on', how: 'How it works', heroTag: 'YOUR PERSONAL FITTING ROOM', hero: 'Try it on.\nMake it yours.', intro: 'Explore a new look from your camera or create a realistic AI try-on image.', start: 'Open fitting room', studio: 'THE FITTING ROOM', choose: 'Choose your garment', wardrobe: 'Wardrobe', upload: 'Upload a garment', camera: 'Live camera try-on', enable: 'Enable camera', stop: 'Stop camera', waiting: 'Stand in front of the camera', tracking: 'Body tracking active', loading: 'Loading body tracking…', liveHelp: 'Your camera is processed locally in this browser.', ai: 'AI photo try-on', aiHelp: 'Upload a full-body photo and a garment image to generate a realistic result.', person: 'Your photo', garment: 'Garment image', generate: 'Generate AI try-on', generating: 'Generating…', result: 'Your result', privacy: 'Your camera is never uploaded in Live mode.', howTitle: 'A better way to find your look', step1: 'Choose a garment', step1d: 'Select a sample or upload a clothing photo.', step2: 'Step into frame', step2d: 'Allow camera access and let body tracking position the preview.', step3: 'Create your look', step3d: 'Use AI photo try-on when an AI provider is configured.', footer: 'Made for every style.', errorCamera: 'Could not access the camera. Check browser permissions and use HTTPS or localhost.', errorPose: 'Body tracking could not start. Check your connection and reload.', missing: 'Please upload both a person photo and a garment image.', apiMissing: 'AI try-on is not configured on the server yet. Add an AI provider URL and key to backend environment variables.', chooseSample: 'Sample collection', language: 'العربية' },
  ar: { nav: 'تجربة الملابس', how: 'طريقة الاستخدام', heroTag: 'غرفة القياس الشخصية', hero: 'جرّب إطلالتك.\nوخليها ستايلك.', intro: 'اختار قطعة وشوف معاينة مباشرة بالكاميرا، أو أنشئ صورة تجربة واقعية بالذكاء الاصطناعي.', start: 'ابدأ التجربة', studio: 'غرفة القياس', choose: 'اختار قطعة الملابس', wardrobe: 'مجموعة الملابس', upload: 'ارفع صورة قطعة', camera: 'التجربة بالكاميرا', enable: 'تشغيل الكاميرا', stop: 'إيقاف الكاميرا', waiting: 'قف أمام الكاميرا', tracking: 'تتبع الجسم يعمل الآن', loading: 'جاري تحميل تتبع الجسم…', liveHelp: 'معالجة الكاميرا تتم محليًا على جهازك.', ai: 'التجربة الواقعية بالذكاء الاصطناعي', aiHelp: 'ارفع صورة كاملة للشخص وصورة قطعة الملابس لإنشاء نتيجة واقعية.', person: 'صورتك الشخصية', garment: 'صورة الملابس', generate: 'إنشاء صورة التجربة', generating: 'جاري الإنشاء…', result: 'النتيجة', privacy: 'فيديو الكاميرا لا يتم رفعه في وضع Live.', howTitle: 'اختار إطلالتك بثلاث خطوات', step1: 'اختار قطعة', step1d: 'اختار من المجموعة أو ارفع صورة ملابس.', step2: 'قف أمام الكاميرا', step2d: 'اسمح بتشغيل الكاميرا وسيحدد تتبع الجسم مكان المعاينة.', step3: 'أنشئ إطلالتك', step3d: 'استخدم تجربة AI الواقعية بعد إعداد مزود الذكاء الاصطناعي.', footer: 'ستايل يناسب الجميع.', errorCamera: 'تعذر تشغيل الكاميرا. راجع صلاحيات المتصفح واستخدم HTTPS أو localhost.', errorPose: 'تعذر تشغيل تتبع الجسم. تحقق من الاتصال وأعد تحميل الصفحة.', missing: 'ارفع صورة الشخص وصورة الملابس أولًا.', apiMissing: 'ميزة AI غير مربوطة بعد. أضف رابط مزود الذكاء الاصطناعي ومفتاحه في إعدادات الخادم.', chooseSample: 'مجموعة تجريبية', language: 'English' }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('ar')
  const [garment, setGarment] = useState<Garment>(samples[0])
  const [cameraOn, setCameraOn] = useState(false)
  const [tracking, setTracking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [personFile, setPersonFile] = useState<File | null>(null)
  const [garmentFile, setGarmentFile] = useState<File | null>(null)
  const [resultUrl, setResultUrl] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const landmarkerRef = useRef<PoseLandmarker | null>(null)
  const garmentImageRef = useRef<HTMLImageElement | null>(null)
  const rafRef = useRef<number>(0)
  const lastVideoTime = useRef(-1)
  const lastDetectionAt = useRef(0)
  const t = labels[lang]
  const rtl = lang === 'ar'

  useEffect(() => {
    if (!garment.image) {
      garmentImageRef.current = null
      return
    }
    const image = new Image()
    image.decoding = 'async'
    image.src = garment.image
    garmentImageRef.current = image
    return () => {
      if (garmentImageRef.current === image) garmentImageRef.current = null
    }
  }, [garment.image])

  const draw = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const pose = landmarkerRef.current
    if (!video || !canvas || !pose || video.readyState < 2) { rafRef.current = requestAnimationFrame(draw); return }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = video.videoWidth, h = video.videoHeight
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    ctx.clearRect(0, 0, w, h)
    const now = performance.now()
    if (video.currentTime !== lastVideoTime.current && now - lastDetectionAt.current >= 66) {
      lastVideoTime.current = video.currentTime
      lastDetectionAt.current = now
      const result = pose.detectForVideo(video, now)
      const p = result.landmarks?.[0]
      if (p) {
        const leftShoulder = p[11], rightShoulder = p[12], leftHip = p[23], rightHip = p[24]
        if (leftShoulder && rightShoulder && leftHip && rightHip && Math.min(leftShoulder.visibility ?? 1, rightShoulder.visibility ?? 1, leftHip.visibility ?? 1, rightHip.visibility ?? 1) > 0.35) {
          const sx = (leftShoulder.x + rightShoulder.x) / 2 * w
          const sy = (leftShoulder.y + rightShoulder.y) / 2 * h
          const hx = (leftHip.x + rightHip.x) / 2 * w
          const hy = (leftHip.y + rightHip.y) / 2 * h
          const shoulderWidth = Math.hypot((leftShoulder.x - rightShoulder.x) * w, (leftShoulder.y - rightShoulder.y) * h)
          const angle = Math.atan2((rightShoulder.y - leftShoulder.y) * h, (rightShoulder.x - leftShoulder.x) * w)
          const torsoHeight = Math.hypot(hx - sx, hy - sy)
          const garmentWidth = Math.max(shoulderWidth * 1.85, 110)
          const garmentHeight = Math.max(torsoHeight * 1.55, 130)
          ctx.save()
          ctx.translate(sx, sy - garmentHeight * 0.06)
          ctx.rotate(angle)
          const image = garmentImageRef.current
          if (image?.complete && image.naturalWidth) {
            ctx.drawImage(image, -garmentWidth / 2, 0, garmentWidth, garmentHeight)
          } else {
            drawShirt(ctx, garmentWidth, garmentHeight, garment.color)
          }
          ctx.restore()
          setTracking(current => current ? current : true)
        } else setTracking(current => current ? false : current)
      } else setTracking(current => current ? false : current)
    }
    rafRef.current = requestAnimationFrame(draw)
  }, [garment])

  useEffect(() => {
    if (!cameraOn) return
    const video = videoRef.current
    if (video && streamRef.current) {
      video.srcObject = streamRef.current
      void video.play().catch(() => setError(t.errorCamera))
    }
  }, [cameraOn, t.errorCamera])

  useEffect(() => {
    if (cameraOn) rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [cameraOn, draw])

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    landmarkerRef.current?.close()
    cancelAnimationFrame(rafRef.current)
  }, [])

  async function startCamera() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      streamRef.current = stream
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play() }
      setCameraOn(true)
      const vision = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm')
      landmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', delegate: 'GPU' },
        runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5
      })
      setError('')
    } catch (e) {
      setError(e instanceof Error && e.name === 'NotAllowedError' ? t.errorCamera : t.errorPose)
      stopCamera()
    }
  }

  function stopCamera() {
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    landmarkerRef.current?.close()
    landmarkerRef.current = null
    setCameraOn(false)
    setTracking(false)
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx && canvasRef.current) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
  }

  function onGarmentUpload(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) { setError(rtl ? 'اختار ملف صورة صحيح.' : 'Choose a valid image file.'); return }
    const url = URL.createObjectURL(file)
    setGarment({ id: 'custom', name: file.name, color: '#a6b7a0', image: url })
    setGarmentFile(file)
    setError('')
  }

  async function generateTryOn() {
    if (!personFile || !garmentFile) { setError(t.missing); return }
    const apiBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\\/$/, '')
    if (!apiBase) {
      setError(rtl ? 'خدمة الذكاء الاصطناعي غير متصلة. حاول لاحقًا أو تواصل مع الدعم.' : 'The AI service is not connected. Please try again later or contact support.')
      return
    }
    setBusy(true); setError(''); setResultUrl('')
    const form = new FormData()
    form.append('person_image', personFile)
    form.append('garment_image', garmentFile)
    try {
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 180000)
      let response: Response
      try {
        response = await fetch(apiBase + '/api/v1/try-on', { method: 'POST', body: form, signal: controller.signal })
      } finally {
        window.clearTimeout(timeout)
      }
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'AI try-on request failed')
      const url = data.image_url || (data.image_base64 ? 'data:image/png;base64,' + data.image_base64 : '')
      if (!url) throw new Error('The AI provider returned no image.')
      setResultUrl(url)
    } catch (e) {
      const message = e instanceof Error && e.name === 'AbortError'
        ? (rtl ? 'استغرقت العملية وقتًا طويلًا. جرّب صورة أصغر أو أعد المحاولة.' : 'The request took too long. Try smaller images or retry.')
        : (e instanceof Error ? e.message : t.apiMissing)
      setError(message)
    } finally { setBusy(false) }
  }

  return <main dir={rtl ? 'rtl' : 'ltr'}>
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark"><Shirt size={19}/></span> FITTLY<span className="brand-ai">AI</span></a><nav><a href="#studio">{t.nav}</a><a href="#how">{t.how}</a></nav><button className="language" onClick={() => setLang(rtl ? 'en' : 'ar')}><Globe2 size={16}/>{t.language}</button></header>
    <section className="hero" id="top"><div className="hero-copy"><div className="eyebrow"><span/>{t.heroTag}</div><h1>{t.hero.split('\n').map((x,i)=><span key={x}>{x}{i===0&&<br/>}</span>)}</h1><p>{t.intro}</p><a className="primary-btn" href="#studio">{t.start} <span>↗</span></a></div><div className="hero-art"><div className="art-glow"/><div className="art-card"><span>FITTLY / STUDIO</span><b>01 — 02</b></div><div className="model-shape"><div className="model-head"/><div className="model-neck"/><div className="model-body"><div className="model-shirt"/></div><div className="model-legs"><i/><i/></div></div><div className="floating-tag"><Sparkles size={15}/> YOUR LOOK, REIMAGINED</div><div className="art-caption"><b>THE FIT EDIT</b><span>Discover your next look</span></div></div></section>
    <section className="studio-section" id="studio"><div className="section-heading"><div><div className="eyebrow"><span/>{t.studio}</div><h2>{t.choose}</h2></div></div><div className="studio-grid">
      <aside className="wardrobe panel"><h3>{t.wardrobe}</h3><p className="subtle">{t.chooseSample}</p><div className="garment-list">{samples.map(g=><button key={g.id} className={'garment '+(garment.id===g.id?'active':'')} onClick={()=>{setGarment(g);setGarmentFile(null)}}><span className="garment-swatch" style={{background:g.color}}><Shirt size={26}/></span><span className="garment-info"><b>{g.name}</b><small>{g.id.toUpperCase()}</small></span>{garment.id===g.id&&<Check size={17}/>}</button>)}</div><label className="upload-btn"><Upload size={17}/>{t.upload}<input type="file" accept="image/*" onChange={e=>onGarmentUpload(e.target.files?.[0])}/></label></aside>
      <section className="camera-panel panel"><div className="camera-heading"><div><h3>{t.camera}</h3><span>{t.liveHelp}</span></div><span className={'status '+(cameraOn?'on':'')}>{cameraOn?'LIVE':'OFFLINE'}</span></div><div className="camera-stage">{cameraOn?<><video ref={videoRef} autoPlay muted playsInline className="camera-video"/><canvas ref={canvasRef} className="pose-canvas"/></>:<div className="camera-placeholder"><div className="camera-icon"><Camera size={30}/></div><b>{t.waiting}</b><span>{t.liveHelp}</span></div>}<div className="stage-label">{tracking?t.tracking:cameraOn?t.loading:'FITTLY LIVE'}</div></div><div className="camera-controls"><button className="primary-btn" onClick={cameraOn?stopCamera:startCamera}>{cameraOn?<CameraOff size={17}/>:<Camera size={17}/>} {cameraOn?t.stop:t.enable}</button><span className="privacy-note">● {t.privacy}</span></div></section>
    </div><p className="prototype-note">Live overlay uses MediaPipe Pose landmarks. It is an approximate visual preview, not a fit or size measurement.</p></section>
    <section className="ai-section"><div className="ai-intro"><div className="eyebrow"><span/><Sparkles size={14}/> AI POWERED</div><h2>{t.ai}</h2><p>{t.aiHelp}</p></div><div className="ai-workspace panel"><label className="ai-upload"><ImagePlus size={23}/><b>{t.person}</b><input type="file" accept="image/*" onChange={e=>setPersonFile(e.target.files?.[0]||null)}/><small>{personFile?.name||'JPG, PNG, WEBP'}</small></label><label className="ai-upload"><Shirt size={23}/><b>{t.garment}</b><input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){setGarmentFile(f);setGarment({id:'ai-upload',name:f.name,color:'#a6b7a0',image:URL.createObjectURL(f)})}}}/><small>{garmentFile?.name||'JPG, PNG, WEBP'}</small></label><button className="primary-btn generate-btn" disabled={busy} onClick={generateTryOn}>{busy?<LoaderCircle className="spin"/>:<WandSparkles size={17}/>} {busy?t.generating:t.generate}</button>{resultUrl&&<div className="ai-result"><h3>{t.result}</h3><img src={resultUrl} alt="AI virtual try-on result"/></div>}</div>{error&&<p className="error-message">{error}</p>}</section>
    <section className="how-section" id="how"><div className="eyebrow"><span/> FITTLY EXPERIENCE</div><h2>{t.howTitle}</h2><div className="steps"><article><span>01</span><h3>{t.step1}</h3><p>{t.step1d}</p></article><article><span>02</span><h3>{t.step2}</h3><p>{t.step2d}</p></article><article><span>03</span><h3>{t.step3}</h3><p>{t.step3d}</p></article></div></section><footer><a className="brand" href="#top"><span className="brand-mark"><Shirt size={17}/></span> FITTLY<span className="brand-ai">AI</span></a><span>{t.footer} © 2026 FITTLY AI</span></footer>
  </main>
}

function drawShirt(ctx: CanvasRenderingContext2D, width: number, height: number, color: string) {
  ctx.fillStyle = color
  ctx.strokeStyle = 'rgba(20,20,20,.22)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-width*.25,0);ctx.lineTo(-width*.43,height*.13);ctx.lineTo(-width*.32,height*.35);ctx.lineTo(-width*.22,height*.29);ctx.lineTo(-width*.2,height);ctx.lineTo(width*.2,height);ctx.lineTo(width*.22,height*.29);ctx.lineTo(width*.32,height*.35);ctx.lineTo(width*.43,height*.13);ctx.lineTo(width*.25,0);ctx.lineTo(width*.1,height*.05);ctx.quadraticCurveTo(0,height*.16,-width*.1,height*.05);ctx.closePath();ctx.fill();ctx.stroke()
}
