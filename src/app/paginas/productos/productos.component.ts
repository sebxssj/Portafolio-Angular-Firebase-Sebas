import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../servicios/productos.service';
import { Producto, CategoriaProducto } from '../modelos/producto.model';
// Importación de la librería de EmailJS [cite: 149]
import emailjs from 'emailjs-com';

// Definición del enum de estados antes del componente [cite: 56, 57]
enum EstadoFormulario {
  Creando = 'CREANDO',
  Editando = 'EDITANDO',
  Inactivo = 'INACTIVO'
}

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.css']
})
export class ProductosComponent implements OnInit {
  // Variable de estado que controla el flujo [cite: 71, 73]
  estado: EstadoFormulario = EstadoFormulario.Inactivo;
  productos: Producto[] = [];
  producto: Producto = this.productoVacio();
  categorias = Object.values(CategoriaProducto);

  constructor(private productosService: ProductosService) {}

  ngOnInit(): void {
    this.resetFormulario(); // Inicializa en modo creación [cite: 79]
    this.cargarProductos();
  }

  productoVacio(): Producto {
    return {
      nombre: '',
      descripcion: '',
      precio: 0,
      categoria: CategoriaProducto.Electronica,
      fechaCreacion: new Date().toISOString()
    };
  }

  // PASO 4: Método para resetear el formulario y volver al estado inicial [cite: 81, 89]
  resetFormulario() {
    this.producto = this.productoVacio();
    this.estado = EstadoFormulario.Creando; // Vuelve a modo creación [cite: 90]
  }

  async cargarProductos() {
    this.productos = await this.productosService.obtenerProductos();
  }

  // PASO 6: Lógica de guardado basada en el estado [cite: 99, 100]
  async guardarProducto() {
    if (this.estado === EstadoFormulario.Inactivo) {
      window.alert('No hay ninguna operación activa.'); 
      return;
    }

    const confirmar = this.estado === EstadoFormulario.Editando
      ? window.confirm('¿Deseas ACTUALIZAR este producto?')
      : window.confirm('¿Deseas GUARDAR este producto?'); 

    if (!confirmar) return;

    try {
      if (this.estado === EstadoFormulario.Creando) {
        await this.productosService.crearProducto(this.producto);
        window.alert('Producto guardado correctamente'); 
        this.enviarCorreo(this.producto, 'Registro'); // Integración API Correo [cite: 172]
      } 
      else if (this.estado === EstadoFormulario.Editando && this.producto.id) {
        await this.productosService.actualizarProducto(this.producto.id, this.producto);
        window.alert('Producto actualizado correctamente');
        this.enviarCorreo(this.producto, 'Actualización'); 
      }

      this.estado = EstadoFormulario.Inactivo; 
      this.resetFormulario(); 
      this.cargarProductos();
    } catch (error) {
      console.error("Error al procesar la solicitud", error);
    }
  }

  // PASO 5: Cambiar estado al editar [cite: 96, 97]
  editarProducto(prod: Producto) {
    this.producto = { ...prod };
    this.estado = EstadoFormulario.Editando;
  }

  async eliminarProducto(id?: string) {
    if (!id) return;
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      await this.productosService.eliminarProducto(id);
      this.cargarProductos();
    }
  }

  // PASO 7: Cancelar devuelve el sistema a un estado seguro [cite: 121, 123]
  cancelar() {
    if (this.estado === EstadoFormulario.Inactivo) return;
    this.resetFormulario();
  }

  // PASO 8.3: Integración de EmailJS [cite: 150]
enviarCorreo(producto: Producto, accion: string) {
  emailjs.send(
    'service_i2j8fyx', 
    'template_05ryx5d',
    {
      nombre: producto.nombre,
      precio: producto.precio,
      categoria: producto.categoria,
      accion: accion
    },
    'RUs8L1fHonZeafFA4'
  ).then((result) => {
     console.log('✅ ¡Enviado!', result.text);
  }, (error) => {
     // Esto imprimirá el error real (ej. "recaptha_required" o "invalid_service_id")
     console.error('❌ ERROR DETALLADO:', error.text); 
  });
}

  // PASO 9: Contacto por WhatsApp [cite: 178]
  contactarPorWhatsapp(producto: Producto) {
    const mensaje = `Producto: ${producto.nombre}\nPrecio: ${producto.precio}\nCategoría: ${producto.categoria}`;
    const url = `https://wa.me/524492849438?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  }

  // PASO 10: Redes Sociales [cite: 195, 201]
  compartirFacebook(producto: Producto) {
    const texto = `Producto ${producto.nombre} disponible por ${producto.precio}`; 
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(texto)}`, '_blank'); 
  }

  compartirTwitter(producto: Producto) {
    const texto = `Producto ${producto.nombre} disponible por ${producto.precio}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(texto)}`, '_blank');
  }
}
