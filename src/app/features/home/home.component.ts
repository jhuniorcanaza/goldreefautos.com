import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { VehicleService } from '../../core/services/vehicle.service';
import { CarouselService } from '../../core/services/carousel.service';
import { VehicleCardComponent } from '../../shared/components/vehicle-card/vehicle-card.component';
import { CarouselSlide } from '../../core/models/carousel.model';
import { CommonModule } from '@angular/common';
import { COMPANY_CONTACT, WHATSAPP_MESSAGES, openWhatsAppDirect, buildWhatsAppUrl } from '../../core/constants/company-contact.constant';
import { SoldShowcaseData } from '../../core/models/sold-showcase.model';

const DEFAULT_HERO_SLIDES: CarouselSlide[] = [
  {
    id: 1,
    image: '/hero-vehicles-banner.jpg',
    badge: 'Exclusividad & Potencia',
    title: 'Autos, Motos y Maquinaria Pesada en un Solo Lugar',
    description: 'Encuentra tu próximo vehículo premium o equipo de alto rendimiento con garantía, certificación y entrega inmediata.',
    link: '/catalogo',
    alineacion: 'izquierda'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=1000',
    badge: 'Pasión en Dos Ruedas',
    title: 'Siente la adrenalina en su máxima expresión',
    description: 'Motocicletas deportivas, urbanas y de aventura seleccionadas con los más altos estándares de rendimiento y seguridad.',
    link: '/catalogo',
    alineacion: 'izquierda'
  },
  {
    id: 3,
    image: '/maquinaria_pesada.png',
    badge: 'Maquinaria de Alto Poder',
    title: 'Soluciones robustas para tu negocio o industria',
    description: 'Excavadoras, grúas y tractores de potencia garantizada para impulsar la productividad de tus grandes obras.',
    link: '/catalogo',
    alineacion: 'izquierda'
  }
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, FormsModule, VehicleCardComponent, CommonModule],
  styles: [`
    @keyframes featuredSlideRight {
      0% { transform: translateX(60px); opacity: 0; }
      40% { opacity: 1; }
      100% { transform: translateX(0); opacity: 1; }
    }
    .featured-card-animate {
      animation: featuredSlideRight 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
  `],
  template: `
    <div class="fade-in bg-white text-slate-900 overflow-x-clip">
      
      <!-- 1. HERO CAROUSEL (Conserva Azul Marino) -->
      <section class="relative bg-[#0B172A] text-white overflow-hidden h-[500px] sm:h-[580px] lg:h-[calc(100vh-80px)] lg:min-h-[600px] w-full">
        
        @if (loadingSlides()) {
          <div class="absolute inset-0 flex items-center justify-center bg-[#0B172A]/60 z-30">
            <span class="animate-spin h-8 w-8 border-3 border-blue-500 border-t-transparent rounded-full"></span>
          </div>
        }

        <!-- Floating CTA de Captación Rápida (Solo Tablet/Desktop para no tapar el banner en celular) -->
        <div class="hidden md:block absolute top-6 right-6 z-20">
          <button (click)="scrollToSellSection()" type="button"
                  class="group flex items-center gap-3 rounded-2xl bg-[#0B172A]/85 hover:bg-[#0B172A] backdrop-blur-md border border-emerald-500/40 hover:border-emerald-400 p-2.5 pr-4 shadow-2xl shadow-black/70 hover:shadow-emerald-500/20 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 cursor-pointer text-left">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30 text-lg group-hover:rotate-6 transition-transform">
              🚗💰
            </span>
            <div>
              <div class="flex items-center gap-1.5">
                <span class="text-[10px] font-black uppercase tracking-wider text-emerald-400">Tasación Inmediata</span>
                <span class="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              </div>
              <p class="text-sm font-extrabold text-white group-hover:text-emerald-300 transition-colors leading-tight">
                ¿Quieres vender tu auto?
              </p>
              <span class="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                Véndelo con nosotros aquí
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-emerald-400 group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </span>
            </div>
          </button>
        </div>

        <!-- Slides Wrapper -->
        @for (slide of slides(); track slide.id) {
          <div class="absolute inset-0 transition-opacity duration-700 ease-in-out z-0"
               [class.opacity-100]="activeSlide() === $index"
               [class.opacity-0]="activeSlide() !== $index"
               [class.pointer-events-none]="activeSlide() !== $index">
            
            <img [src]="slide.image" class="h-full w-full object-cover" [alt]="slide.title" />
            
            <!-- Degradado azul marino elegante en la base -->
            <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A]/90 via-[#0B172A]/35 to-[#0B172A]/15"></div>
            
            <!-- Slide Content Box -->
            <div class="absolute inset-x-0 bottom-0 z-10 pb-12 sm:pb-14">
              <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full flex"
                   [class.justify-start]="!slide.alineacion || slide.alineacion === 'izquierda'"
                   [class.justify-center]="slide.alineacion === 'centro'"
                   [class.justify-end]="slide.alineacion === 'derecho'">
                
                <div class="w-full sm:max-w-lg bg-[#0B172A]/75 backdrop-blur-md border border-white/15 p-5 sm:p-6 rounded-2xl shadow-xl transition-all duration-500"
                     [class.text-left]="!slide.alineacion || slide.alineacion === 'izquierda'"
                     [class.text-center]="slide.alineacion === 'centro'"
                     [class.text-right]="slide.alineacion === 'derecho'"
                     [class.translate-y-0]="activeSlide() === $index"
                     [class.opacity-100]="activeSlide() === $index"
                     [class.translate-y-3]="activeSlide() !== $index"
                     [class.opacity-0]="activeSlide() !== $index">
                  
                  <!-- Badge -->
                  <div class="flex"
                       [class.justify-start]="!slide.alineacion || slide.alineacion === 'izquierda'"
                       [class.justify-center]="slide.alineacion === 'centro'"
                       [class.justify-end]="slide.alineacion === 'derecho'">
                    <span class="inline-flex items-center gap-1.5 rounded-md bg-blue-600/90 px-3 py-1 text-xs font-bold text-white uppercase tracking-wider shadow-sm">
                      {{ slide.badge }}
                    </span>
                  </div>

                  <!-- Title -->
                  <h1 class="mt-2.5 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
                    {{ slide.title }}
                  </h1>

                  <!-- Description -->
                  <p class="mt-2 text-sm text-slate-200 leading-relaxed font-normal line-clamp-3 sm:line-clamp-2">
                    {{ slide.description }}
                  </p>

                  <!-- Actions inside slide -->
                  <div class="mt-4 flex flex-wrap items-center gap-2.5"
                       [class.justify-start]="!slide.alineacion || slide.alineacion === 'izquierda'"
                       [class.justify-center]="slide.alineacion === 'centro'"
                       [class.justify-end]="slide.alineacion === 'derecho'">
                    <a [routerLink]="slide.link || '/catalogo'"
                       class="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors">
                      Ver Catálogo
                    </a>
                    <button (click)="scrollToSellSection()" type="button"
                            class="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-emerald-600/90 border border-white/25 hover:border-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition-all cursor-pointer">
                      <span>Vender mi Auto</span>
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      </svg>
                    </button>
                  </div>

                </div>
              </div>
            </div>
            
          </div>
        }

        <!-- Carousel Indicators -->
        @if (slides().length > 1) {
          <div class="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2 p-1.5 rounded-full bg-[#0B172A]/60 backdrop-blur-sm border border-white/15">
            @for (slide of slides(); track slide.id) {
              <button (click)="setSlide($index)" 
                      class="h-2 rounded-full transition-all duration-300 focus:outline-none cursor-pointer"
                      [class.w-7]="activeSlide() === $index"
                      [class.bg-blue-500]="activeSlide() === $index"
                      [class.w-2]="activeSlide() !== $index"
                      [class.bg-white/40]="activeSlide() !== $index"
                      aria-label="Cambiar diapositiva">
              </button>
            }
          </div>
        }

        <!-- Carousel Navigation Arrows -->
        @if (slides().length > 1) {
          <button (click)="prevSlide()" class="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-xl bg-[#0B172A]/50 hover:bg-[#0B172A]/80 backdrop-blur-sm border border-white/15 text-white focus:outline-none hidden sm:flex items-center justify-center transition-colors cursor-pointer" aria-label="Anterior">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button (click)="nextSlide()" class="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-xl bg-[#0B172A]/50 hover:bg-[#0B172A]/80 backdrop-blur-sm border border-white/15 text-white focus:outline-none hidden sm:flex items-center justify-center transition-colors cursor-pointer" aria-label="Siguiente">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        }

      </section>

      <!-- 2. CATEGORY NAVIGATION GRID (Fondo Blanco Limpio) -->
      <section class="relative bg-white py-14 sm:py-20 overflow-hidden">
        <div class="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-600/20 uppercase tracking-wider">
              Explora por Categorías
            </span>
            <h2 class="font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl mt-3">¿Qué estás buscando hoy?</h2>
            <p class="mt-3 text-base text-slate-600">Explora nuestro stock completo segmentado por tipo de vehículo</p>
          </div>

          <div class="mt-10 sm:mt-12 grid grid-cols-1 gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          
            <!-- 1. Autos y Camionetas -->
            <a routerLink="/catalogo/autos"
               class="group relative flex h-60 sm:h-72 flex-col justify-end overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B172A] p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div class="absolute inset-0 z-0">
                <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=600" 
                     class="h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105" alt="Categoría Autos y Camionetas" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A] via-[#0B172A]/40 to-transparent"></div>
              </div>
              <div class="relative z-10 text-white">
                <span class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-blue-300 mb-1">Combustión & Familiar</span>
                <h3 class="font-heading text-2xl font-bold">Autos y Camionetas</h3>
                <p class="mt-1 text-sm text-slate-200">Sedanes, SUV, Pick-ups y vehículos familiares seleccionados.</p>
              </div>
            </a>

            <!-- 2. Autos de Gama Alta -->
            <a routerLink="/catalogo/gama-alta"
               class="group relative flex h-60 sm:h-72 flex-col justify-end overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B172A] p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-amber-500/40">
              <div class="absolute inset-0 z-0">
                <img src="/categories/gama-alta.jpg" 
                     class="h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105" alt="Categoría Autos de Gama Alta" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A] via-[#0B172A]/45 to-transparent"></div>
              </div>
              <div class="relative z-10 text-white">
                <span class="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 backdrop-blur-sm px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-300 border border-amber-400/30 mb-1.5">
                  ⭐ Exclusivos & Deportivos
                </span>
                <h3 class="font-heading text-2xl font-bold text-white flex items-center gap-2">
                  Autos de Gama Alta
                </h3>
                <p class="mt-1 text-sm text-slate-200">Marcas premium, coupés de lujo, deportivos y superautos.</p>
              </div>
            </a>

            <!-- 3. Autos Eléctricos -->
            <a routerLink="/catalogo/autos-electricos"
               class="group relative flex h-60 sm:h-72 flex-col justify-end overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B172A] p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div class="absolute inset-0 z-0">
                <img src="https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=600" 
                     class="h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105" alt="Categoría Autos Eléctricos" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A] via-[#0B172A]/40 to-transparent"></div>
              </div>
              <div class="relative z-10 text-white">
                <span class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">Cero Emisiones</span>
                <h3 class="font-heading text-2xl font-bold flex items-center gap-2">
                  Autos Eléctricos
                  <span class="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                </h3>
                <p class="mt-1 text-sm text-slate-200">Vehículos 100% eléctricos, híbridos y de tecnología limpia.</p>
              </div>
            </a>

            <!-- 4. Motocicletas -->
            <a routerLink="/catalogo/motos"
               class="group relative flex h-60 sm:h-72 flex-col justify-end overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B172A] p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div class="absolute inset-0 z-0">
                <img src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=600" 
                     class="h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105" alt="Categoría Motos" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A] via-[#0B172A]/40 to-transparent"></div>
              </div>
              <div class="relative z-10 text-white">
                <span class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-blue-300 mb-1">Dos Ruedas</span>
                <h3 class="font-heading text-2xl font-bold">Motocicletas</h3>
                <p class="mt-1 text-sm text-slate-200">Deportivas, doble propósito, urbanas y eléctricas.</p>
              </div>
            </a>

            <!-- 5. Transporte Pesado -->
            <a routerLink="/catalogo/transporte-pesado"
               class="group relative flex h-60 sm:h-72 flex-col justify-end overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B172A] p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div class="absolute inset-0 z-0">
                <img src="/categories/transporte-pesado.jpg" 
                     class="h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105" alt="Categoría Transporte Pesado" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A] via-[#0B172A]/40 to-transparent"></div>
              </div>
              <div class="relative z-10 text-white">
                <span class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-blue-300 mb-1">Logística & Carga</span>
                <h3 class="font-heading text-2xl font-bold">Transporte Pesado</h3>
                <p class="mt-1 text-sm text-slate-200">Camiones de carga, tractocamiones, volquetas y chasis.</p>
              </div>
            </a>

            <!-- 6. Servicio de Taller y Repuestos (BenziMotor) -->
            <a routerLink="/taller-postventa"
               class="group relative flex h-60 sm:h-72 flex-col justify-end overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B172A] p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-amber-500/40">
              <div class="absolute inset-0 z-0">
                <img src="/categories/taller-postventa.jpg" 
                     class="h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105" alt="BenziMotor Taller y Repuestos" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A] via-[#0B172A]/45 to-transparent"></div>
              </div>
              <div class="relative z-10 text-white">
                <span class="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 backdrop-blur-sm px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-300 border border-amber-400/30 mb-1.5">
                  🔧 BenziMotor
                </span>
                <h3 class="font-heading text-2xl font-bold text-white flex items-center justify-between gap-2">
                  <span>Taller & Repuestos</span>
                  <span class="text-xs bg-amber-400 text-slate-950 font-bold px-3 py-1 rounded-full shrink-0">Cotizar</span>
                </h3>
                <p class="mt-1 text-sm text-slate-200">Venta de repuestos para vehículos y servicio técnico especializado.</p>
              </div>
            </a>

          </div>
        </div>
      </section>

      <!-- 3. FEATURED VEHICLES SLIDESHOW CAROUSEL (Fondo Blanco / Gris Muy Suave) -->
      <section class="relative bg-slate-50/70 py-14 sm:py-20 border-t border-slate-200/70 overflow-hidden">
        <div class="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col sm:flex-row items-start sm:items-end justify-between border-b border-slate-200 pb-5 gap-4">
            <div>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-600/20 uppercase tracking-wider">
                Modelos Recomendados
              </span>
              <h2 class="font-heading text-3xl font-extrabold tracking-tight text-slate-900 mt-2">Vehículos Destacados</h2>
              <p class="mt-1 text-base text-slate-600">Nuestras recomendaciones exclusivas para ti esta semana</p>
            </div>
            <a routerLink="/catalogo" class="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">
              Ver catálogo completo
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          <!-- Slideshow Carousel Container -->
          <div class="mt-8 sm:mt-10 relative flex justify-center items-center w-full sm:px-10">
            
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
              @for (item of visibleFeaturedVehicles(); track item.trackKey) {
                <div class="w-full featured-card-animate"
                     [style.animation-delay]="($index * 0.1) + 's'"
                     [class.hidden]="$index > 0"
                     [class.sm:block]="$index === 1"
                     [class.lg:block]="$index >= 2">
                  <app-vehicle-card [vehicle]="item.vehicle"></app-vehicle-card>
                </div>
              } @empty {
                <div class="col-span-full py-12 text-center text-slate-500 text-base">
                  Cargando recomendaciones premium...
                </div>
              }
            </div>

            <!-- Navigation Buttons (Desktop/Tablet) -->
            @if (featuredVehicles().length > 1) {
              <button (click)="prevFeaturedSlide()" 
                      class="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white text-slate-800 shadow-lg border border-slate-200 hover:bg-slate-50 focus:outline-none items-center justify-center transition-all cursor-pointer"
                      aria-label="Anterior destacado">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button (click)="nextFeaturedSlide()" 
                      class="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white text-slate-800 shadow-lg border border-slate-200 hover:bg-slate-50 focus:outline-none items-center justify-center transition-all cursor-pointer"
                      aria-label="Siguiente destacado">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            }

          </div>

          <!-- Mobile Prev/Next + Dots Indicators -->
          @if (featuredVehicles().length > 1) {
            <div class="mt-7 flex items-center justify-center gap-4">
              <button (click)="prevFeaturedSlide()"
                      class="sm:hidden p-2.5 rounded-xl bg-white text-slate-800 shadow-sm border border-slate-200 active:scale-95"
                      aria-label="Anterior vehículo">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <div class="flex justify-center gap-2">
                @for (vehicle of featuredVehicles(); track vehicle.id) {
                  <button (click)="setFeaturedSlide($index)" 
                          class="h-2 rounded-full transition-all duration-300 focus:outline-none cursor-pointer"
                          [class.w-7]="activeFeaturedSlide() === $index"
                          [class.bg-blue-600]="activeFeaturedSlide() === $index"
                          [class.w-2]="activeFeaturedSlide() !== $index"
                          [class.bg-slate-300]="activeFeaturedSlide() !== $index"
                          aria-label="Ir al destacado">
                  </button>
                }
              </div>

              <button (click)="nextFeaturedSlide()"
                      class="sm:hidden p-2.5 rounded-xl bg-white text-slate-800 shadow-sm border border-slate-200 active:scale-95"
                      aria-label="Siguiente vehículo">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          }

        </div>
      </section>

      <!-- 4. TRUST & SOLD VEHICLES SHOWCASE (Fondo Blanco Limpio) -->
      <section class="relative bg-white text-slate-900 py-14 sm:py-20 overflow-hidden border-t border-slate-200/70">
        <div class="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <!-- Header de Sección -->
          <div class="text-center max-w-3xl mx-auto space-y-3">
            <span class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-emerald-700 border border-emerald-200">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Resultados Verificados · Concesionaria Oficial
            </span>

            <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              Más de <span class="text-emerald-600">+{{ totalSoldCount() }} Vehículos</span> Vendidos y Entregados
            </h2>

            <p class="text-base sm:text-lg text-slate-600 leading-relaxed">
              Transparencia legal, tasación justa y la mayor velocidad de venta. Descubre por qué cientos de familias e inversionistas confían en nuestra gestión comercial.
            </p>
          </div>

          <!-- 4 Métricas de Impacto -->
          <div class="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-xs hover:border-emerald-300 transition-colors">
              <div class="flex items-center justify-between">
                <span class="text-3xl sm:text-4xl font-black text-emerald-600 tracking-tight">
                  +{{ totalSoldCount() }}
                </span>
                <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 text-xl">
                  🚗
                </span>
              </div>
              <h3 class="mt-3 text-sm font-bold text-slate-900 uppercase tracking-wider">Unidades Entregadas</h3>
              <p class="mt-1 text-sm text-slate-600">100% transferencias notariales concluidas y clientes satisfechos.</p>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-xs hover:border-blue-300 transition-colors">
              <div class="flex items-center justify-between">
                <span class="text-3xl sm:text-4xl font-black text-blue-600 tracking-tight">
                  100%
                </span>
                <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700 text-xl">
                  🛡️
                </span>
              </div>
              <h3 class="mt-3 text-sm font-bold text-slate-900 uppercase tracking-wider">Seguridad Legal</h3>
              <p class="mt-1 text-sm text-slate-600">Cero prendas, gravámenes ni multas pendientes garantizados.</p>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-xs hover:border-amber-300 transition-colors">
              <div class="flex items-center justify-between">
                <span class="text-3xl sm:text-4xl font-black text-amber-600 tracking-tight">
                  48h
                </span>
                <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 text-xl">
                  ⚡
                </span>
              </div>
              <h3 class="mt-3 text-sm font-bold text-slate-900 uppercase tracking-wider">Promedio de Cierre</h3>
              <p class="mt-1 text-sm text-slate-600">Máxima liquidez y rotación comercial de autos en consignación.</p>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-xs hover:border-purple-300 transition-colors">
              <div class="flex items-center justify-between">
                <span class="text-3xl sm:text-4xl font-black text-purple-600 tracking-tight">
                  4.9★
                </span>
                <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700 text-xl">
                  ⭐
                </span>
              </div>
              <h3 class="mt-3 text-sm font-bold text-slate-900 uppercase tracking-wider">Calificación Cliente</h3>
              <p class="mt-1 text-sm text-slate-600">Evaluaciones 5 estrellas por trato directo y cumplimiento.</p>
            </div>

          </div>

          <!-- Galería Visual de Vehículos Vendidos -->
          <div class="mt-12 sm:mt-14">
            <div class="flex items-center justify-between pb-4 border-b border-slate-200 gap-3">
              <div>
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 flex flex-wrap items-center gap-2">
                  <span>Galería de Entregas Recientes</span>
                  <span class="rounded-full bg-emerald-100 text-emerald-700 text-xs px-2.5 py-0.5 font-bold">Verificadas</span>
                </h3>
                <p class="text-sm text-slate-500 mt-0.5">Vehículos recientemente entregados a sus nuevos propietarios</p>
              </div>

              @if (soldVehicles().length > 3) {
                <div class="flex items-center gap-2 shrink-0">
                  <button (click)="prevSoldSlide()" 
                          class="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors cursor-pointer"
                          title="Anterior entrega" aria-label="Anterior entrega">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button (click)="nextSoldSlide()" 
                          class="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors cursor-pointer"
                          title="Siguiente entrega" aria-label="Siguiente entrega">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              }
            </div>

            <!-- Grid de Tarjetas de Entregas -->
            <div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              @for (item of visibleSoldVehicles(); track item.id) {
                <div class="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-emerald-400 hover:shadow-xl hover:-translate-y-1">
                  
                  <!-- Imagen con Sello de Vendido -->
                  <div class="relative h-56 w-full overflow-hidden bg-slate-100">
                    <img [src]="item.imagenPrincipal" [alt]="item.nombre" 
                         class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                    
                    <div class="absolute top-3 right-3">
                      <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-black uppercase tracking-wider text-white shadow-md">
                        <svg class="h-3.5 w-3.5 fill-current" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                        </svg>
                        Vendido & Entregado
                      </span>
                    </div>

                    @if (item.tiempoVenta) {
                      <div class="absolute bottom-3 left-3">
                        <span class="inline-flex items-center gap-1 rounded-lg bg-slate-950/75 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-amber-300 border border-white/15">
                          ⚡ {{ item.tiempoVenta }}
                        </span>
                      </div>
                    }
                  </div>

                  <!-- Contenido de la Tarjeta -->
                  <div class="p-5 space-y-3">
                    <div>
                      <h4 class="font-heading text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                        {{ item.nombre }}
                      </h4>
                      <div class="flex items-center gap-2 text-sm text-slate-500 mt-1">
                        <span>📅 {{ item.anio }}</span>
                        <span>•</span>
                        <span>📍 {{ item.ubicacion || 'Cumbayá, Ecuador' }}</span>
                      </div>
                    </div>

                    @if (item.testimonio) {
                      <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-sm text-slate-700 italic leading-relaxed">
                        “{{ item.testimonio }}”
                      </div>
                    }

                    <div class="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm">
                      <span class="text-slate-500 font-medium">Transacción Concluida</span>
                      <span class="font-bold text-emerald-600 flex items-center gap-1.5">
                        <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
                        Verificado 100%
                      </span>
                    </div>
                  </div>

                </div>
              }
            </div>

            <!-- Dots Indicator -->
            @if (soldVehicles().length > 3) {
              <div class="mt-6 flex justify-center gap-2">
                @for (v of soldVehicles(); track v.id) {
                  <button (click)="setSoldSlide($index)" 
                          class="h-2 rounded-full transition-all duration-300 focus:outline-none cursor-pointer"
                          [class.w-7]="activeSoldIndex() === $index"
                          [class.bg-emerald-600]="activeSoldIndex() === $index"
                          [class.w-2]="activeSoldIndex() !== $index"
                          [class.bg-slate-300]="activeSoldIndex() !== $index"
                          aria-label="Ver entrega">
                  </button>
                }
              </div>
            }

          </div>

        </div>
      </section>

      <!-- 5. SELL YOUR CAR (Fondo Blanco/Claro Elegante y Legible) -->
      <section id="vende-tu-vehiculo" class="relative overflow-hidden bg-slate-50 py-14 sm:py-20 text-slate-900 border-t border-slate-200 scroll-mt-20 transition-all duration-500">
        <div class="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            <!-- Left Column: Copy & Value Proposition -->
            <div class="lg:col-span-7 space-y-5">
              <span class="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800 border border-emerald-200">
                <span class="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Consignación & Compra Directa
              </span>

              <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
                ¿Estás pensando vender tu vehículo usado? <span class="text-emerald-600">Véndelo con nosotros.</span>
              </h2>

              <p class="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Obtén la mejor cotización con tasación inmediata, máxima seguridad legal y la rapidez que mereces. Olvídate de lidiar con desconocidos, riesgos de estafas o trámites engorrosos.
              </p>

              <!-- 4 Value Pillars Grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div class="flex items-start gap-3 rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 text-lg">⚡</span>
                  <div>
                    <h4 class="text-sm font-bold text-slate-900 uppercase tracking-wide">Tasación Justa & Rápida</h4>
                    <p class="text-sm text-slate-600 mt-0.5">Evaluamos tu auto según el valor real de mercado.</p>
                  </div>
                </div>

                <div class="flex items-start gap-3 rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 text-lg">🛡️</span>
                  <div>
                    <h4 class="text-sm font-bold text-slate-900 uppercase tracking-wide">Seguridad Total 100%</h4>
                    <p class="text-sm text-slate-600 mt-0.5">Cero riesgos de estafas o cheques sin fondos.</p>
                  </div>
                </div>

                <div class="flex items-start gap-3 rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 text-lg">📢</span>
                  <div>
                    <h4 class="text-sm font-bold text-slate-900 uppercase tracking-wide">Máxima Exposición</h4>
                    <p class="text-sm text-slate-600 mt-0.5">Miles de compradores calificados en todo el país.</p>
                  </div>
                </div>

                <div class="flex items-start gap-3 rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700 text-lg">💵</span>
                  <div>
                    <h4 class="text-sm font-bold text-slate-900 uppercase tracking-wide">Pago o Consignación</h4>
                    <p class="text-sm text-slate-600 mt-0.5">Compra inmediata de tu unidad o consignación flexible.</p>
                  </div>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 pt-3">
                <a [href]="getWhatsAppSellLink()" target="_blank"
                   class="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-6 py-4 text-sm sm:text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition-all cursor-pointer">
                  <svg class="h-5 w-5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                  </svg>
                  Vender por WhatsApp Directo
                </a>

                <button (click)="openSellModal()" type="button"
                        class="inline-flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 px-6 py-4 text-sm sm:text-base font-bold text-slate-800 shadow-xs transition-all cursor-pointer">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Llenar Ficha de Tasación
                </button>
              </div>
            </div>

            <!-- Right Column: Quick Sell Card Form -->
            <div class="lg:col-span-5">
              <div class="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl">
                <div class="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h3 class="text-xl font-bold text-slate-900">Tasación Rápida</h3>
                    <p class="text-sm text-slate-500">Recibe una estimación en menos de 24 horas</p>
                  </div>
                  <span class="flex h-9 px-3 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-extrabold text-xs">
                    GRATIS
                  </span>
                </div>

                <form (submit)="onQuickAppraisalSubmit($event)" class="mt-6 space-y-4">
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-700">Marca y Modelo *</label>
                    <input type="text" [(ngModel)]="sellVehicle" name="quickVehicle" required placeholder="Ej. Toyota Hilux o Suzuki Swift"
                           class="mt-1.5 w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-emerald-500" />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-700">Año *</label>
                      <input type="number" [(ngModel)]="sellYear" name="quickYear" required placeholder="Ej. 2021"
                             class="mt-1.5 w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-emerald-500" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-700">Kilometraje *</label>
                      <input type="text" [(ngModel)]="sellKm" name="quickKm" required placeholder="Ej. 35,000 km"
                             class="mt-1.5 w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-emerald-500" />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-700">Tu WhatsApp de Contacto *</label>
                    <input type="tel" [(ngModel)]="sellPhone" name="quickPhone" required placeholder="Ej. +593 98 684 7543"
                           class="mt-1.5 w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-base sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-emerald-500" />
                  </div>

                  <button type="submit" 
                          class="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-emerald-600/25 transition-all cursor-pointer">
                    Solicitar Cotización de Venta →
                  </button>
                  <p class="text-xs text-center text-slate-500">Sin compromiso · Trato directo con la concesionaria</p>
                </form>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>

    <!-- Modal de Tasación Completa -->
    @if (isSellModalOpen()) {
      <div (click)="closeSellModal()"
           class="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
        <div (click)="$event.stopPropagation()"
             class="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 my-auto">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-600">Vende Seguro</span>
              <h3 class="text-xl font-bold text-slate-900">Ficha de Tasación de Vehículo Usado</h3>
            </div>
            <button (click)="closeSellModal()" type="button" class="rounded-full p-2 text-slate-400 hover:bg-slate-100 cursor-pointer" aria-label="Cerrar">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form (submit)="onModalAppraisalSubmit($event)" class="mt-4 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase">Tu Nombre *</label>
                <input type="text" [(ngModel)]="modalName" name="mName" required placeholder="Nombre completo"
                       class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase">WhatsApp / Teléfono *</label>
                <input type="tel" [(ngModel)]="modalPhone" name="mPhone" required placeholder="+593 98 684 7543"
                       class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase">Marca y Modelo *</label>
                <input type="text" [(ngModel)]="modalVehicle" name="mVehicle" required placeholder="Ej. Toyota RAV4"
                       class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase">Año *</label>
                <input type="number" [(ngModel)]="modalYear" name="mYear" required placeholder="Ej. 2022"
                       class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase">Kilometraje *</label>
                <input type="text" [(ngModel)]="modalKm" name="mKm" required placeholder="Ej. 42,000 km"
                       class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase">Precio Pretendido (USD)</label>
                <input type="text" [(ngModel)]="modalPrice" name="mPrice" placeholder="Ej. 25,000 USD"
                       class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase">Detalles adicionales (Estado, mantenimientos, ciudad)</label>
              <textarea [(ngModel)]="modalNotes" name="mNotes" rows="2" placeholder="Ej. Único dueño, papeles al día, matriculado en Quito..."
                        class="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500"></textarea>
            </div>

            <div class="pt-2 flex gap-3">
              <button type="button" (click)="closeSellModal()"
                      class="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                Cancelar
              </button>
              <button type="submit"
                      class="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/30 cursor-pointer">
                Enviar a Tasador →
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly vehicleService = inject(VehicleService);
  private readonly carouselService = inject(CarouselService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  // Carousel Signals
  protected readonly slides = signal<CarouselSlide[]>(DEFAULT_HERO_SLIDES);
  protected readonly activeSlide = signal(0);
  protected readonly loadingSlides = signal(false);
  private carouselIntervalId: any = null;

  // Featured Vehicles Carousel Signals
  protected readonly activeFeaturedSlide = signal(0);
  private featuredIntervalId: any = null;

  // Featured Vehicles
  protected readonly featuredVehicles = computed(() =>
    this.vehicleService.vehicles().filter(v => v.destacado)
  );

  protected readonly visibleFeaturedVehicles = computed(() => {
    const list = this.featuredVehicles();
    if (list.length === 0) return [];

    const index = this.activeFeaturedSlide();
    const count = list.length;

    const items = count <= 4 ? list : [
      list[index % count],
      list[(index + 1) % count],
      list[(index + 2) % count],
      list[(index + 3) % count]
    ];

    return items.map((v, i) => ({ vehicle: v, trackKey: `${index}-${i}` }));
  });

  // Sold Vehicles Showcase Signals
  protected readonly soldData = signal<SoldShowcaseData | null>(null);
  protected readonly activeSoldIndex = signal(0);
  private soldIntervalId: any = null;

  protected readonly totalSoldCount = computed(() => this.soldData()?.totalSold || 28);
  protected readonly soldVehicles = computed(() => this.soldData()?.vehicles || []);

  protected readonly visibleSoldVehicles = computed(() => {
    const list = this.soldVehicles();
    if (list.length === 0) return [];
    const count = list.length;
    if (count <= 3) return list;

    const idx = this.activeSoldIndex();
    return [
      list[idx % count],
      list[(idx + 1) % count],
      list[(idx + 2) % count]
    ];
  });

  protected readonly contactForm: FormGroup;
  protected readonly formEnviado = signal(false);

  constructor() {
    this.contactForm = this.fb.group({
      nombre: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required]],
      mensaje: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  public async ngOnInit(): Promise<void> {
    await Promise.all([
      this.loadCarouselData(),
      this.vehicleService.refreshVehicles(false),
      this.loadSoldData()
    ]);
    this.startCarousel();
    this.startFeaturedCarousel();
    this.startSoldCarousel();

    this.route.fragment.subscribe(fragment => {
      if (fragment === 'vende-tu-vehiculo' || fragment === 'tasacion') {
        setTimeout(() => this.scrollToSellSection(), 450);
      }
    });
  }

  protected scrollToSellSection(): void {
    if (typeof window !== 'undefined') {
      const el = document.getElementById('vende-tu-vehiculo');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('ring-4', 'ring-emerald-500/50', 'transition-all');
        setTimeout(() => {
          el.classList.remove('ring-4', 'ring-emerald-500/50');
        }, 2200);
      }
    }
  }

  public ngOnDestroy(): void {
    this.stopCarousel();
    this.stopFeaturedCarousel();
    this.stopSoldCarousel();
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  private async loadSoldData(): Promise<void> {
    try {
      const data = await this.vehicleService.getSoldShowcase();
      this.soldData.set(data);
    } catch (err) {
      console.error('Error al cargar datos de vehículos vendidos:', err);
    }
  }

  private startSoldCarousel(): void {
    if (typeof window !== 'undefined') {
      this.soldIntervalId = setInterval(() => {
        this.nextSoldSlide();
      }, 6000);
    }
  }

  private stopSoldCarousel(): void {
    if (this.soldIntervalId) {
      clearInterval(this.soldIntervalId);
    }
  }

  protected setSoldSlide(index: number): void {
    this.activeSoldIndex.set(index);
    this.stopSoldCarousel();
    this.startSoldCarousel();
  }

  protected prevSoldSlide(): void {
    const count = this.soldVehicles().length;
    if (count <= 1) return;
    const current = this.activeSoldIndex();
    const prev = current === 0 ? count - 1 : current - 1;
    this.activeSoldIndex.set(prev);
    this.stopSoldCarousel();
    this.startSoldCarousel();
  }

  protected nextSoldSlide(): void {
    const count = this.soldVehicles().length;
    if (count <= 1) return;
    const current = this.activeSoldIndex();
    const next = current === count - 1 ? 0 : current + 1;
    this.activeSoldIndex.set(next);
    this.stopSoldCarousel();
    this.startSoldCarousel();
  }

  private async loadCarouselData(): Promise<void> {
    try {
      const data = await this.carouselService.getSlides();
      if (data && data.length > 0) {
        this.slides.set(data);
      }
    } catch (err) {
      console.warn('Backend aún conectándose, utilizando portadas base:', err);
    } finally {
      this.loadingSlides.set(false);
    }
  }

  private startCarousel(): void {
    if (typeof window !== 'undefined') {
      this.carouselIntervalId = setInterval(() => {
        this.nextSlide();
      }, 7000);
    }
  }

  private stopCarousel(): void {
    if (this.carouselIntervalId) {
      clearInterval(this.carouselIntervalId);
    }
  }

  protected setSlide(index: number): void {
    this.activeSlide.set(index);
    this.stopCarousel();
    this.startCarousel();
  }

  protected prevSlide(): void {
    const current = this.activeSlide();
    const prev = current === 0 ? this.slides().length - 1 : current - 1;
    this.activeSlide.set(prev);
    this.stopCarousel();
    this.startCarousel();
  }

  protected nextSlide(): void {
    const current = this.activeSlide();
    if (this.slides().length > 0) {
      const next = current === this.slides().length - 1 ? 0 : current + 1;
      this.activeSlide.set(next);
    }
  }

  private startFeaturedCarousel(): void {
    if (typeof window !== 'undefined') {
      this.featuredIntervalId = setInterval(() => {
        this.nextFeaturedSlide();
      }, 5000);
    }
  }

  private stopFeaturedCarousel(): void {
    if (this.featuredIntervalId) {
      clearInterval(this.featuredIntervalId);
    }
  }

  protected setFeaturedSlide(index: number): void {
    this.activeFeaturedSlide.set(index);
    this.stopFeaturedCarousel();
    this.startFeaturedCarousel();
  }

  protected prevFeaturedSlide(): void {
    const current = this.activeFeaturedSlide();
    const count = this.featuredVehicles().length;
    if (count === 0) return;
    const prev = current === 0 ? count - 1 : current - 1;
    this.activeFeaturedSlide.set(prev);
    this.stopFeaturedCarousel();
    this.startFeaturedCarousel();
  }

  protected nextFeaturedSlide(): void {
    const current = this.activeFeaturedSlide();
    const count = this.featuredVehicles().length;
    if (count === 0) return;
    const next = current === count - 1 ? 0 : current + 1;
    this.activeFeaturedSlide.set(next);
    this.stopFeaturedCarousel();
    this.startFeaturedCarousel();
  }

  protected onSearch(event: Event, query: string): void {
    event.preventDefault();
    const cleanQuery = query.trim();
    if (cleanQuery) {
      this.router.navigate(['/catalogo'], { queryParams: { buscar: cleanQuery } });
    } else {
      this.router.navigate(['/catalogo']);
    }
  }

  protected onSubmit(): void {
    if (this.contactForm.valid) {
      this.formEnviado.set(true);
      setTimeout(() => {
        this.contactForm.reset();
        this.formEnviado.set(false);
      }, 5000);
    }
  }

  protected isFieldInvalid(fieldName: string): boolean {
    const field = this.contactForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  protected readonly contact = COMPANY_CONTACT;
  protected sellVehicle = '';
  protected sellYear = '';
  protected sellKm = '';
  protected sellPhone = '';

  protected readonly isSellModalOpen = signal(false);
  protected modalName = '';
  protected modalPhone = '';
  protected modalVehicle = '';
  protected modalYear = '';
  protected modalKm = '';
  protected modalPrice = '';
  protected modalNotes = '';

  protected openSellModal(): void {
    this.isSellModalOpen.set(true);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  protected closeSellModal(): void {
    this.isSellModalOpen.set(false);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  protected getWhatsAppSellLink(): string {
    return buildWhatsAppUrl(WHATSAPP_MESSAGES.sellUsedInitial(), this.contact.adminPhone);
  }

  protected onQuickAppraisalSubmit(event: Event): void {
    event.preventDefault();
    const text = WHATSAPP_MESSAGES.sellUsedQuick({
      vehicle: this.sellVehicle,
      year: this.sellYear,
      km: this.sellKm,
      phone: this.sellPhone
    });
    openWhatsAppDirect(text, this.contact.adminPhone);
  }

  protected onModalAppraisalSubmit(event: Event): void {
    event.preventDefault();
    const text = WHATSAPP_MESSAGES.sellUsedFull({
      name: this.modalName,
      phone: this.modalPhone,
      vehicle: this.modalVehicle,
      year: this.modalYear,
      km: this.modalKm,
      price: this.modalPrice,
      notes: this.modalNotes
    });

    openWhatsAppDirect(text, this.contact.adminPhone);
    this.closeSellModal();
  }
}
