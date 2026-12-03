const PRODUCTOS_ANTIF = [
  {
    id: "antif-1",
    titulo: "Cajón pliométrico 30x40x50 cm",
    descripcion:
      "Fabricado en fenólico de eucalipto de 18 mm con refuerzos internos. Tres alturas en uno.",
    precio: 48000,
    imagen:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3dv4r4F3c5nVB1jnTTAT-VCIyBRm8gyjzsNiu-iYcPw&s=10",
  },
  {
    id: "antif-2",
    titulo: "Par de mancuernas hexagonales 10 kg",
    descripcion:
      "Recubiertas en caucho de alto impacto con agarre cromado antideslizante.",
    precio: 54000,
    imagen:
      "https://http2.mlstatic.com/D_NQ_NP_685511-MLA108647043107_032026-O.webp",
  },
  {
    id: "antif-3",
    titulo: "Pesa rusa de fundición 12 kg",
    descripcion:
      "Hierro fundido con base plana estable y asa ergonómica para balanceos y levantamientos.",
    precio: 36000,
    imagen:
      "https://acdn-us.mitiendanube.com/stores/889/452/products/rusa12-9d83d1f259c8ba45f817617492577556-1024-1024.webp",
  },
  {
    id: "antif-4",
    titulo: "Barra olímpica 20 kg (2.20 m)",
    descripcion:
      "Acero aleado con rulemanes de aguja y moleteado estándar para levantamiento olímpico y fuerza.",
    precio: 145000,
    imagen:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyThBVfr7Mv4cJ1m_wOObAS63h-XR_063HC6q3BYX_vw&s=10",
  },
  {
    id: "antif-5",
    titulo: "Par de discos olímpicos de caucho 20 kg",
    descripcion:
      "Discos olímpicos de caucho macizo de 50 mm aptos para caídas controladas.",
    precio: 92000,
    imagen:
      "https://acdn-us.mitiendanube.com/stores/966/664/products/qdis204-d9181a394664b9cdff17685875690403-480-0.webp",
  },
  {
    id: "antif-6",
    titulo: "Conjunto de 5 bandas elásticas de resistencia",
    descripcion:
      "Cinco niveles de tensión progresiva para movilidad, entrada en calor y fuerza.",
    precio: 24000,
    imagen:
      "https://acdn-us.mitiendanube.com/stores/006/281/009/products/01-fc9b71b4b379f6a70917627869532618-1024-1024.webp",
  },
  {
    id: "antif-7",
    titulo: "Colchoneta de entrenamiento alta densidad",
    descripcion:
      "Espuma de 15 mm antideslizante, lavable y fácil de enrollar para entrenar en casa.",
    precio: 29500,
    imagen:
      "https://acdn-us.mitiendanube.com/stores/004/187/840/products/colchonetas-booster-3e60303b12d4fa741517849132878615-480-0.webp",
  },
  {
    id: "antif-8",
    titulo: "Soga de saltar de velocidad",
    descripcion:
      "Cable de acero recubierto con rulemanes de giro rápido y mangos livianos.",
    precio: 16500,
    imagen:
      "https://http2.mlstatic.com/D_NQ_NP_840456-MLA95630356220_102025-O.webp",
  },
];

const CLAVE_CARRITO = "antif_carrito_v1";
const API_MAQUINAS_URL = "data/maquinas.json";

let carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
let productosTodos = [...PRODUCTOS_ANTIF];

function formatearPrecio(valor) {
  return "$" + Number(valor).toLocaleString("es-AR");
}

function guardarCarrito() {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  actualizarContadorCarrito();
}

function actualizarContadorCarrito() {
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  document.querySelectorAll(".contador-carrito").forEach((el) => {
    el.textContent = totalUnidades;
    el.setAttribute("aria-label", `${totalUnidades} productos en el carrito`);
  });
}

function mostrarAviso(texto) {
  let aviso = document.querySelector(".aviso");
  if (!aviso) {
    aviso = document.createElement("div");
    aviso.className = "aviso";
    aviso.setAttribute("role", "status");
    document.body.appendChild(aviso);
  }
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(aviso._timer);
  aviso._timer = setTimeout(() => aviso.classList.remove("visible"), 2400);
}

