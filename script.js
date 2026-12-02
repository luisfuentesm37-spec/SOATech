//  Utilidades 
const $ = id => document.getElementById(id);
const K_USUARIOS = 'soatech_usuarios';
const K_SESION = 'soatech_sesion';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const cop = n => '$' + Number(n).toLocaleString('es-CO');
const correoValido = v => /^\S+@\S+\.\S+$/.test(v);

// Placas colombianas: carro ABC123 | moto ABC12D
const reCarro = /^[A-Z]{3}\d{3}$/;
const reMoto = /^[A-Z]{3}\d{2}[A-Z]$/;

const DOCS = [['soat', 'SOAT', 'estadoSoat'], ['tecno', 'Tecnomecánica', 'estadoTecno']];

let correo = null;   // usuario con sesión activa
let datos = null;    // { vehiculos: [], gastos: [] } del usuario

const guardarDatos = () => guardar('soatech_datos_' + correo, datos);

function celda(tr, texto) {
    const td = document.createElement('td');
    td.textContent = texto;
    tr.appendChild(td);
    return td;
}

function filaVacia(tbody, columnas, mensaje) {
    tbody.innerHTML = '';
    const tr = document.createElement('tr');
    celda(tr, mensaje).colSpan = columnas;
    tbody.appendChild(tr);
}

function botonEliminar(accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-peligro';
    b.textContent = 'Eliminar';
    b.addEventListener('click', accion);
    return b;
}



let editandoVehiculoIdx = null;
let editandoGastoIdx = null;


function botonEditar(accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-editar';
    b.textContent = 'Editar';
    b.addEventListener('click', accion);
    return b;
}

function asegurarBotonCancelar(form, onCancelar) {
    let btnCancel = form.querySelector('.btn-cancelar-edicion');
    if (!btnCancel) {
        btnCancel = document.createElement('button');
        btnCancel.type = 'button';
        btnCancel.className = 'btn-cancelar-edicion';
        btnCancel.textContent = 'Cancelar';
        btnCancel.style.cssText =
            'margin-left:8px;background:rgba(255,255,255,0.75);border:1px solid rgba(15,59,120,0.25);color:#0f3b78;border-radius:10px;padding:10px 16px;font-family:inherit;font-weight:700;cursor:pointer;';
        form.querySelector('button[type="submit"]').insertAdjacentElement('afterend', btnCancel);
    }
    btnCancel.hidden = false;
    btnCancel.onclick = onCancelar;
    return btnCancel;
}

function ocultarBotonCancelar(form) {
    const btnCancel = form.querySelector('.btn-cancelar-edicion');
    if (btnCancel) btnCancel.hidden = true;
}

function botonEditar(accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-editar';
    b.textContent = 'Editar';
    b.addEventListener('click', accion);
    return b;
}

function asegurarBotonCancelar(form, onCancelar) {
    let btnCancel = form.querySelector('.btn-cancelar-edicion');
    if (!btnCancel) {
        btnCancel = document.createElement('button');
        btnCancel.type = 'button';
        btnCancel.className = 'btn-cancelar-edicion';
        btnCancel.textContent = 'Cancelar';
        btnCancel.style.cssText =
            'margin-left:8px;background:rgba(255,255,255,0.7);border:1px solid rgba(15,59,120,0.25);color:#0f3b78;border-radius:10px;padding:10px 16px;font-family:inherit;font-weight:700;cursor:pointer;';
        form.querySelector('button[type="submit"]').insertAdjacentElement('afterend', btnCancel);
    }
    btnCancel.hidden = false;
    btnCancel.onclick = onCancelar;
    return btnCancel;
}

function ocultarBotonCancelar(form) {
    const btnCancel = form.querySelector('.btn-cancelar-edicion');
    if (btnCancel) btnCancel.hidden = true;
}

function aviso(titulo, texto) {
    $('modalTitulo').textContent = titulo;
    $('modalTexto').textContent = texto;
    $('modal').classList.add('abierto');
    $('modal').setAttribute('aria-hidden', 'false');
}

function cerrarModal() {
    $('modal').classList.remove('abierto');
    $('modal').setAttribute('aria-hidden', 'true');
}

$('cerrarModal').addEventListener('click', cerrarModal);
$('modal').addEventListener('click', e => { if (e.target === $('modal')) cerrarModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarModal(); });

// Login / Crear cuenta
let modo = 'login';

