import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Navbar from './assets/components/Header/Navbar'
import {
  HomePage,
  NotFound,
  EldoradoPage,
  SimbolosPage,
  ExpoEldoradoPage,
  BarriosPage,
  CartaOrganicaPage,
  CiudadPage,
  ContactoPage,
  TelefonosUtilesPage,
  BusEldoradoPage,
  IntendenciaPage,
  SecretariaDeAccionSocialPage,
  SecretariaDeAmbientePage,
  SecretariaDeGobiernoPage,
  SecretariaDeHaciendaPage,
  SecretariaDeObrasPublicasPage,
  SecretariaDeProduccionPage,
  JuzgadoDeFaltasPage,
  AutoridadDetallePage,
  CiudadanoDigitalPage,
  GobiernoAbiertoPage,
  GobiernoPage,
  AudienciasPage,
  GabineteMunicipalPage,
  DirAsuntosJuridicosPage,
  DirComunicacionAndImagenInstitucionalPage,
  DirCulturaAndEducacionPage,
  DirDeportesAndRecreacionPage,
  DirDesarrolloAndIntegracionRegionalPage,
  DirDiseñoTextilRecicladoAndProduccionLocalPage,
  DirJuventudPage,
  DirProteccionCivilPage,
  DirRecursosHumanosPage,
  ParqueIndustrialPage,
  PoloAcademicoPage,
  DirContabilidadGeneralPage,
  DirControlAndGestionPage,
  DirRentasGeneralesPage,
  DirAccionSocialPage,
  DirAdultosMayoresPage,
  DirNiñezAndAdolescenciaPage,
  DirRegularizacionDominialTierrasPage,
  RelacionesComunidadPage,
  DirMantenimientoAndServiciosPage,
  DirObrasPublicasPage,
  DirPlaneamientoPage,
  PlantaAsfalticaPage,
  PlantaHormigonPage,
  DirAmbientePage,
  DirBromatologiaAndZoonosisPage,
  ProgramasPage,
  ObservatorioAmbientalPage,
  DirIntegracionProductivaPage,
  DirTransitoAndTransportePage,
  CentroEmisionLicenciasPage,
  TransportePage,
  DirEscuelaManejoPage,
  TurneroEscuelaManejoPage,
  TurneroEscuelaManejoAdminPage,
  RegistroVehiculosPage,
  RegistroColectivoPage,
  RegistroTransporteEspecializadoPage,
  RegistroVehiculosAdminPage,
  DirProduccionAndDesarrolloSosteniblePage,
  DtoAsistenciaSocial,
  CentroDeDia,
  CIC,
  DtoNiñezAndAdolescencia,
  Guarderias,
  DtoProduccionAndMaterialesPage, 
  DtoEjecucionObrasPage,
  DtoLimpiezaAndServiciosPage,
  DtoParquizacionAndEspaciosVerdesPage,
  DtoPodaAndArboladoPage,
  BoletinOficialPage,
  FinanzasPublicasPage,
  TributosPage,
  LicitacionesPage,
  OrganigramaPage,
  PlantaPersonalPage,
  EscalaSalarialPage,
  EmpleadoMunicipalPage,
  BalancetesTrimestralesPage,
  GuiaDeTramitesPage,
  TurneroPage,
  TurneroAdminPage,
  PreinscripcionComercialPage,
  PreinscripcionComercialAdminPage,
  ReportarReclamoPage,
  SeguimientoPage,
  AdminReclamosPage,
  ContenidoPage,
  HomeAdminPage,
  LicitacionesAdminPage,
  SetupPage,
  AdminUsersPage,
  CategoriasPage,

} from './pages/Index.jsx';
import { allNavigationLinks } from './data/navigationData' // Importamos la unión de links
import Breadcrumbs from './assets/components/Header/Breadcrumbs'
import ScrollToHash from '../src/assets/components/ScrollToHash'
import { Footer } from './assets/components/Footer/Footer'
import UruChatbot from './components/UruChatbot'
import RegistroVehiculosLayout from './pages/RegistroVehiculos/RegistroVehiculosLayout'
import HomeVehiculos from './pages/RegistroVehiculos/HomeVehiculos'
import RegistroColectivoVehiculos from './pages/RegistroVehiculos/RegistroColectivoVehiculos'
import RegistroEspecializadoVehiculos from './pages/RegistroVehiculos/RegistroEspecializadoVehiculos'
import LoginVehiculos from './pages/RegistroVehiculos/LoginVehiculos'
import UruFeedbackAdminPage from './pages/Admin/UruFeedbackAdminPage'
import PanelAccessPage from './pages/Admin/PanelAccessPage'