function agregarAlCarrito(producto) {
  const existente = carrito.find((item) => item.id === producto.id);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      titulo: producto.titulo,
      precio: producto.precio,
      imagen: producto.imagen,
      cantidad: 1,
    });
  }
  guardarCarrito();
  mostrarAviso(`Agregaste "${producto.titulo}" al carrito`);
}

function crearCardProducto(producto) {
  const article = document.createElement("article");
  article.className = "card";
  article.innerHTML = `
    <img src="${producto.imagen}" alt="${producto.titulo}" loading="lazy">
    <h3>${producto.titulo}</h3>
    <p class="descripcion-producto">${producto.descripcion}</p>
    <p class="precio">${formatearPrecio(producto.precio)}</p>
    <button class="boton" type="button">Agregar al carrito</button>
  `;
  article.querySelector("button").addEventListener("click", () => {
    agregarAlCarrito(producto);
  });
  return article;
}

function renderizarLista(contenedor, lista) {
  if (!contenedor) return;
  contenedor.innerHTML = "";
  if (!lista.length) {
    contenedor.innerHTML =
      '<p class="estado-vacio">No se encontraron productos.</p>';
    return;
  }
  lista.forEach((prod) => contenedor.appendChild(crearCardProducto(prod)));
}

async function obtenerMaquinasAPI() {
  const response = await fetch(API_MAQUINAS_URL);
  if (!response.ok) {
    throw new Error("No se pudo cargar el catálogo de máquinas");
  }
  return await response.json();
}

async function inicializarInicio() {
  const contenedorDestacados = document.getElementById("productos-destacados");
  if (!contenedorDestacados) return;

  try {
    const maquinas = await obtenerMaquinasAPI();
    const destacados = [
      PRODUCTOS_ANTIF[0],
      PRODUCTOS_ANTIF[1],
      maquinas[0],
      maquinas[1],
    ].filter(Boolean);
    renderizarLista(contenedorDestacados, destacados);
  } catch (error) {
    renderizarLista(contenedorDestacados, PRODUCTOS_ANTIF.slice(0, 4));
  }
}

async function inicializarCatalogo() {
  const contenedorPropios = document.getElementById("lista-productos");
  const contenedorApi = document.getElementById("lista-api");
  const estado = document.getElementById("estado-productos");
  const selectOrden = document.getElementById("orden-productos");

  if (!contenedorPropios) return;

  const mostrarPropios = (criterio = "default") => {
    const copia = [...PRODUCTOS_ANTIF];
    if (criterio === "menor") copia.sort((a, b) => a.precio - b.precio);
    if (criterio === "mayor") copia.sort((a, b) => b.precio - a.precio);
    if (criterio === "nombre")
      copia.sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
    renderizarLista(contenedorPropios, copia);
    if (estado)
      estado.textContent = `Mostrando ${copia.length} productos ANTIF`;
  };

  mostrarPropios();

  if (selectOrden) {
    selectOrden.addEventListener("change", (e) =>
      mostrarPropios(e.target.value),
    );
  }

  if (contenedorApi) {
    try {
      const maquinas = await obtenerMaquinasAPI();
      productosTodos = [...PRODUCTOS_ANTIF, ...maquinas];
      renderizarLista(contenedorApi, maquinas);
    } catch (error) {
      contenedorApi.innerHTML =
        '<p class="estado-vacio">No se pudieron cargar las máquinas de gimnasio en este momento.</p>';
    }
  }
}