function setModo(m) {
    modo = m;
    $('campoNombre').hidden = m === 'login';
    $('btnAcceso').textContent = m === 'login' ? 'Iniciar sesión' : 'Crear cuenta';
    $('tabLogin').classList.toggle('activa', m === 'login');
    $('tabRegistro').classList.toggle('activa', m === 'registro');
    $('aClave').autocomplete = m === 'login' ? 'current-password' : 'new-password';
    $('errAcceso').textContent = '';
}

$('tabLogin').addEventListener('click', () => setModo('login'));
$('tabRegistro').addEventListener('click', () => setModo('registro'));

// Prototipo: las cuentas se guardan en el navegador. localstorage

$('formAcceso').addEventListener('submit', e => {
    e.preventDefault();
    const nombre = $('aNombre').value.trim();
    const c = $('aCorreo').value.trim().toLowerCase();
    const clave = $('aClave').value;
    const usuarios = leer(K_USUARIOS, {});
    const error = m => { $('errAcceso').textContent = m; };

    if (!correoValido(c)) return error('Ingresa un correo válido.');
    if (clave.length < 6) return error('La contraseña debe tener mínimo 6 caracteres.');

    if (modo === 'registro') {
        if (!nombre) return error('Ingresa tu nombre completo.');
        if (usuarios[c]) return error('Ese correo ya está registrado. Inicia sesión.');
        usuarios[c] = { nombre, clave };
        guardar(K_USUARIOS, usuarios);
    } else if (!usuarios[c] || usuarios[c].clave !== clave) {
        return error('Correo o contraseña incorrectos.');
    }

    e.target.reset();
    $('errAcceso').textContent = '';
    entrar(c);
});


let observadorScroll = null;

function activarTransicionesScroll() {
    if (observadorScroll) observadorScroll.disconnect();

    const elementos = document.querySelectorAll('main section, .servicio');
    elementos.forEach(el => {
        el.classList.add('revelar');
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) {
            el.classList.add('visible');
        } else {
            el.classList.remove('visible');
        }
    });

    observadorScroll = new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
                observadorScroll.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    elementos.forEach(el => {
        if (!el.classList.contains('visible')) {
            observadorScroll.observe(el);
        }
    });
}



function mostrar(privado) {
    ['vistaPublica', 'menuPublico'].forEach(i => { $(i).hidden = privado; });
    ['vistaPrivada', 'menuPrivado'].forEach(i => { $(i).hidden = !privado; });
    activarTransicionesScroll();
}

function entrar(c) {
    correo = c;
    datos = leer('soatech_datos_' + c, { vehiculos: [], gastos: [] });
    sessionStorage.setItem(K_SESION, c);
    $('saludo').textContent = 'Hola, ' + leer(K_USUARIOS, {})[c].nombre + '. Administra tus vehículos, documentos y gastos.';
    mostrar(true);
    renderTodo();
    window.scrollTo(0, 0);
}

$('btnSalir').addEventListener('click', () => {
    sessionStorage.removeItem(K_SESION);
    correo = null;
    datos = null;
    mostrar(false);
    window.scrollTo(0, 0);
});

//  Contacto 
$('formContacto').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('cNombre').value.trim();
    const c = $('cCorreo').value.trim();
    const m = $('cMensaje').value.trim();

    if (!n || !m || !correoValido(c)) {
        $('errContacto').textContent = 'Completa todos los campos con un correo válido.';
        return;
    }
    $('errContacto').textContent = '';
    aviso('¡Gracias, ' + n + '!', 'Recibimos tu mensaje y te responderemos pronto.');
    e.target.reset();
});

//  Vehículos 
$('placa').addEventListener('input', e => {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
});

function cancelarEdicionVehiculo() {
    editandoVehiculoIdx = null;
    $('formVehiculo').reset();
    $('errVehiculo').textContent = '';
    $('formVehiculo').querySelector('button[type="submit"]').textContent = 'Registrar vehículo';
    ocultarBotonCancelar($('formVehiculo'));
}

function iniciarEdicionVehiculo(indice) {
    if (!correo || !datos) return;
    const v = datos.vehiculos[indice];
    if (!v) return;

    editandoVehiculoIdx = indice;
    $('placa').value = v.placa;
    $('marca').value = v.marca;
    $('modelo').value = v.modelo;
    $('anio').value = v.anio;
    $('tipo').value = v.tipo;
    $('errVehiculo').textContent = '';

    $('formVehiculo').querySelector('button[type="submit"]').textContent = 'Guardar cambios';
    asegurarBotonCancelar($('formVehiculo'), cancelarEdicionVehiculo);
    $('vehiculo').scrollIntoView({ behavior: 'smooth' });
}

