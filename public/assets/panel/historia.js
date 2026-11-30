// Panel · "Tu historia" (30/11/2026, punto 11 de Jacobo: opcional, se sube desde el panel). Párrafo + foto en la portada.
import { fotoWebp } from '/assets/admin-catalogo.js';

export function montarHistoria({ sb, toast, negocio }) {
  const $ = (s) => document.querySelector(s);
  const f = $('#form-historia');
  if (!f) return { cargar() {} };
  let foto = null, fotoNueva = null;
  const cuenta = () => { $('#h-cuenta').textContent = `${$('#h-texto').value.length} / 500`; };
  const pintarFoto = (src) => {
    $('#h-vista').hidden = !src;
    if (src) $('#h-vista').src = src;
    $('#h-quitar').hidden = !src;
    $('#h-foto-txt').textContent = src ? 'Cambiar foto' : 'Subir foto';
  };
  $('#h-texto').addEventListener('input', cuenta);
  $('#h-archivo').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { fotoNueva = await fotoWebp(file); pintarFoto(URL.createObjectURL(fotoNueva)); } catch (err) { toast(err.message); }
  });
  // Quitar la foto también cuenta como cambio sin guardar (aviso "No olvides guardar")
  $('#h-quitar').addEventListener('click', () => {
    foto = null; fotoNueva = null; pintarFoto(null);
    $('#h-texto').dispatchEvent(new Event('change', { bubbles: true }));
  });

  async function cargar() {
    const n = negocio();
    if (!n) return;
    f.setAttribute('aria-busy', 'true');
    const { data, error } = await sb.rpc('panel_historia', { p_negocio: n.id });
    f.removeAttribute('aria-busy');
    if (error || !data) return;
    $('#h-texto').value = data.texto || '';
    cuenta();
    foto = data.foto || null; fotoNueva = null;
    pintarFoto(foto);
  }

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const n = negocio();
    if (!n) return;
    let url = foto;
    if (fotoNueva) {
      const ruta = `${n.id}/${crypto.randomUUID()}.webp`;
      const { error: errFoto } = await sb.storage.from('fotos').upload(ruta, fotoNueva, { contentType: 'image/webp' });
      if (errFoto) { toast('No se subió la foto: ' + errFoto.message); return; }
      url = sb.storage.from('fotos').getPublicUrl(ruta).data.publicUrl;
    }
    const texto = $('#h-texto').value.trim();
    const { error } = await sb.rpc('fijar_historia', { p_negocio: n.id, p_texto: texto, p_foto: texto ? url : null });
    if (error) { toast('No se guardó: ' + error.message); return; }
    foto = texto ? url : null; fotoNueva = null;
    toast(texto ? 'Historia guardada: ya sale en tu portal' : 'Historia quitada del portal');
  });
  return { cargar };
}
