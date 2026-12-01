"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useUserRole } from "@/lib/hooks/use-user-role"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  BookOpen,
  GraduationCap,
  Video,
  Users,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  LogOut,
  HelpCircle,
  Sparkles,
  Lock,
  ExternalLink,
  Download,
} from "lucide-react"
import {
  SelfEvaluationModal,
  SelfEvaluationTrigger,
  SELF_EVAL_SESSION_STORAGE_KEY,
} from "@/components/dashboard/self-evaluation-modal"
import { MarkdownMaterialBox } from "@/components/dashboard/markdown-material-box"

type ClassSlideMaterial = {
  url: string
  // "slides": deck HTML propio, embebido en 16:9 igual que los PDFs
  // "download": archivo descargable (p. ej. un .zip), se muestra como botón
  // "link": sitio externo que no se deja embeber, se muestra como botón para abrirlo
  type: "pdf" | "html" | "markdown" | "slides" | "download" | "link"
  description?: string
}

export default function Dashboard() {
  const router = useRouter()
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({})
  const [expandedClass, setExpandedClass] = useState<string | null>(null)
  const [expandedSlide, setExpandedSlide] = useState<string | null>(null)
  const [selfEvalOpen, setSelfEvalOpen] = useState(false)
  const [birreteFlashKey, setBirreteFlashKey] = useState(0)
  const supabase = createClient()
  const { role, isFreeUser, isLoading: isLoadingRole } = useUserRole()

  /** Secciones solo para premium: FREE ve el título con candado y no puede expandir. */
  const isSectionLockedForFreeUser = (sectionId: string) =>
    isFreeUser &&
    (sectionId === "comunidad" ||
      sectionId === "material-clase" ||
      sectionId === "clases-grabadas")

  // Setup auth listener only for sign out events
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT') {
          router.push('/login')
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [router, supabase])

  /**
   * Primera entrada al Dashboard en esta sesión del navegador (misma pestaña):
   * abrir el modal de autoevaluación a los 3 s una sola vez.
   * La clave se guarda al disparar el temporizador (no solo al cerrar) para no volver a
   * programar el popup si la persona navega fuera y vuelve sin haber cerrado el modal.
   */
  useEffect(() => {
    if (typeof window === "undefined") return
    if (sessionStorage.getItem(SELF_EVAL_SESSION_STORAGE_KEY)) return
    const id = window.setTimeout(() => {
      // Si ya cerró el modal antes (p. ej. abrió el birrete y salió), no forzar otra apertura.
      if (sessionStorage.getItem(SELF_EVAL_SESSION_STORAGE_KEY)) return
      sessionStorage.setItem(SELF_EVAL_SESSION_STORAGE_KEY, "1")
      setSelfEvalOpen(true)
    }, 3000)
    return () => window.clearTimeout(id)
  }, [])

  const handleSelfEvalSessionComplete = () => {
    if (typeof window === "undefined") return
    sessionStorage.setItem(SELF_EVAL_SESSION_STORAGE_KEY, "1")
    setBirreteFlashKey((k) => k + 1)
  }

  const toggleSection = (sectionId: string) => {
    if (isSectionLockedForFreeUser(sectionId)) {
      return // Do nothing, prevent toggle
    }
    
    setOpenSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }))
  }

  const handleBackToHome = () => {
    router.push('/')
  }

  const handleLogout = async () => {
    try {
      sessionStorage.removeItem(SELF_EVAL_SESSION_STORAGE_KEY)
    } catch {
      /* ignore */
    }
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleItemClick = (sectionId: string, item: string) => {
    if (isSectionLockedForFreeUser(sectionId)) {
      return
    }

    if (sectionId === "guia-rapida" && item === "Guía Rápida de Vibecoding: de idea a MVP") {
      router.push('/dashboard/vibecoding-guide')
    }
    if (sectionId === "guia-rapida" && item === "Guía Rápida de Testing con Usuarios") {
      router.push('/dashboard/testing-guide')
    }
    if (sectionId === "guia-rapida" && item === "Introducción Básica a Cursor") {
      router.push('/dashboard/cursor-intro')
    }
    if (sectionId === "material-complementario" && item === "Herramientas No-Code") {
      router.push('/dashboard/nocode-tools')
    }
    if (sectionId === "material-complementario" && item === "Herramientas de Apoyo") {
      router.push('/dashboard/support-tools')
    }
    if (sectionId === "material-complementario" && item === "Templates, repos y skills") {
      router.push('/dashboard/templates')
    }
    if (sectionId === "material-complementario" && item === "Recursos Adicionales") {
      router.push('/dashboard/additional-resources')
    }
    if (sectionId === "material-complementario" && item === "Heurísticas y buenas prácticas") {
      router.push('/dashboard/heuristics')
    }
    if (sectionId === "material-complementario" && item === "Vocabulario de diseño: UI") {
      router.push('/dashboard/glossary')
    }
    if (sectionId === "material-complementario" && item === "Vocabulario de diseño: CSS") {
      router.push('/dashboard/glossary/css')
    }
    if (sectionId === "material-complementario" && item === "Vocabulario de desarrollo") {
      router.push('/dashboard/glossary/development')
    }
    if (sectionId === "material-complementario" && item === "Vocabulario de IA") {
      router.push('/dashboard/glossary/ai')
    }
    if (sectionId === "material-complementario" && item === "Vocabulario de producto") {
      router.push('/dashboard/glossary/product')
    }
    if (sectionId === "comunidad" && item === "Comunidad de WhatsApp") {
      window.open('https://chat.whatsapp.com/GKcXD6NINyJL36qbm3U6VX?mode=ems_qr_t', '_blank')
    }
    if (sectionId === "comunidad" && item === "Proyectos No-Code & AI UdeSA") {
      window.open('https://docs.google.com/spreadsheets/d/14WqD-ZqPU0c-WdfTHb2veaZdRsRfHVdlamlNoNumH70/edit?usp=sharing', '_blank')
    }
    if (sectionId === "comunidad" && item === "Beneficios Exclusivos") {
      router.push('/dashboard/benefits')
    }
    // Handle class video toggles
    if (sectionId === "clases-grabadas") {
      setExpandedClass(expandedClass === item ? null : item)
    }
    // Handle slide toggles
    if (sectionId === "material-clase" && item === "Slides de presentaciones") {
      setExpandedSlide(expandedSlide === item ? null : item)
    }
    if (sectionId === "material-clase" && item === "Worksheets y actividades") {
      router.push('/dashboard/worksheets')
    }
  }

  // COHORTE 3 H2 2026
  const classVideos: Record<string, string> = {
    "Clase 1: La revolución de Producto": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=a649c36e-c328-4db2-8ed1-b4e50135ad33&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
    "Clase 2: De Idea a Producto": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=2765c850-ec9a-4f85-8457-b4ec0117f764&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
    "Clase 3: Definamos IA": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=e7f2b31b-e2a8-4c99-8f2c-b4f301133abd&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
    "Clase 4: Introducción a Herramientas Avanzadas": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=215495b5-c6d8-434c-9795-b4fa0118def7&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
    "Clase 5: De Vibe-Coding a AI-Assisted Engineering": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=62e3b4a2-ed1d-4832-8b90-b50101133a2f&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
    "Clase 6: Lanzamiento y luego qué?": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=696a837f-8479-44fb-a972-b508010f07cc&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
    "Clase 7: Demo Day + Personal Agents": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=b3bdac83-698a-4758-bde7-b50f0119032e&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  }

  // COHORTE 2 H1 2026
  // const classVideos: Record<string, string> = {
  //   "Clase 1: La revolución de Producto": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=e9233d8d-9ab2-4455-8df1-b42801165252&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 2: De Idea a Producto": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=ef02dbc2-8a87-4726-9075-b42f0124b017&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 3: Definamos IA": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=65274bce-d98b-477e-8996-b436011524c9&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 4: Introducción a Herramientas Avanzadas": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=6a9f4b92-7b0f-41a6-949c-b44401190f4c&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 5: De Vibe-Coding a AI-Assisted Engineering": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=14fbef81-d0fd-4c02-a251-b44b0111f68b&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 6: Lanzamiento y luego qué?": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=f979cc7c-7bc5-4a7a-bc09-b4520111154d&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 7: Demo Day + Frameworks Emergentes": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=7916cc86-99b9-4748-881f-b4590122b677",
  // }

  // COHORTE 1 H2 2025
  // const classVideos: Record<string, string> = {
  //   "Clase 1: La revolución de Producto": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=9c06e098-5483-4599-b0fd-b371010fca60&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 2: Definamos IA": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=1cd04b30-ff2a-4413-9ff5-b379010bfde7&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 3: De idea a Producto": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=013c1ae1-8455-4c36-bfd3-b380010cc54b&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 4: Haciendo que funcione": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=7a0d7d2c-5cca-4244-824a-b3870111edb7&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 5: Lanzamiento y luego qué?": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=117b3fc2-eea5-4b78-87aa-b38e010d7119&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  //   "Clase 6: Demo y futuro": "https://udesa.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=dfd09b19-95cf-45da-b6f1-b395012cb469&autoplay=false&offerviewer=true&showtitle=true&showbrand=true&captions=false&interactivity=all",
  // }

  // COHORTE 3 H2 2026
  const classSlides: Record<string, ClassSlideMaterial> = {
    "Clase 1: La revolución de Producto": { url: "https://docs.google.com/file/d/172nLY6hYy4oZcBuX8h6_IpPBpFfAxiDgIa-AvzMtkyM/preview", type: "pdf" },
    "Clase 2: De Idea a Producto": { url: "/class-materials/clase-2/presentacion.html", type: "slides" },
    "Clase 2: prompts": { url: "/class-materials/clase-2/prompts.html", type: "html" },
    "Clase 3: Definamos IA": { url: "https://drive.google.com/file/d/1cfMnwersN60UvSdJqS4o2nsfjeYI44Ct/preview", type: "pdf" },
    "Clase 4: Introducción a Herramientas Avanzadas (Joaquín van Peborgh)": { url: "https://docs.google.com/presentation/d/1WeZbIHtyE6Fq6d2HzPTixOOVlGT8myUAclMO_W8x3kU/embed?start=false&loop=false&delayms=3000", type: "slides" },
    "Clase 4: Anexo (Joaquín van Peborgh): skills de la clase": { url: "/class-materials/clase-4/skills-claude-charla.zip", type: "download", description: "Las 5 skills de Claude Code que se usaron en clase, de los mensajes de clientes a un ad en Meta. Adentro hay un README con cómo instalarlas." },
    "Clase 4: Introducción a Herramientas Avanzadas (Ariel Mathov)": { url: "https://slides.from021.io/udesa-clase-1", type: "link", description: "Esta presentación no se puede ver embebida, se abre en una pestaña nueva." },
    "Clase 5: De Vibe-Coding a AI-Assisted Engineering": { url: "https://slides.from021.io/udesa-clase-2", type: "link", description: "Esta presentación no se puede ver embebida, se abre en una pestaña nueva." },
    "Clase 6: Lanzamiento y luego qué?": { url: "/class-materials/deck-viewer.html?images=/class-materials/clase-6/slides/s-{n}.jpg&count=56&pad=2", type: "slides" },
    "Clase 6: Anexo: kit de escalabilidad": { url: "/class-materials/clase-6/kit-de-escalabilidad.pdf", type: "download", description: "Qué mirar cuando tu app se pone lenta o empieza a fallar, qué pedirle a tu agente y cómo vigilarla desde afuera para enterarte antes que tus usuarios." },
    "Clase 7: Demo Day + Personal Agents": { url: "/class-materials/deck-viewer.html?html=/class-materials/clase-7/personal-agents/presentacion.html&w=1600&h=900", type: "slides" },
  }

  // COHORTE 2 H1 2026
  // const classSlides: Record<string, ClassSlideMaterial> = {
  //   "Clase 1: La revolución de Producto": { url: "https://docs.google.com/file/d/1mMeTSFI0_qJZ5KpHh9BvsfIOcaZDPytKlXiaS33N7b4/preview", type: "pdf" },
  //   "Clase 2: De idea a Producto": { url: "https://drive.google.com/file/d/11Xk4Ic-EuutXkexMjKTcjYXM1qbvW_r2/preview", type: "pdf" },
  //   "Clase 3: Definamos IA": { url: "https://drive.google.com/file/d/1-3f_zDFvBMKMqkG2ZX_qqiBd9heDvuVZ/preview", type: "pdf" },
  //   "Clase 4: Introducción a Herramientas Avanzadas (Cursor)": { url: "https://drive.google.com/file/d/13IjGxIoYhqS1577nGyapCL_UA6-Uapvs/preview", type: "pdf" },
  //   "Clase 4: Introducción a Herramientas Avanzadas (Claude Code)": { url: "https://drive.google.com/file/d/1t1n0sqykUS8IpUHZWoCAddS_QYVmPFYq/preview", type: "pdf" },
  //   "Clase 5: De Vibe-Coding a AI-Assisted Engineering": { url: "https://drive.google.com/file/d/1fKWdRCsYmlfCbb9860iVh4ygaoU_Kn5K/preview", type: "pdf" },
  //   "Bonus Track: Features con AI, Pseudo-RAG, Integración MercadoPago": { url: "https://drive.google.com/file/d/1DudlQlhoxernb0lBZacXZPeXSkky6IRs/preview", type: "pdf" },
  //   "Clase 6: Lanzamiento y luego qué?": { url: "https://drive.google.com/file/d/1qLf5zx1GHwW4RRVgDo0ssFBcxWXHNzeN/preview", type: "pdf" },
  //   "Clase 7: Demo Day + Frameworks Emergentes": { url: "/class-materials/clase-7/udesa_sdd/presentacion.html", type: "html" },
  //   "Clase 7: Vibe-Coding vs Spec Driven Development (Demo)": { url: "/class-materials/clase-7/udesa_sdd/demo/index.html", type: "html" },
  //   "Clase 7: SDD Demo Spec": { url: "/class-materials/clase-7/udesa_sdd/demo/spec.md", type: "markdown" },
  // }

  // COHORTE 1 H2 2025
  // const classSlides: Record<string, string> = {
  //   "Clase 1: La revolución de Producto": "https://drive.google.com/file/d/1EH9IBNSBmIqZKyzolel0nJ-MomYX4ESH/preview",
  //   "Clase 3: De idea a Producto": "https://drive.google.com/file/d/1wqrijEweqf11zNvX9q-ZN-w8Vywgk4nI/preview",
  //   "Clase 4: Haciendo que funcione": "https://drive.google.com/file/d/16WhJ1QpL-gY0tc8zpdrjxE4VKUJlbxII/preview",
  //   "Clase 5: Lanzamiento y luego qué?": "https://drive.google.com/file/d/1JPjGuVCVDHFrAbSIi0Oab500vV9ogPOm/preview",
  //   "Clase 6: Demo y futuro": "https://drive.google.com/file/d/1jGU_XJcGsY9VdZ0Kr68sC5zNdGYtWwPY/preview",
  // }

  // Filter comunidad content based on user role
  const getComunidadContent = () => {
    if (isFreeUser) {
      // For free users, show message instead of actual content
      return []
    }
    return [
      "Comunidad de WhatsApp",
      "Proyectos No-Code & AI UdeSA",
      "Beneficios Exclusivos"
    ]
  }

  const sections = [
    {
      id: "guia-rapida",
      title: "🚀 Guías Rápidas",
      icon: Sparkles,
      description: "Guías, tutoriales, flujos de trabajo y otros paso a paso",
      content: [
        "Guía Rápida de Vibecoding: de idea a MVP",
        "Guía Rápida de Testing con Usuarios",
        "Introducción Básica a Cursor"
      ]
    },
    {
      id: "material-complementario",
      title: "Material Complementario",
      icon: BookOpen,
      description: "Recursos adicionales y lecturas recomendadas",
      content: [
        "Herramientas No-Code",
        "Herramientas de Apoyo",
        "Recursos Adicionales",
        "Templates, repos y skills",
        "Heurísticas y buenas prácticas",
        "Vocabulario de diseño: UI",
        "Vocabulario de diseño: CSS",
        "Vocabulario de desarrollo",
        "Vocabulario de IA",
        "Vocabulario de producto",
      ]
    },
    {
      id: "material-clase",
      title: "Material de Clase",
      icon: GraduationCap,
      description: isFreeUser
        ? "Contenido no disponible"
        : "Presentaciones y contenido de las clases",
      content: [
        "Slides de presentaciones",
        // "Ejercicios prácticos",
        // "Casos de estudio",
        // "Ejemplos de código",
        "Worksheets y actividades"
      ]
    },
    {
      id: "clases-grabadas",
      title: "Clases Grabadas",
      icon: Video,
      description: isFreeUser
        ? "Contenido no disponible"
        : "Grabaciones de todas las sesiones del programa",
      content: [
        "Clase 1: La revolución de Producto",
        "Clase 2: De Idea a Producto",
        "Clase 3: Definamos IA",
        "Clase 4: Introducción a Herramientas Avanzadas",
        "Clase 5: De Vibe-Coding a AI-Assisted Engineering",
        "Clase 6: Lanzamiento y luego qué?",
        // "Clase 7: Demo Day + Frameworks Emergentes"
        "Clase 7: Demo Day + Personal Agents"
      ]
    },
    {
      id: "comunidad",
      title: "Comunidad",
      icon: Users,
      description: isFreeUser 
        ? "Contenido no disponible" 
        : "Espacio de interacción con otros estudiantes",
      content: getComunidadContent()
      // "Foro de discusión",
      // "Grupos de trabajo",
      // "Proyectos colaborativos",
      // "Networking",
      // "Eventos y meetups"
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header fijo: sticky falla con overflow-x-hidden en html/body (globals.css); fixed + padding compensa la altura */}
      <header className="fixed top-0 left-0 right-0 z-30 border-b border-border/50 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-3 md:px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
              <Button
                onClick={handleBackToHome}
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground shrink-0"
              >
                <ArrowLeft className="h-4 w-4 md:mr-2" />
                <span className="hidden sm:inline">Volver al inicio</span>
              </Button>
              <div className="hidden sm:block h-6 w-px bg-border" />
              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                <img
                  src="/images/udesa-png.svg"
                  alt="Universidad de San Andrés"
                  className="h-6 md:h-8 w-auto shrink-0"
                />
                <h1 className="text-sm md:text-xl font-semibold text-foreground truncate">
                  <span className="hidden lg:inline">Dashboard - Programa NO-CODE & AI</span>
                  <span className="lg:hidden">Dashboard</span>
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-6 md:gap-8 shrink-0 ml-2">
              <SelfEvaluationTrigger
                flashKey={birreteFlashKey}
                onClick={() => setSelfEvalOpen(true)}
              />
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="text-muted-foreground hover:text-foreground shrink-0"
              >
                <LogOut className="h-4 w-4 md:mr-2" />
                <span className="hidden sm:inline">Cerrar sesión</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <SelfEvaluationModal
        open={selfEvalOpen}
        onOpenChange={setSelfEvalOpen}
        onSessionComplete={handleSelfEvalSessionComplete}
      />

      {/* Main Content — pt-* deja hueco bajo el header fijo (~py-3/4 + fila de botones) */}
      <div className="container mx-auto px-3 md:px-4 pt-20 pb-6 md:pt-24 md:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 md:mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Bienvenido al Dashboard
            </h2>
            <p className="text-sm md:text-base text-muted-foreground">
              Accede a todo el contenido del programa, materiales de clase y conecta con la comunidad.
            </p>
          </div>

          <div className="grid gap-4 md:gap-6">
            {sections.map((section) => {
              const IconComponent = section.icon
              const isOpen = openSections[section.id]
              const isSectionLocked = isSectionLockedForFreeUser(section.id)

              return (
                <Card key={section.id} className={`overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background group hover:bg-primary/10 transition-all duration-200 ${isSectionLocked ? 'opacity-60' : ''}`}>
                  <Collapsible
                    open={isOpen}
                    onOpenChange={() => toggleSection(section.id)}
                  >
                    <CollapsibleTrigger asChild>
                      <CardHeader className={`p-4 md:p-6 ${isSectionLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
                            <div className="p-1.5 md:p-2 bg-primary/10 rounded-lg shrink-0">
                              <IconComponent className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <CardTitle className="text-base md:text-xl font-semibold text-foreground flex items-center gap-2">
                                {section.title}
                                {isSectionLocked && (
                                  <Lock className="h-4 w-4 text-muted-foreground" />
                                )}
                              </CardTitle>
                              <p className="text-xs md:text-sm text-muted-foreground mt-1 line-clamp-2">
                                {section.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {isSectionLocked ? (
                              <Lock className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                            ) : isOpen ? (
                              <ChevronDown className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0 px-4 md:px-6 pb-4 md:pb-6">
                        <div className="border-t border-border/30 pt-4 md:pt-6">
                          <div className="grid gap-2 md:gap-3">
                            {section.content.map((item, index) => {
                              const isClickable = (section.id === "guia-rapida") || 
                                                (section.id === "material-complementario" && (item === "Herramientas No-Code" || item === "Herramientas de Apoyo" || item === "Recursos Adicionales" || item === "Templates, repos y skills" || item === "Heurísticas y buenas prácticas" || item === "Vocabulario de diseño: UI" || item === "Vocabulario de diseño: CSS" || item === "Vocabulario de desarrollo" || item === "Vocabulario de IA" || item === "Vocabulario de producto")) || 
                                                (section.id === "comunidad" && (item === "Comunidad de WhatsApp" || item === "Proyectos No-Code & AI UdeSA" || item === "Beneficios Exclusivos")) ||
                                                (section.id === "material-clase" && (item === "Slides de presentaciones" || item === "Worksheets y actividades"))
                              const isClickableEffective =
                                isClickable &&
                                !(isFreeUser && section.id === "material-clase")
                              const isGuideQuick = item === "Guía Rápida de Vibecoding: de idea a MVP"
                              const isTestingGuide = item === "Guía Rápida de Testing con Usuarios"
                              const isCursorIntro = item === "Introducción Básica a Cursor"
                              const isNoCode = item === "Herramientas No-Code"
                              const isSupportTools = item === "Herramientas de Apoyo"
                              const isAdditionalResources = item === "Recursos Adicionales"
                              const isTemplates = item === "Templates, repos y skills"
                              const isHeuristics = item === "Heurísticas y buenas prácticas"
                              const isUI = item === "Vocabulario de diseño: UI"
                              const isCSS = item === "Vocabulario de diseño: CSS"
                              const isDev = item === "Vocabulario de desarrollo"
                              const isAI = item === "Vocabulario de IA"
                              const isProduct = item === "Vocabulario de producto"
                              const isWhatsApp = item === "Comunidad de WhatsApp"
                              const isProjects = item === "Proyectos No-Code & AI UdeSA"
                              const isBenefits = item === "Beneficios Exclusivos"
                              const isSlides = item === "Slides de presentaciones"
                              const isWorksheets = item === "Worksheets y actividades"
                              const hasVideo =
                                section.id === "clases-grabadas" &&
                                classVideos[item] &&
                                !isFreeUser
                              const isExpanded = expandedClass === item
                              const isSlidesExpanded = expandedSlide === item
                              
                              return (
                                <div key={index}>
                                  <div
                                    onClick={() => handleItemClick(section.id, item)}
                                    className={`flex items-center gap-2 md:gap-3 p-2.5 md:p-3 rounded-lg transition-colors border border-transparent ${
                                      isClickableEffective || hasVideo
                                        ? "bg-accent/10 hover:bg-accent/20 cursor-pointer hover:border-accent/30" 
                                        : "bg-accent/5 hover:bg-accent/10 cursor-pointer hover:border-accent/20"
                                    }`}
                                  >
                                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-accent rounded-full flex-shrink-0" />
                                    <span className={`text-sm md:text-base text-foreground min-w-0 flex-1 ${isClickableEffective || hasVideo ? "font-medium" : ""}`}>
                                      {item}
                                    </span>
                                    {isClickableEffective && !isSlides && (
                                      <span className="ml-auto text-xs text-accent shrink-0 hidden sm:inline">
                                        {isGuideQuick ? "Ver Guía →" :
                                         isTestingGuide ? "Ver Guía →" :
                                         isCursorIntro ? "Intro a Cursor →" :
                                         isNoCode ? "Herramientas →" :
                                         isSupportTools ? "Apoyo →" :
                                         isAdditionalResources ? "Recursos →" :
                                         isTemplates ? "Templates →" :
                                         isHeuristics ? "Heurísticas →" :
                                         isUI ? "Glosario UI →" : 
                                         isCSS ? "Glosario CSS →" : 
                                         isDev ? "Glosario Dev →" :
                                         isAI ? "Glosario IA →" :
                                         isProduct ? "Glosario Producto →" :
                                         isWhatsApp ? "WhatsApp →" :
                                         isProjects ? "Proyectos →" :
                                         isBenefits ? "Beneficios →" :
                                         isWorksheets ? "Worksheets →" : ""}
                                      </span>
                                    )}
                                    {isSlides && (
                                      <span className="ml-auto text-xs text-accent flex items-center gap-1 shrink-0">
                                        <GraduationCap className="h-3 w-3" />
                                        <span className="hidden sm:inline">{isSlidesExpanded ? "Ocultar slides" : "Ver slides"}</span>
                                      </span>
                                    )}
                                    {hasVideo && (
                                      <span className="ml-auto text-xs text-accent flex items-center gap-1 shrink-0">
                                        <Video className="h-3 w-3" />
                                        <span className="hidden sm:inline">{isExpanded ? "Ocultar video" : "Ver video"}</span>
                                      </span>
                                    )}
                                  </div>
                                  
                                  {hasVideo && isExpanded && (
                                    <div className="mt-2 md:mt-3 p-3 md:p-4 bg-accent/5 rounded-lg border border-accent/20 animate-in slide-in-from-top-2 duration-200">
                                      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                                        <iframe
                                          src={classVideos[item]}
                                          className="absolute top-0 left-0 w-full h-full rounded-lg border border-border/20"
                                          allowFullScreen
                                          allow="autoplay"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {isSlides && isSlidesExpanded && (
                                    <div className="mt-2 md:mt-3 space-y-2 md:space-y-3 animate-in slide-in-from-top-2 duration-200">
                                      {Object.entries(classSlides).map(([className, material]) =>
                                        material.type === "markdown" ? (
                                          <MarkdownMaterialBox
                                            key={className}
                                            src={material.url}
                                            title={className}
                                          />
                                        ) : (
                                          <div key={className} className="p-3 md:p-4 bg-accent/5 rounded-lg border border-accent/20">
                                            <h4 className="text-xs md:text-sm font-medium text-foreground mb-2 md:mb-3">{className}</h4>
                                            {material.type === "link" ? (
                                              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                                {material.description && (
                                                  <p className="text-xs md:text-sm text-muted-foreground flex-1">{material.description}</p>
                                                )}
                                                <Button asChild size="sm" className="shrink-0">
                                                  <a href={material.url} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="h-4 w-4 mr-2" />
                                                    Abrir presentación
                                                  </a>
                                                </Button>
                                              </div>
                                            ) : material.type === "download" ? (
                                              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                                {material.description && (
                                                  <p className="text-xs md:text-sm text-muted-foreground flex-1">{material.description}</p>
                                                )}
                                                <Button asChild size="sm" className="shrink-0">
                                                  <a href={material.url} download>
                                                    <Download className="h-4 w-4 mr-2" />
                                                    Descargar
                                                  </a>
                                                </Button>
                                              </div>
                                            ) : material.type === "html" ? (
                                              <div className="relative">
                                                <iframe
                                                  src={material.url}
                                                  title={className}
                                                  className="w-full h-[min(80vh,900px)] rounded-lg border border-border/20 bg-background"
                                                  allowFullScreen
                                                  allow="clipboard-write"
                                                />
                                                <a
                                                  href={material.url}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="absolute top-2 right-2 z-10 inline-flex items-center justify-center p-2 rounded-md bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-colors shadow-sm"
                                                  title="Abrir en pestaña nueva"
                                                  aria-label="Abrir en pestaña nueva"
                                                >
                                                  <ExternalLink className="h-4 w-4" />
                                                </a>
                                              </div>
                                            ) : (
                                              <div className="group relative w-full" style={{ paddingBottom: "56.25%" }}>
                                                <iframe
                                                  src={material.url}
                                                  title={className}
                                                  className="absolute top-0 left-0 w-full h-full rounded-lg border border-border/20"
                                                  allowFullScreen
                                                  allow="autoplay; clipboard-write"
                                                />
                                                {material.type === "slides" && (
                                                  <a
                                                    href={material.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="absolute top-2 right-2 z-10 inline-flex items-center justify-center p-2 rounded-md bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-all shadow-sm md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                                                    title="Abrir en pestaña nueva"
                                                    aria-label="Abrir en pestaña nueva"
                                                  >
                                                    <ExternalLink className="h-4 w-4" />
                                                  </a>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        )
                                      )}
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              )
            })}
          </div>

          {/* FAQ Card */}
          <div className="mt-8 md:mt-12">
            <Card 
              className="overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background group hover:bg-primary/10 transition-all duration-200 cursor-pointer"
              onClick={() => router.push('/dashboard/faq')}
            >
              <CardHeader className="p-4 md:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
                    <div className="p-1.5 md:p-2 bg-primary/10 rounded-lg shrink-0">
                      <HelpCircle className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-base md:text-xl font-semibold text-foreground">
                        Preguntas Frecuentes (FAQ)
                      </CardTitle>
                      <p className="text-xs md:text-sm text-muted-foreground mt-1 line-clamp-2">
                        Respuestas a las dudas más comunes sobre el programa NO-CODE & AI
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ChevronRight className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardHeader>
            </Card>
          </div>

          {/* Footer info */}
          <div className="mt-8 md:mt-12 text-center">
            <p className="text-muted-foreground text-xs md:text-sm px-2">
              ¿Necesitas ayuda? Contacta a los coordinadores académicos o utiliza el foro de la comunidad.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