$('formVehiculo').addEventListener('submit', e => {
    e.preventDefault();
    if (!correo || !datos) return;

    const placa = $('placa').value;
    const marca = $('marca').value.trim();
    const modelo = $('modelo').value.trim();
    const anio = Number($('anio').value);
    const tipo = $('tipo').value;
    const error = m => { $('errVehiculo').textContent = m; };

    if (!reCarro.test(placa) && !reMoto.test(placa)) return error('Ingresa una placa válida (ej: ABC123 o ABC12D).');
    if (!marca || !modelo) return error('Completa la marca y el modelo.');
    if (!(anio >= 1950 && anio <= new Date().getFullYear() + 1)) return error('Ingresa un año válido.');
    if (!tipo) return error('Selecciona el tipo de vehículo.');

    const placaDuplicada = datos.vehiculos.some((v, idx) => v.placa === placa && idx !== editandoVehiculoIdx);
    if (placaDuplicada) return error('Esa placa ya está registrada.');

    error('');

    if (editandoVehiculoIdx !== null) {
        const anterior = datos.vehiculos[editandoVehiculoIdx];
        const placaAnterior = anterior.placa;
        datos.vehiculos[editandoVehiculoIdx] = {
            ...anterior,
            placa, marca, modelo, anio, tipo
        };
        if (placaAnterior !== placa) {
            datos.gastos.forEach(g => {
                if (g.placa === placaAnterior) g.placa = placa;
            });
        }
        cancelarEdicionVehiculo();
    } else {
        datos.vehiculos.push({ placa, marca, modelo, anio, tipo, soat: '', tecno: '' });
        e.target.reset();
    }

    guardarDatos();
    renderTodo();
});

function renderVehiculos() {
    const tb = $('listaVehiculos');
    if (!datos.vehiculos.length) return filaVacia(tb, 6, 'No hay vehículos registrados.');
    tb.innerHTML = '';
    datos.vehiculos.forEach((v, idx) => {
        const tr = document.createElement('tr');
        [v.placa, v.marca, v.modelo, v.anio, v.tipo].forEach(t => celda(tr, t));
        const tdAcciones = celda(tr, '');
        tdAcciones.appendChild(botonEditar(() => iniciarEdicionVehiculo(idx)));
        tdAcciones.appendChild(botonEliminar(() => {
            if (!confirm('¿Eliminar ' + v.placa + ' y todos sus gastos?')) return;
            datos.vehiculos = datos.vehiculos.filter(x => x !== v);
            datos.gastos = datos.gastos.filter(g => g.placa !== v.placa);
            if (editandoVehiculoIdx === idx) cancelarEdicionVehiculo();
            guardarDatos();
            renderTodo();
        }));
        tb.appendChild(tr);
    });
}

function llenarSelects() {
    document.querySelectorAll('.selVeh').forEach(s => {
        const actual = s.value;
        s.innerHTML = '';
        s.add(new Option('Seleccionar vehículo', ''));
        datos.vehiculos.forEach(v => s.add(new Option(`${v.placa} - ${v.marca} ${v.modelo}`, v.placa)));
        s.value = actual;
        if (!s.value) s.selectedIndex = 0;
    });
}

//  Documentos (SOAT y tecnomecánica) 
function estado(fecha) {
    if (!fecha) return ['Fecha de vencimiento no registrada.', ''];
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const d = Math.round((new Date(fecha + 'T00:00:00') - hoy) / 86400000);
    if (d < 0) return [`Vencido hace ${-d} día(s) (${fecha}).`, 'vencido'];
    if (d === 0) return ['Vence hoy. ¡Renuévalo ya!', 'alerta'];
    if (d <= 30) return [`Vence en ${d} día(s) (${fecha}). ¡Renueva pronto!`, 'alerta'];
    return [`Vigente hasta ${fecha} (${d} días).`, 'vigente'];
}

const vehiculoDoc = () => datos.vehiculos.find(v => v.placa === $('docVehiculo').value);

function renderDocs() {
    const v = vehiculoDoc();
    DOCS.forEach(([k, , id]) => {
        const [texto, clase] = estado(v && v[k]);
        $(id).textContent = v ? texto : 'Selecciona un vehículo para ver su estado.';
        $(id).className = v ? clase : '';
    });
}

$('docVehiculo').addEventListener('change', renderDocs);

[['formSoat', 'fechaSoat', 'soat'], ['formTecno', 'fechaTecno', 'tecno']].forEach(([form, input, clave]) => {
    $(form).addEventListener('submit', e => {
        e.preventDefault();
        const v = vehiculoDoc();
        if (!v) return aviso('Elige un vehículo', 'Selecciona un vehículo registrado para guardar sus fechas.');
        v[clave] = $(input).value;
        guardarDatos();
        renderDocs();
        renderAlertas();
        e.target.reset();
    });
});

