import { Component, inject, signal, computed, effect, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleService } from '../../core/services/vehicle.service';
import { VehicleCardComponent } from '../../shared/components/vehicle-card/vehicle-card.component';
import { Vehicle, getCategoryLabel } from '../../core/models/vehicle.model';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, VehicleCardComponent, CurrencyPipe, RouterLink],
  template: `
    <div class="bg-white min-h-screen fade-in">
      
      <!-- SECCIÓN DE INICIO DEL CATÁLOGO (Conserva Azul Marino) -->
      @if (recommendedCategoryVehicles().length > 0) {
        <section class="relative bg-[#0B172A] text-white overflow-hidden h-[340px] sm:h-[420px] border-b border-slate-800 z-0 w-full">
          
          <!-- Slides Wrapper -->
          @for (item of recommendedCategoryVehicles(); track item.id) {
            <div class="absolute inset-0 transition-opacity duration-700 ease-in-out"
                 [class.opacity-100]="activeSlide() === $index"
                 [class.opacity-0]="activeSlide() !== $index"
                 [class.pointer-events-none]="activeSlide() !== $index">
              
              <img [src]="item.imagenPrincipal" class="h-full w-full object-cover" [alt]="item.nombre" />
              <div class="absolute inset-0 bg-gradient-to-t from-[#0B172A]/90 via-[#0B172A]/35 to-[#0B172A]/20"></div>
              
              <div class="absolute inset-x-0 bottom-0 z-10 pb-10 sm:pb-12">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex justify-start">
                  <a [routerLink]="['/vehiculo', item.id]" 
                     class="w-full sm:max-w-md bg-[#0B172A]/75 backdrop-blur-md border border-white/15 p-4 sm:p-5 rounded-2xl shadow-2xl transition-all duration-300 hover:border-white/35 block cursor-pointer">
                    
                    <span class="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-bold text-white uppercase tracking-wider shadow-sm">
                      Recomendado en {{ getCategoryLabel(filterCategory()) }}
                    </span>

                    <h3 class="mt-2 font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug hover:text-blue-300 transition-colors line-clamp-1">
                      {{ item.nombre }}
                    </h3>

                    <div class="mt-1.5 flex items-baseline gap-2">
                      <p class="text-lg font-black text-blue-300">
                        {{ getVehicleDisplayedPrice(item) | currency:'USD':'$ ':'1.0-0' }} USD
                      </p>
                      <span class="text-xs text-slate-300 font-medium">Ver ficha →</span>
                    </div>

                  </a>
                </div>
              </div>
              
            </div>
          }

          <!-- Carousel Indicators -->
          @if (recommendedCategoryVehicles().length > 1) {
            <div class="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex gap-2 p-1.5 rounded-full bg-[#0B172A]/60 backdrop-blur-sm border border-white/15">
              @for (item of recommendedCategoryVehicles(); track item.id) {
                <button (click)="setSlide($index)" 
                        class="h-1.5 rounded-full transition-all duration-300 focus:outline-none cursor-pointer"
                        [class.w-6]="activeSlide() === $index"
                        [class.bg-blue-500]="activeSlide() === $index"
                        [class.w-2]="activeSlide() !== $index"
                        [class.bg-white/40]="activeSlide() !== $index"
                        aria-label="Cambiar destacado">
                </button>
              }
            </div>
          }

          <!-- Carousel Navigation Arrows -->
          @if (recommendedCategoryVehicles().length > 1) {
            <button (click)="prevSlide()" class="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-xl bg-[#0B172A]/50 hover:bg-[#0B172A]/80 backdrop-blur-sm border border-white/15 text-white focus:outline-none items-center justify-center transition-colors cursor-pointer" aria-label="Anterior">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button (click)="nextSlide()" class="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-xl bg-[#0B172A]/50 hover:bg-[#0B172A]/80 backdrop-blur-sm border border-white/15 text-white focus:outline-none items-center justify-center transition-colors cursor-pointer" aria-label="Siguiente">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          }

        </section>
      } @else {
        <!-- Encabezado Azul Marino Exclusivo del Inicio del Catálogo -->
        <section class="relative bg-gradient-to-r from-[#0B172A] via-[#122645] to-[#0B172A] text-white border-b border-slate-800 py-10 sm:py-14 overflow-hidden">
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-300">
                Inventario Oficial · Goldreef Autos
              </span>
              <h1 class="mt-3 font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {{ catalogTitle() }}
              </h1>
              <p class="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Vehículos inspeccionados, garantía legal y entrega inmediata. Filtra por categoría, marca o presupuesto.
              </p>
            </div>
            <div class="inline-flex items-center gap-2 self-start sm:self-end rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm shrink-0">
              <span class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{{ filteredVehicles().length }} disponibles</span>
            </div>
          </div>
        </section>
      }

      <!-- CONTENIDO DEL CATÁLOGO (Fondo Blanco Limpio) -->
      <div class="mx-auto max-w-7xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8">

        <!-- Category Tabs -->
        @if (!isCategoryLocked()) {
          <div class="flex gap-2 overflow-x-auto pb-2 scrollbar-hide mb-4">
            <button (click)="filterCategory.set(''); resetPagination()"
                    [class]="filterCategory() === '' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Todas las Categorías
            </button>
            <button (click)="filterCategory.set('autos'); resetPagination()"
                    [class]="filterCategory() === 'autos' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Autos
            </button>
            <button (click)="filterCategory.set('autos_gama_alta'); resetPagination()"
                    [class]="filterCategory() === 'autos_gama_alta' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Gama Alta
            </button>
            <button (click)="filterCategory.set('autos_electricos'); resetPagination()"
                    [class]="filterCategory() === 'autos_electricos' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Autos Eléctricos
            </button>
            <button (click)="filterCategory.set('motos'); resetPagination()"
                    [class]="filterCategory() === 'motos' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Motocicletas
            </button>
            <button (click)="filterCategory.set('motos_electricos'); resetPagination()"
                    [class]="filterCategory() === 'motos_electricos' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Motos Eléctricas
            </button>
            <button (click)="filterCategory.set('maquinaria_agricola'); resetPagination()"
                    [class]="filterCategory() === 'maquinaria_agricola' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Maquinaria Agrícola
            </button>
            <button (click)="filterCategory.set('transporte_pesado'); resetPagination()"
                    [class]="filterCategory() === 'transporte_pesado' ? 'bg-[#0B172A] text-white font-bold border-[#0B172A]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 font-semibold'"
                    class="rounded-full border px-4 py-2 text-sm sm:text-xs transition-all shadow-xs shrink-0 cursor-pointer">
              Transporte Pesado
            </button>
          </div>
        }

        <!-- Barra Rápida Móvil (Buscador + Botón Abrir Filtros) -->
        <div class="flex lg:hidden items-center gap-2.5 mt-2">
          <div class="relative flex-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" [(ngModel)]="filterText" (ngModelChange)="resetPagination()" placeholder="Buscar marca o modelo..."
                   class="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-base text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none" />
          </div>
          <button (click)="toggleMobileFilters()" type="button"
                  class="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#0B172A] text-white px-4 py-3 text-sm font-bold shadow-sm shrink-0 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <span>Filtros</span>
            @if (hasActiveFilters()) {
              <span class="h-2.5 w-2.5 rounded-full bg-blue-400"></span>
            }
          </button>
        </div>

        <!-- Desktop Horizontal Filter Bar -->
        <div class="hidden lg:block rounded-2xl border border-slate-200 bg-slate-50/70 p-5 shadow-xs mt-4">
          <div class="grid grid-cols-6 gap-4 items-end">
            
            <!-- Buscar por texto -->
            <div>
              <label class="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1.5">Buscar</label>
              <input type="text" [(ngModel)]="filterText" (ngModelChange)="resetPagination()" placeholder="Marca, modelo..." 
                     class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none" />
            </div>

            <!-- Condición -->
            <div>
              <label class="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1.5">Condición</label>
              <select [(ngModel)]="filterCondition" (change)="resetPagination()"
                      class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none">
                <option value="">Cualquiera</option>
                <option value="nuevo">Nuevo</option>
                <option value="usado">Usado</option>
              </select>
            </div>

            <!-- Marca -->
            <div>
              <label class="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1.5">Marca</label>
              <select [(ngModel)]="filterBrand" (change)="resetPagination()"
                      class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none">
                <option value="">Todas las marcas</option>
                @for (brand of uniqueBrands(); track brand) {
                  <option [value]="brand">{{ brand }}</option>
                }
              </select>
            </div>

            <!-- Rango de Precios -->
            <div class="flex items-center gap-1.5">
              <div class="flex-1">
                <label class="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Mín ($ USD)
                </label>
                <input type="number" [(ngModel)]="filterMinPrice" (ngModelChange)="resetPagination()" 
                       placeholder="10000" 
                       class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none" />
              </div>
              <span class="text-slate-400 self-center mt-5">-</span>
              <div class="flex-1">
                <label class="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Máx ($ USD)
                </label>
                <input type="number" [(ngModel)]="filterMaxPrice" (ngModelChange)="resetPagination()" 
                       placeholder="50000" 
                       class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none" />
              </div>
            </div>

            <!-- Ordenar Por -->
            <div>
              <label class="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1.5">Ordenar</label>
              <select [(ngModel)]="sortBy" (change)="resetPagination()"
                      class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none">
                <option value="reciente">Más recientes</option>
                <option value="precio_asc">Precio: menor a mayor</option>
                <option value="precio_desc">Precio: mayor a menor</option>
                <option value="kilometraje_asc">Kilometraje: menor primero</option>
              </select>
            </div>

            <!-- Botón de Limpiar -->
            <div>
              <button (click)="clearFilters()" 
                      class="w-full rounded-xl border border-slate-300 bg-white hover:bg-slate-100 py-2 text-sm font-bold text-slate-700 cursor-pointer transition-colors">
                Limpiar
              </button>
            </div>

          </div>
        </div>

        <!-- Main Products Container -->
        <div class="mt-6 sm:mt-8">
          <main class="w-full">
            
            <!-- Active filters details banner -->
            <div class="mb-5 text-sm text-slate-600 flex flex-wrap items-center justify-between gap-2">
              <span>Mostrando <strong class="text-slate-900">{{ paginatedVehicles().length }}</strong> de <strong class="text-slate-900">{{ filteredVehicles().length }}</strong> vehículos encontrados</span>
              @if (hasActiveFilters()) {
                <button (click)="clearFilters()" class="text-blue-600 font-semibold hover:underline cursor-pointer">Remover filtros</button>
              }
            </div>

            <!-- Product Grid -->
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              @for (vehicle of paginatedVehicles(); track vehicle.id) {
                <app-vehicle-card [vehicle]="vehicle" [displayCurrency]="displayCurrency()"></app-vehicle-card>
              } @empty {
                <div class="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 py-16 px-4 text-center text-slate-500">
                  <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 class="mt-4 text-base font-bold text-slate-900">No hay resultados</h3>
                  <p class="mt-1 text-sm text-slate-500">Prueba ajustando tus parámetros de filtros o buscando con otro término.</p>
                  <button (click)="clearFilters()" class="mt-5 inline-flex items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500 cursor-pointer">
                    Limpiar Filtros
                  </button>
                </div>
              }
            </div>

            <!-- Pagination Controls -->
            @if (totalPages() > 1) {
              <div class="mt-12 flex items-center justify-center gap-2 border-t border-slate-200 pt-6">
                <button (click)="prevPage()" [disabled]="currentPage() === 1"
                        class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                        aria-label="Página anterior">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                @for (page of pageNumbers(); track page) {
                  <button (click)="setPage(page)"
                          class="inline-flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold transition-colors cursor-pointer"
                          [class]="currentPage() === page 
                                    ? 'border-[#0B172A] bg-[#0B172A] text-white shadow-sm' 
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'">
                    {{ page }}
                  </button>
                }

                <button (click)="nextPage()" [disabled]="currentPage() === totalPages()"
                        class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                        aria-label="Siguiente página">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            }

          </main>
        </div>

      </div>

      <!-- Mobile Filters Slide-out Modal/Drawer -->
      @if (isMobileFiltersOpen()) {
        <div (click)="toggleMobileFilters()" class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm lg:hidden">
          <div class="min-h-full flex items-stretch justify-end">
            <div (click)="$event.stopPropagation()" class="w-full max-w-sm bg-white p-6 min-h-screen shadow-2xl flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between border-b border-slate-200 pb-4">
                  <h3 class="font-heading text-xl font-extrabold text-slate-900">Filtrar Vehículos</h3>
                  <button (click)="toggleMobileFilters()" class="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Cerrar filtros">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div class="mt-5 space-y-4">
                  @if (!isCategoryLocked()) {
                    <div>
                      <label class="text-xs font-bold text-slate-600 uppercase tracking-wider">Categoría</label>
                      <select [(ngModel)]="filterCategory" (change)="resetPagination()" class="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base text-slate-900">
                        <option value="">Todas las Categorías</option>
                        <option value="autos">Autos</option>
                        <option value="autos_gama_alta">Autos de Gama Alta</option>
                        <option value="autos_electricos">Autos Eléctricos</option>
                        <option value="motos">Motos</option>
                        <option value="motos_electricos">Motos Eléctricas</option>
                        <option value="transporte_pesado">Transporte Pesado</option>
                        <option value="maquinaria_agricola">Maquinaria Agrícola</option>
                      </select>
                    </div>
                  }

                  <div>
                    <label class="text-xs font-bold text-slate-600 uppercase tracking-wider">Marca</label>
                    <select [(ngModel)]="filterBrand" (change)="resetPagination()" class="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base text-slate-900">
                      <option value="">Todas las marcas</option>
                      @for (brand of uniqueBrands(); track brand) {
                        <option [value]="brand">{{ brand }}</option>
                      }
                    </select>
                  </div>

                  <div>
                    <label class="text-xs font-bold text-slate-600 uppercase tracking-wider">Precios ($ USD)</label>
                    <div class="mt-1.5 grid grid-cols-2 gap-2.5">
                      <input type="number" [(ngModel)]="filterMinPrice" (ngModelChange)="resetPagination()" 
                             placeholder="Mín ($)" 
                             class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base text-slate-900" />
                      <input type="number" [(ngModel)]="filterMaxPrice" (ngModelChange)="resetPagination()" 
                             placeholder="Máx ($)" 
                             class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base text-slate-900" />
                    </div>
                  </div>

                  <div>
                    <label class="text-xs font-bold text-slate-600 uppercase tracking-wider">Condición</label>
                    <select [(ngModel)]="filterCondition" (change)="resetPagination()" class="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base text-slate-900">
                      <option value="">Todas</option>
                      <option value="nuevo">Nuevo</option>
                      <option value="usado">Usado</option>
                    </select>
                  </div>

                  <div>
                    <label class="text-xs font-bold text-slate-600 uppercase tracking-wider">Ordenar por</label>
                    <select [(ngModel)]="sortBy" (change)="resetPagination()" class="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-base text-slate-900">
                      <option value="reciente">Más recientes</option>
                      <option value="precio_asc">Precio: menor a mayor</option>
                      <option value="precio_desc">Precio: mayor a menor</option>
                      <option value="kilometraje_asc">Kilometraje: menor primero</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="mt-8 border-t border-slate-200 pt-4 flex gap-3">
                <button (click)="clearFilters(); toggleMobileFilters()" class="w-1/2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
                  Limpiar
                </button>
                <button (click)="toggleMobileFilters()" class="w-1/2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow hover:bg-blue-500">
                  Ver {{ filteredVehicles().length }}
                </button>
              </div>
            </div>
          </div>
        </div>
      }

    </div>
  `
})
export class CatalogComponent implements OnInit, OnDestroy {
  private readonly vehicleService = inject(VehicleService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly getCategoryLabel = getCategoryLabel;

  protected readonly activeSlide = signal(0);
  private carouselIntervalId: any = null;

  protected readonly filterCategory = signal<string>('');
  protected readonly filterText = signal<string>('');
  protected readonly filterBrand = signal<string>('');
  protected readonly filterMinPrice = signal<number | null>(null);
  protected readonly filterMaxPrice = signal<number | null>(null);
  protected readonly filterCondition = signal<string>('');
  protected readonly filterTransmission = signal<string>('');
  protected readonly filterFuel = signal<string>('');
  protected readonly sortBy = signal<string>('reciente');
  protected readonly displayCurrency = signal<'USD'>('USD');

  protected readonly currentPage = signal<number>(1);
  protected readonly pageSize = 8;

  protected readonly isMobileFiltersOpen = signal(false);

  protected readonly isCategoryLocked = signal<boolean>(false);
  protected readonly catalogTitle = signal<string>('Catálogo de Vehículos');

  constructor() {
    effect(() => {
      this.filterCategory();
      this.activeSlide.set(0);
    });
  }

  public ngOnInit(): void {
    this.vehicleService.refreshVehicles(false);

    this.route.data.subscribe(data => {
      if (data['category']) {
        this.filterCategory.set(data['category']);
        this.isCategoryLocked.set(true);
      } else {
        this.isCategoryLocked.set(false);
      }
      if (data['title']) {
        this.catalogTitle.set(data['title']);
      } else {
        this.catalogTitle.set('Catálogo de Vehículos');
      }
    });

    this.route.queryParams.subscribe(params => {
      if (!this.isCategoryLocked() && params['categoria']) {
        this.filterCategory.set(params['categoria']);
      }
      if (params['buscar']) {
        this.filterText.set(params['buscar']);
      }
      this.resetPagination();
    });

    this.startCarousel();
  }

  public ngOnDestroy(): void {
    this.stopCarousel();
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
    const count = this.recommendedCategoryVehicles().length;
    if (count === 0) return;
    const prev = current === 0 ? count - 1 : current - 1;
    this.activeSlide.set(prev);
    this.stopCarousel();
    this.startCarousel();
  }

  protected nextSlide(): void {
    const current = this.activeSlide();
    const count = this.recommendedCategoryVehicles().length;
    if (count === 0) return;
    const next = current === count - 1 ? 0 : current + 1;
    this.activeSlide.set(next);
    this.stopCarousel();
    this.startCarousel();
  }

  protected readonly uniqueBrands = computed(() => {
    const cat = this.filterCategory();
    const list = this.vehicleService.vehicles();
    const filteredByCat = cat ? list.filter(v => v.categoria === cat) : list;
    return Array.from(new Set(filteredByCat.map(v => v.marca))).sort();
  });

  protected readonly recommendedCategoryVehicles = computed(() => {
    const category = this.filterCategory();
    if (!category) return [];

    const list = this.vehicleService.vehicles()
      .filter(v => v.categoria === category && v.estado === 'disponible');

    const featured = list.filter(v => v.destacado);
    const standard = list.filter(v => !v.destacado);

    return [...featured, ...standard].slice(0, 4);
  });

  protected readonly filteredVehicles = computed(() => {
    let result = [...this.vehicleService.vehicles()];

    if (this.filterCategory()) {
      result = result.filter(v => v.categoria === this.filterCategory());
    }

    if (this.filterText()) {
      const q = this.filterText().toLowerCase();
      result = result.filter(v =>
        v.nombre.toLowerCase().includes(q) ||
        v.marca.toLowerCase().includes(q) ||
        v.modelo.toLowerCase().includes(q) ||
        v.descripcion.toLowerCase().includes(q)
      );
    }

    if (this.filterBrand()) {
      result = result.filter(v => v.marca === this.filterBrand());
    }

    const targetCurr = this.displayCurrency();
    if (this.filterMinPrice() !== null) {
      result = result.filter(v => this.getVehicleDisplayedPrice(v, targetCurr) >= this.filterMinPrice()!);
    }
    if (this.filterMaxPrice() !== null) {
      result = result.filter(v => this.getVehicleDisplayedPrice(v, targetCurr) <= this.filterMaxPrice()!);
    }

    if (this.filterCondition()) {
      result = result.filter(v => v.condicion === this.filterCondition());
    }

    if (this.filterTransmission()) {
      result = result.filter(v => v.transmision === this.filterTransmission());
    }

    if (this.filterFuel()) {
      result = result.filter(v => v.tipoCombustible === this.filterFuel());
    }

    if (this.sortBy() === 'precio_asc') {
      result.sort((a, b) => this.getVehicleDisplayedPrice(a, targetCurr) - this.getVehicleDisplayedPrice(b, targetCurr));
    } else if (this.sortBy() === 'precio_desc') {
      result.sort((a, b) => this.getVehicleDisplayedPrice(b, targetCurr) - this.getVehicleDisplayedPrice(a, targetCurr));
    } else if (this.sortBy() === 'kilometraje_asc') {
      result.sort((a, b) => a.kilometraje - b.kilometraje);
    } else {
      result.sort((a, b) => b.fechaIngreso.localeCompare(a.fechaIngreso));
    }

    return result;
  });

  protected readonly paginatedVehicles = computed(() => {
    const list = this.filteredVehicles();
    const start = (this.currentPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  protected readonly totalPages = computed(() => {
    return Math.ceil(this.filteredVehicles().length / this.pageSize);
  });

  protected readonly pageNumbers = computed(() => {
    const pages = [];
    for (let i = 1; i <= this.totalPages(); i++) {
      pages.push(i);
    }
    return pages;
  });

  protected readonly hasActiveFilters = computed(() => {
    const hasCategoryFilter = !this.isCategoryLocked() && this.filterCategory() !== '';
    return hasCategoryFilter ||
      this.filterText() !== '' ||
      this.filterBrand() !== '' ||
      this.filterMinPrice() !== null ||
      this.filterMaxPrice() !== null ||
      this.filterCondition() !== '' ||
      this.filterTransmission() !== '' ||
      this.filterFuel() !== '';
  });

  protected toggleMobileFilters(): void {
    this.isMobileFiltersOpen.update(v => !v);
  }

  protected clearFilters(): void {
    if (!this.isCategoryLocked()) {
      this.filterCategory.set('');
      this.router.navigate([], { queryParams: {} });
    } else {
      this.router.navigate([], { queryParams: { buscar: null, condicion: null } });
    }
    this.filterText.set('');
    this.filterBrand.set('');
    this.filterMinPrice.set(null);
    this.filterMaxPrice.set(null);
    this.filterCondition.set('');
    this.filterTransmission.set('');
    this.filterFuel.set('');
    this.sortBy.set('reciente');

    this.resetPagination();
  }

  protected resetPagination(): void {
    this.currentPage.set(1);
  }

  protected setDisplayCurrency(curr: 'USD' = 'USD'): void {
    this.displayCurrency.set(curr);
    this.resetPagination();
  }

  protected getVehicleDisplayedPrice(v: Vehicle, targetCurrency: string = 'USD'): number {
    const source = v.moneda || 'USD';
    const price = v.precio;
    if (source === 'BOB') {
      return Math.round(price / 6.96);
    }
    return price;
  }

  protected setPage(page: number): void {
    this.currentPage.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected prevPage(): void {
    if (this.currentPage() > 1) {
      this.setPage(this.currentPage() - 1);
    }
  }

  protected nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.setPage(this.currentPage() + 1);
    }
  }
}
