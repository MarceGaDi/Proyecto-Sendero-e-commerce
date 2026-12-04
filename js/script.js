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
  if (!contador) return;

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
    enCarrito.cantidad++;
  } else {
    const producto = catalogo.find(p => p.id === id);
    carrito.push({ ...producto, cantidad: 1 });
  }
  guardarCarrito(carrito);
}

// ===== PÁGINA DE PRODUCTOS =====
const listaProductos = document.getElementById('product-list');


if (listaProductos) {
  fetch('https://6b13433dfcefbeb981f3cde1.mockapi.io/api/v1/productos')
    .then(respuesta => {
      if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
      }
      return respuesta.json();
    })
    .then(productos => {
      catalogo = productos.map(producto => ({
        ...producto,
        id: Number(producto.id)
      }));

      mostrarProductos(catalogo);
    })
    .catch(error => {
      console.error('No se pudieron cargar los productos:', error);
      listaProductos.innerHTML = '<p>No se pudieron cargar los productos.</p>';
    });

  listaProductos.addEventListener('click', evento => {
    if (evento.target.classList.contains('product-button')) {
      const id = Number(evento.target.getAttribute('data-id'));
      agregarAlCarrito(id);
    }
  });
}

function mostrarProductos(productos) {
  for (const producto of productos) {
    const card = document.createElement('article');
    card.className = 'product-card';  

    card.innerHTML = `
      <img src="${producto.imagen}" alt="${producto.titulo}" loading="lazy" class="product-img">
      <div class="product-content">
        <span class="product-category">${producto.categoria}</span>
        <h4 class="product-title">${producto.titulo}</h4>
        <p class="product-price">$${producto.precio}</p>
        <button type="button" class="product-button" data-id="${producto.id}">Agregar al carrito</button>
      </div>
    `;
    listaProductos.appendChild(card);
  }
}

// ===== PÁGINA DEL CARRITO =====
const contenedorCarrito = document.getElementById('cart-items');

if (contenedorCarrito) {
  mostrarCarrito();

  contenedorCarrito.addEventListener('click', evento => {
    const boton = evento.target;
    const id = Number(boton.getAttribute('data-id'));   

    if (boton.className === 'btn-sumar')    cambiarCantidad(id, 1);   
    if (boton.className === 'btn-restar')   cambiarCantidad(id, -1);  
    if (boton.className === 'btn-eliminar') eliminarDelCarrito(id);   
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
        <td>$${item.precio}</td>
        <td>
          <button type="button" class="btn-restar" data-id="${item.id}">−</button>
          ${item.cantidad}
          <button type="button" class="btn-sumar" data-id="${item.id}">+</button>
        </td>
        <td>$${subtotal}</td>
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
  totalTexto.textContent = `Total: $${total}`;
  botonComprar.hidden = false;
}

function cambiarCantidad(id, cambio) {
  const carrito = obtenerCarrito();
  const item = carrito.find(p => p.id === id);
  item.cantidad += cambio;

  if (item.cantidad <= 0) {
    eliminarDelCarrito(id);
    return;
  }
  guardarCarrito(carrito);
  mostrarCarrito();
}

function eliminarDelCarrito(id) {                                
  const carrito = obtenerCarrito();
  const nuevoCarrito = [];

  for (const item of carrito) {
    if (item.id !== id) {
      nuevoCarrito.push(item);   // copia todos menos el que se elimina
    }
  }
  guardarCarrito(nuevoCarrito);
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

  const confirmado = confirm(`¿Confirmás la compra de ${unidades} producto(s) por $${total}?`);
  if (!confirmado) return;

  guardarCarrito([]);
  mostrarCarrito();
  contenedorCarrito.innerHTML = '<p>¡Gracias por tu compra! Te vamos a contactar para coordinar el envío.</p>';
}

// ===== FORMULARIO DE CONTACTO =====
const formulario = document.getElementById('contact-form');

if (formulario) {
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();   // frena el envío automático: lo hacemos nosotros

    const campoNombre  = document.getElementById('name');
    const campoEmail   = document.getElementById('email');
    const campoMensaje = document.getElementById('message');
    const aviso        = document.getElementById('form-message');

    const nombre  = campoNombre.value;
    const email   = campoEmail.value;
    const mensaje = campoMensaje.value;

    // 1. VALIDAR
    let error = '';
    if (nombre === '' || email === '' || mensaje === '') {
      error = 'Completá todos los campos.';
    } else if (!email.includes('@') || !email.includes('.')) {
      error = 'El e-mail no tiene un formato válido.';
    }

    if (error !== '') {
      aviso.className = 'form-message error';
      aviso.textContent = error;
      return;   // hay error: cortamos acá, no se envía nada
    }

    // 2. ENVIAR a Formspree con fetch
    aviso.className = 'form-message';
    aviso.textContent = 'Enviando...';

    fetch(formulario.action, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ name: nombre, email: email, message: mensaje })
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }
        // 3. TODO BIEN: vamos a la página de gracias
        sessionStorage.setItem('nombreContacto', nombre);   // guarda el nombre para la otra página
        location.href = './pages/gracias.html';            // nos lleva a la página de gracias
      })
      .catch(error => {
        console.error('Error al enviar el formulario:', error);
        aviso.className = 'form-message error';
        aviso.textContent = 'No se pudo enviar el mensaje. Probá de nuevo en un rato.';
      });
  });
}

// ===== PÁGINA DE GRACIAS =====
const nombreGracias = document.getElementById('thanks-name');

if (nombreGracias) {   // solo corre en gracias.html
  const nombre = sessionStorage.getItem('nombreContacto');
  if (nombre) {
    nombreGracias.textContent = ', ' + nombre;
  }
}

// Al cargar cualquier página, mostrar cuántos hay en el carrito
actualizarContador();