function renderAlertas() {
    const ul = $('listaAlertas');
    ul.innerHTML = '';
    datos.vehiculos.forEach(v => DOCS.forEach(([k, nombre]) => {
        const [texto, clase] = estado(v[k]);
        if (clase === 'alerta' || clase === 'vencido') {
            const li = document.createElement('li');
            li.className = clase;
            li.textContent = `${v.placa} · ${nombre}: ${texto}`;
            ul.appendChild(li);
        }
    }));
    if (!ul.children.length) {
        const li = document.createElement('li');
        li.textContent = 'Sin alertas de vencimiento por ahora.';
        ul.appendChild(li);
    }
}

//  Gastos e historial 
function cancelarEdicionGasto() {
    editandoGastoIdx = null;
    $('formGastos').reset();
    $('errGasto').textContent = '';
    $('formGastos').querySelector('button[type="submit"]').textContent = 'Registrar gasto';
    ocultarBotonCancelar($('formGastos'));
}

function iniciarEdicionGasto(gastoObjeto) {
    if (!correo || !datos) return;
    const indiceReal = datos.gastos.indexOf(gastoObjeto);
    if (indiceReal === -1) return;

    editandoGastoIdx = indiceReal;
    $('gVehiculo').value = gastoObjeto.placa;
    $('categoria').value = gastoObjeto.categoria;
    $('descripcion').value = gastoObjeto.descripcion;
    $('valor').value = gastoObjeto.valor;
    $('fechaGasto').value = gastoObjeto.fecha;
    $('errGasto').textContent = '';

    $('formGastos').querySelector('button[type="submit"]').textContent = 'Guardar cambios';
    asegurarBotonCancelar($('formGastos'), cancelarEdicionGasto);
    $('gastos').scrollIntoView({ behavior: 'smooth' });
}

$('formGastos').addEventListener('submit', e => {
    e.preventDefault();
    if (!correo || !datos) return;

    const placa = $('gVehiculo').value;
    const categoria = $('categoria').value;
    const descripcion = $('descripcion').value.trim();
    const valor = Number($('valor').value);
    const fecha = $('fechaGasto').value;

    if (!placa || !categoria || !descripcion || !(valor > 0) || !fecha) {
        $('errGasto').textContent = 'Completa todos los campos. El valor debe ser mayor a 0.';
        return;
    }

    $('errGasto').textContent = '';
    const nuevoGasto = { placa, categoria, descripcion, valor, fecha };

    if (editandoGastoIdx !== null) {
        datos.gastos[editandoGastoIdx] = nuevoGasto;
        cancelarEdicionGasto();
    } else {
        datos.gastos.push(nuevoGasto);
        e.target.reset();
    }

    guardarDatos();
    renderHistorial();
});

function renderHistorial() {
    const tb = $('listaGastos');
    const gastos = [...datos.gastos].sort((a, b) => b.fecha.localeCompare(a.fecha));
    if (!gastos.length) {
        filaVacia(tb, 6, 'No hay gastos registrados.');
    } else {
        tb.innerHTML = '';
        gastos.forEach(g => {
            const tr = document.createElement('tr');
            [g.fecha, g.placa, g.categoria, g.descripcion, cop(g.valor)].forEach(t => celda(tr, t));
            const tdAcciones = celda(tr, '');
            tdAcciones.appendChild(botonEditar(() => iniciarEdicionGasto(g)));
            tdAcciones.appendChild(botonEliminar(() => {
                datos.gastos = datos.gastos.filter(x => x !== g);
                if (editandoGastoIdx !== null && !datos.gastos[editandoGastoIdx]) {
                    cancelarEdicionGasto();
                }
                guardarDatos();
                renderHistorial();
            }));
            tb.appendChild(tr);
        });
    }
    $('totalGastos').textContent = datos.gastos.reduce((s, g) => s + g.valor, 0).toLocaleString('es-CO');
}

//  Inicio 
function renderTodo() {
    renderVehiculos();
    llenarSelects();
    renderDocs();
    renderHistorial();
    renderAlertas();
}

$('year').textContent = new Date().getFullYear();
setModo('login');

const sesion = sessionStorage.getItem(K_SESION);
if (sesion && leer(K_USUARIOS, {})[sesion]) {
    entrar(sesion);
} else {
    activarTransicionesScroll();
}