function inicializarCarrito() {
  const contenedorItems = document.getElementById("items-carrito");
  if (!contenedorItems) return;

  const elUnidades = document.getElementById("unidades-carrito");
  const elSubtotal = document.getElementById("subtotal-carrito");
  const elTotal = document.getElementById("total-carrito");
  const btnVaciar = document.getElementById("vaciar-carrito");
  const btnFinalizar = document.getElementById("finalizar-compra");
  const msgCompra = document.getElementById("mensaje-compra");

  function renderizarCarrito() {
    contenedorItems.innerHTML = "";

    if (carrito.length === 0) {
      contenedorItems.innerHTML =
        '<p class="estado-vacio">Tu carrito está vacío. Explorá el catálogo para agregar productos.</p>';
      elUnidades.textContent = "0";
      elSubtotal.textContent = "$0";
      elTotal.textContent = "$0";
      return;
    }

    let totalUnidades = 0;
    let totalMonto = 0;

    carrito.forEach((item, index) => {
      const subtotalItem = item.precio * item.cantidad;
      totalUnidades += item.cantidad;
      totalMonto += subtotalItem;

      const fila = document.createElement("article");
      fila.className = "item-carrito";
      fila.innerHTML = `
        <img src="${item.imagen}" alt="${item.titulo}">
        <div>
          <h3>${item.titulo}</h3>
          <p class="precio">${formatearPrecio(item.precio)} c/u</p>
          <div class="controles-cantidad">
            <button type="button" class="btn-restar" aria-label="Restar una unidad de ${item.titulo}">−</button>
            <span class="cantidad">${item.cantidad}</span>
            <button type="button" class="btn-sumar" aria-label="Sumar una unidad de ${item.titulo}">+</button>
            <button type="button" class="eliminar-item">Eliminar</button>
          </div>
        </div>
        <p class="item-total">${formatearPrecio(subtotalItem)}</p>
      `;

      fila.querySelector(".btn-restar").addEventListener("click", () => {
        if (item.cantidad > 1) {
          item.cantidad -= 1;
        } else {
          carrito.splice(index, 1);
        }
        guardarCarrito();
        renderizarCarrito();
      });

      fila.querySelector(".btn-sumar").addEventListener("click", () => {
        item.cantidad += 1;
        guardarCarrito();
        renderizarCarrito();
      });

      fila.querySelector(".eliminar-item").addEventListener("click", () => {
        carrito.splice(index, 1);
        guardarCarrito();
        renderizarCarrito();
      });

      contenedorItems.appendChild(fila);
    });

    elUnidades.textContent = totalUnidades;
    elSubtotal.textContent = formatearPrecio(totalMonto);
    elTotal.textContent = formatearPrecio(totalMonto);
  }

  btnVaciar?.addEventListener("click", () => {
    if (carrito.length === 0) return;
    carrito = [];
    guardarCarrito();
    renderizarCarrito();
    msgCompra.textContent = "";
  });

  btnFinalizar?.addEventListener("click", () => {
    if (carrito.length === 0) {
      msgCompra.className = "mensaje error";
      msgCompra.textContent = "Agregá al menos un producto antes de finalizar.";
      return;
    }
    carrito = [];
    guardarCarrito();
    renderizarCarrito();
    msgCompra.className = "mensaje";
    msgCompra.textContent =
      "¡Pedido confirmado! Gracias por elegir ANTIF. Nos contactaremos a la brevedad.";
  });

  renderizarCarrito();
}

function inicializarFormulario() {
  const form = document.getElementById("form-contacto");
  if (!form) return;

  const nombre = document.getElementById("nombre");
  const email = document.getElementById("email");
  const mensaje = document.getElementById("mensaje");
  const errNombre = document.getElementById("error-nombre");
  const errEmail = document.getElementById("error-email");
  const errMensaje = document.getElementById("error-mensaje");
  const estado = document.getElementById("estado-formulario");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valido = true;

    errNombre.textContent = "";
    errEmail.textContent = "";
    errMensaje.textContent = "";
    [nombre, email, mensaje].forEach((c) =>
      c.classList.remove("campo-invalido"),
    );

    if (nombre.value.trim().length < 2) {
      errNombre.textContent = "Ingresá tu nombre (mínimo 2 caracteres).";
      nombre.classList.add("campo-invalido");
      valido = false;
    }

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email.value.trim())) {
      errEmail.textContent = "Ingresá un correo electrónico válido.";
      email.classList.add("campo-invalido");
      valido = false;
    }

    if (mensaje.value.trim().length < 10) {
      errMensaje.textContent = "Escribí un mensaje de al menos 10 caracteres.";
      mensaje.classList.add("campo-invalido");
      valido = false;
    }

    if (!valido) {
      estado.className = "mensaje error";
      estado.textContent = "Revisá los campos marcados antes de enviar.";
      return;
    }

    try {
      estado.className = "mensaje";
      estado.textContent = "Enviando consulta...";
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        estado.textContent =
          "¡Mensaje enviado con éxito! Te responderemos pronto.";
        form.reset();
      } else {
        throw new Error();
      }
    } catch {
      estado.className = "mensaje error";
      estado.textContent =
        "No se pudo enviar el mensaje. Intentá nuevamente más tarde.";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  actualizarContadorCarrito();
  inicializarInicio();
  inicializarCatalogo();
  inicializarCarrito();
  inicializarFormulario();
});