// ─── Subdominio dedicado: expo.eldorado.gob.ar → Expo Eldorado ───────
const EXPO_HOST = 'expo.eldorado.gob.ar'
const isExpoHost = typeof window !== 'undefined' && window.location.host === EXPO_HOST

function App() {
  // Reverse-proxy a nivel SPA: cuando el host es expo.eldorado.gob.ar,
  // se monta la página de Expo sin Navbar/Footer/Breadcrumbs, pero conservando
  // el asistente URU para que también esté disponible en esta vista.
  if (isExpoHost) {
    return (
      <>
        <ExpoEldoradoPage />
        <UruChatbot />
      </>
    )
  }

  return (
    <div className="flex flex-col min-h-screen"> {/* Contenedor para empujar el footer */}
      <Navbar />
      <Breadcrumbs allLinks={allNavigationLinks} />
      <ScrollToHash />

      <main className="grow"> {/* Este main ocupa el espacio disponible */}
        <Routes>
          <Route path="/" element={<HomePage />} />

          {/* SECCIÓN CIUDAD */}
          <Route path="/ciudad" element={<CiudadPage />} />
          <Route path="/ciudad/expo-eldorado" element={<ExpoEldoradoPage />} />
          <Route path="/ciudad/eldorado" element={<EldoradoPage />} />
      <Route path="/ciudad/escudo-e-insignias" element={<SimbolosPage />} />
          <Route path="/ciudad/simbolos" element={<SimbolosPage />} />
          <Route path="/ciudad/barrios" element={<BarriosPage />} />
          <Route path="/ciudad/carta-organica" element={<CartaOrganicaPage />} />
          <Route path="/ciudad/contacto" element={<ContactoPage />} />
          <Route path="/ciudad/telefonos-utiles" element={<TelefonosUtilesPage />} />
          <Route path="/ciudad/bus-eldorado" element={<BusEldoradoPage />} />

          {/* SECCIÓN GOBIERNO */}
          <Route path="/gobierno" element={<GobiernoPage />} />
          <Route path="/gobierno/intendencia" element={<IntendenciaPage />} />
          <Route path="/gobierno/secretaria-accion-social" element={<SecretariaDeAccionSocialPage />} />
          <Route path="/gobierno/secretaria-de-ambiente" element={<SecretariaDeAmbientePage />} />
          <Route path="/gobierno/secretaria-gobierno" element={<SecretariaDeGobiernoPage />} />
          <Route path="/gobierno/secretaria-hacienda" element={<SecretariaDeHaciendaPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos" element={<SecretariaDeObrasPublicasPage />} />
          <Route path="/gobierno/secretaria-obras-publicas" element={<SecretariaDeObrasPublicasPage />} />
          <Route path="/gobierno/secretaria-de-produccion" element={<SecretariaDeProduccionPage />} />
          <Route path="/gobierno/juzgado-de-faltas" element={<JuzgadoDeFaltasPage />} />
          <Route path="/gobierno/intendencia/autoridad/:id" element={<AutoridadDetallePage />} />
          <Route path="/gobierno/intendencia/gabinete-municipal" element={<GabineteMunicipalPage />} />

          {/** SECCION GOBIERNO / DEPARTAMENTOS */}
          {/**SEC. GOBIERNO */}
          <Route path="/gobierno/secretaria-gobierno/asuntos-juridicos" element={<DirAsuntosJuridicosPage />} />
          <Route path="/gobierno/secretaria-gobierno/comunicacion-e-imagen-institucional" element={<DirComunicacionAndImagenInstitucionalPage />} />
          <Route path="/gobierno/secretaria-gobierno/cultura-y-educacion" element={<DirCulturaAndEducacionPage />} />
          <Route path="/gobierno/secretaria-gobierno/deportes-y-recreacion" element={<DirDeportesAndRecreacionPage />} />
          <Route path="/gobierno/secretaria-gobierno/desarrollo-e-integracion-regional" element={<DirDesarrolloAndIntegracionRegionalPage />} />
          <Route path="/gobierno/secretaria-gobierno/diseno-textil-reciclado-y-produccion-local" element={<DirDiseñoTextilRecicladoAndProduccionLocalPage />} />
          <Route path="/gobierno/secretaria-gobierno/juventud" element={<DirJuventudPage />} />
          <Route path="/gobierno/secretaria-gobierno/proteccion-civil" element={<DirProteccionCivilPage />} />
          <Route path="/gobierno/secretaria-gobierno/recursos-humanos" element={<DirRecursosHumanosPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte" element={<DirTransitoAndTransportePage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/centro-emision-licencias" element={<CentroEmisionLicenciasPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/centro-emision-licencias/escuela-manejo" element={<DirEscuelaManejoPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/centro-emision-licencias/escuela-manejo/turnero" element={<TurneroEscuelaManejoPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/centro-emision-licencias/escuela-manejo/turnero/admin" element={<TurneroEscuelaManejoAdminPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/transporte" element={<TransportePage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/registro-vehiculos" element={<RegistroVehiculosPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/registro-vehiculos/colectivo" element={<RegistroColectivoPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/registro-vehiculos/transporte-especializado" element={<RegistroTransporteEspecializadoPage />} />
          <Route path="/gobierno/secretaria-gobierno/transito-y-transporte/registro-vehiculos/admin" element={<RegistroVehiculosAdminPage />} />
          
          <Route path="/gobierno/secretaria-gobierno/parque-industrial" element={<ParqueIndustrialPage />} />
          <Route path="/gobierno/secretaria-gobierno/polo-academico" element={<PoloAcademicoPage />} />

          {/**SEC. HACIENDA */}
          <Route path="/gobierno/secretaria-hacienda/contabilidad-general" element={<DirContabilidadGeneralPage />} />
          <Route path="/gobierno/secretaria-hacienda/control-y-gestion" element={<DirControlAndGestionPage />} />
          <Route path="/gobierno/secretaria-hacienda/rentas-generales" element={<DirRentasGeneralesPage />} />

          {/**SEC. ACCION SOCIAL */}
          <Route path="/gobierno/secretaria-accion-social/accion-social" element={<DirAccionSocialPage />} />
          <Route path="/gobierno/secretaria-accion-social/adultos-mayores" element={<DirAdultosMayoresPage />} />
          <Route path="/gobierno/secretaria-accion-social/ninez-y-adolescencia" element={<DirNiñezAndAdolescenciaPage />} />
          <Route path="/gobierno/secretaria-accion-social/regularizacion-dominial-tierras" element={<DirRegularizacionDominialTierrasPage />} />
          <Route path="/gobierno/secretaria-accion-social/relaciones-comunidad" element={<RelacionesComunidadPage />} />

          <Route path="/gobierno/secretaria-accion-social/accion-social/dto-asistencia-social" element={<DtoAsistenciaSocial />} />
          <Route path="/gobierno/secretaria-accion-social/accion-social/centro-de-dia" element={<CentroDeDia />} />
          <Route path="/gobierno/secretaria-accion-social/accion-social/cic" element={<CIC />} />
          <Route path="/gobierno/secretaria-accion-social/accion-social/dto-ninez-y-adolescencia" element={<DtoNiñezAndAdolescencia />} />
          <Route path="/gobierno/secretaria-accion-social/accion-social/guarderias" element={<Guarderias />} />

          {/**SEC. OBRAS PUBLICAS */}
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/mantenimiento-y-servicios" element={<DirMantenimientoAndServiciosPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/obras-publicas" element={<DirObrasPublicasPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/planeamiento" element={<DirPlaneamientoPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/planeamiento/turnero" element={<TurneroPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/planeamiento/turnero/admin" element={<TurneroAdminPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/planta-asfaltica" element={<PlantaAsfalticaPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/planta-hormigon" element={<PlantaHormigonPage />} />
          
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/obras-publicas/dto-ejecucion-obras" element={<DtoEjecucionObrasPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/obras-publicas/dto-produccion-y-materiales" element={<DtoProduccionAndMaterialesPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/mantenimiento-y-servicios/dto-limpieza-y-servicios" element={<DtoLimpiezaAndServiciosPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/mantenimiento-y-servicios/dto-parquizacion-y-espacios-verdes" element={<DtoParquizacionAndEspaciosVerdesPage />} />
          <Route path="/gobierno/secretaria-de-obras-y-servicios-publicos/mantenimiento-y-servicios/dto-poda-y-arbolado" element={<DtoPodaAndArboladoPage />} />

          <Route path="/gobierno/secretaria-obras-publicas/mantenimiento-y-servicios" element={<DirMantenimientoAndServiciosPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/obras-publicas" element={<DirObrasPublicasPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/planeamiento" element={<DirPlaneamientoPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/planeamiento/turnero" element={<TurneroPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/planeamiento/turnero/admin" element={<TurneroAdminPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/planta-asfaltica" element={<PlantaAsfalticaPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/planta-hormigon" element={<PlantaHormigonPage />} />
          
          <Route path="/gobierno/secretaria-obras-publicas/obras-publicas/dto-ejecucion-obras" element={<DtoEjecucionObrasPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/obras-publicas/dto-produccion-y-materiales" element={<DtoProduccionAndMaterialesPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/mantenimiento-y-servicios/dto-limpieza-y-servicios" element={<DtoLimpiezaAndServiciosPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/mantenimiento-y-servicios/dto-parquizacion-y-espacios-verdes" element={<DtoParquizacionAndEspaciosVerdesPage />} />
          <Route path="/gobierno/secretaria-obras-publicas/mantenimiento-y-servicios/dto-poda-y-arbolado" element={<DtoPodaAndArboladoPage />} />

          {/**SEC. AMBIENTE */}
          <Route path="/gobierno/secretaria-de-ambiente/ambiente" element={<DirAmbientePage />} />
          <Route path="/gobierno/secretaria-de-ambiente/bromatologia-y-zoonosis" element={<DirBromatologiaAndZoonosisPage />} />
          <Route path="/gobierno/secretaria-de-ambiente/programas" element={<ProgramasPage />} />
          <Route path="/gobierno/secretaria-de-ambiente/observatorio-ambiental" element={<ObservatorioAmbientalPage />} />


          {/**SEC. PRODUCCION */}
          <Route path="/gobierno/secretaria-de-produccion/integracion-productiva" element={<DirIntegracionProductivaPage />} />
          <Route path="/gobierno/secretaria-de-produccion/produccion-y-desarrollo-sostenible" element={<DirProduccionAndDesarrolloSosteniblePage />} />

          {/* SECCIÓN CIUDADANO DIGITAL */}
          <Route path="/ciudadano-digital" element={<CiudadanoDigitalPage />} />
          <Route path='/ciudadano-digital/reclamos' element={<ReportarReclamoPage />} />
          <Route path='/ciudadano-digital/reclamos/admin' element={<AdminReclamosPage />} />
          <Route path='/ciudadano-digital/reclamos/admin/users' element={<AdminUsersPage />} />
          <Route path='/ciudadano-digital/reclamos/admin/categorias' element={<CategoriasPage />} />
          <Route path='/ciudadano-digital/reclamos/seguimiento' element={<SeguimientoPage />} />
          <Route path='/ciudadano-digital/reclamos/setup' element={<SetupPage />} />
          <Route path="/ciudadano-digital/preinscripcion-comercial" element={<PreinscripcionComercialPage />} />
          <Route path="/ciudadano-digital/preinscripcion-comercial/admin" element={<PreinscripcionComercialAdminPage />} />

          {/* Admin Content - editable pages CMS */}
          <Route path='/admin/contenido/:pageId' element={<ContenidoPage />} />
          <Route path='/admin/home' element={<HomeAdminPage />} />
          <Route path='/admin/licitaciones' element={<LicitacionesAdminPage />} />
          <Route path='/admin/uru-feedback' element={<UruFeedbackAdminPage />} />
          <Route path='/admin/accesos' element={<PanelAccessPage />} />
          {/* SECCIÓN GOBIERNO ABIERTO */}
          <Route path="/gobierno-abierto" element={<GobiernoAbiertoPage />} />
          <Route path="/gobierno-abierto/boletin-oficial" element={<BoletinOficialPage />} />
          <Route path="/gobierno-abierto/finanzas-publicas" element={<FinanzasPublicasPage />} />
          <Route path="/gobierno-abierto/tributos" element={<TributosPage />} />
          <Route path="/gobierno-abierto/licitaciones" element={<LicitacionesPage />} />
          <Route path="/gobierno-abierto/organigrama" element={<OrganigramaPage />} />
          <Route path='/gobierno-abierto/planta-personal' element={<PlantaPersonalPage />} />
          <Route path='/gobierno-abierto/escala-salarial' element={<EscalaSalarialPage />} />
          <Route path='/gobierno-abierto/balancetes-trimestrales' element={<BalancetesTrimestralesPage />} />
          <Route path='/gobierno-abierto/registro-audiencias' element={<AudienciasPage />} />
          <Route path='/guia-de-tramites' element={<GuiaDeTramitesPage />} />
          
          <Route path='/empleado-municipal' element={<EmpleadoMunicipalPage />} />


          {/* REGISTRO VEHICULOS - RUTA OCULTA (no aparece en navigationData) */}
          <Route path="/xcsda/login" element={<LoginVehiculos />} />
          <Route path="/xcsda" element={<RegistroVehiculosLayout />}>
            <Route index element={<HomeVehiculos />} />
            <Route path="colectivo" element={<RegistroColectivoVehiculos />} />
            <Route path="transporte-especializado" element={<RegistroEspecializadoVehiculos />} />
          </Route>

          {/* Ruta para manejar errores 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer /> {/* Footer integrado al final */}
      <UruChatbot />
    </div>
  )
}

export default App
