// ===== DATOS =====
let catalogo = [];   // acá se guardan los productos cuando llegan del JSON

// ===== CARRITO: leer y guardar en localStorage =====
function obtenerCarrito() {
  return JSON.parse(localStorage.getItem('carrito')) || [];
}

function guardarCarrito(carrito) {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  actualizarContador();
}

// ===== CONTADOR DEL 🛒 =====
function actualizarContador() {
  const contador = document.getElementById('contador-carrito');
  if (!contador) return;           // si en esta página no hay contador, no hace nada

  let total = 0;
  for (const item of obtenerCarrito()) {
    total += item.cantidad;
  }
  contador.textContent = total;
}

// ===== AGREGAR UN PRODUCTO =====
function agregarAlCarrito(id) {
  const carrito = obtenerCarrito();
  const enCarrito = carrito.find(item => item.id === id);

  if (enCarrito) {
    enCarrito.cantidad++;                         // ya estaba: suma uno
  } else {
    const producto = catalogo.find(p => p.id === id);
    carrito.push({ ...producto, cantidad: 1 });   // nuevo: lo agrega con cantidad 1
  }
  guardarCarrito(carrito);
}

// ===== PÁGINA DE PRODUCTOS =====
const listaProductos = document.getElementById('product-list');

if (listaProductos) {   // solo corre si estamos en la página que tiene productos
  fetch('./productos.json')
    .then(respuesta => respuesta.json())
    .then(productos => {
      catalogo = productos;
      mostrarProductos(productos);
    })
    .catch(error => {
      console.error('No se pudieron cargar los productos:', error);
      listaProductos.innerHTML = '<p>No se pudieron cargar los productos.</p>';
    });

  // Un solo "oído" para todos los botones de la lista
  listaProductos.addEventListener('click', evento => {
    if (evento.target.classList.contains('product-button')) {
      const boton = evento.target;
      agregarAlCarrito(Number(boton.dataset.id));

      boton.textContent = '¡Agregado! ✓';
      setTimeout(() => { boton.textContent = 'Agregar al carrito'; }, 1000);
    }
  });
}

function mostrarProductos(productos) {
  for (const producto of productos) {
    const card = document.createElement('article');
    card.classList.add('product-card');

    card.innerHTML = `
      <img src="${producto.imagen}" alt="${producto.titulo}" loading="lazy" class="product-img">
      <div class="product-content">
        <span class="product-category">${producto.categoria}</span>
        <h4 class="product-title">${producto.titulo}</h4>
        <p class="product-price">$${producto.precio.toLocaleString('es-AR')}</p>
        <button type="button" class="product-button" data-id="${producto.id}">Agregar al carrito</button>
      </div>
    `;
    listaProductos.appendChild(card);
  }
}

// ===== PÁGINA DEL CARRITO =====
const contenedorCarrito = document.getElementById('cart-items');

if (contenedorCarrito) {   // solo corre en carrito.html
  mostrarCarrito();

  // Delegación: un solo oído para todos los botones de la tabla
  contenedorCarrito.addEventListener('click', evento => {
    const boton = evento.target;
    const id = Number(boton.dataset.id);

    if (boton.classList.contains('btn-sumar'))    cambiarCantidad(id, 1);
    if (boton.classList.contains('btn-restar'))   cambiarCantidad(id, -1);
    if (boton.classList.contains('btn-eliminar')) eliminarDelCarrito(id);
  });

  document.getElementById('checkout-button').addEventListener('click', finalizarCompra);
}

function mostrarCarrito() {
  const carrito = obtenerCarrito();
  const botonComprar = document.getElementById('checkout-button');
  const totalTexto = document.getElementById('cart-total');

  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = '<p>Tu carrito está vacío. <a href="../index.html#product">Ver productos</a></p>';
    totalTexto.textContent = '';
    botonComprar.hidden = true;
    return;
  }

  let filas = '';
  let total = 0;

  for (const item of carrito) {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    filas += `
      <tr>
        <td>${item.titulo}</td>
        <td>$${item.precio.toLocaleString('es-AR')}</td>
        <td>
          <button type="button" class="btn-restar" data-id="${item.id}" aria-label="Restar uno">−</button>
          ${item.cantidad}
          <button type="button" class="btn-sumar" data-id="${item.id}" aria-label="Sumar uno">+</button>
        </td>
        <td>$${subtotal.toLocaleString('es-AR')}</td>
        <td><button type="button" class="btn-eliminar" data-id="${item.id}">Eliminar</button></td>
      </tr>
    `;
  }

  contenedorCarrito.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr>
      </thead>
      <tbody>${filas}</tbody>
    </table>
  `;
  totalTexto.textContent = `Total: $${total.toLocaleString('es-AR')}`;
  botonComprar.hidden = false;
}

function cambiarCantidad(id, cambio) {
  const carrito = obtenerCarrito();
  const item = carrito.find(p => p.id === id);
  item.cantidad += cambio;

  if (item.cantidad <= 0) {        // si llega a 0, se elimina
    eliminarDelCarrito(id);
    return;
  }
  guardarCarrito(carrito);
  mostrarCarrito();
}

function eliminarDelCarrito(id) {
  const carrito = obtenerCarrito().filter(item => item.id !== id);
  guardarCarrito(carrito);
  mostrarCarrito();
}

function finalizarCompra() {
  const carrito = obtenerCarrito();
  let total = 0;
  let unidades = 0;
  for (const item of carrito) {
    total += item.precio * item.cantidad;
    unidades += item.cantidad;
  }

  const confirmado = confirm(`¿Confirmás la compra de ${unidades} producto(s) por $${total.toLocaleString('es-AR')}?`);
  if (!confirmado) return;

  localStorage.removeItem('carrito');
  mostrarCarrito();
  contenedorCarrito.innerHTML = '<p>¡Gracias por tu compra! Te vamos a contactar para coordinar el envío.</p>';
}

// Al cargar cualquier página, mostrar cuántos hay en el carrito
actualizarContador();